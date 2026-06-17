package com.agenthub.service.impl;

import cn.hutool.core.bean.BeanUtil;
import cn.hutool.core.util.StrUtil;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.agenthub.dto.Result;
import com.agenthub.dto.ScrollResult;
import com.agenthub.dto.UserDTO;
import com.agenthub.entity.Review;
import com.agenthub.entity.Follow;
import com.agenthub.entity.User;
import com.agenthub.mapper.ReviewMapper;
import com.agenthub.service.IReviewService;
import com.agenthub.service.IFollowService;
import com.agenthub.service.IUserService;
import com.agenthub.utils.SystemConstants;
import com.agenthub.utils.UserHolder;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.data.redis.core.ZSetOperations;
import org.springframework.stereotype.Service;

import javax.annotation.Resource;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;

import static com.agenthub.utils.RedisConstants.REVIEW_LIKED_KEY;
import static com.agenthub.utils.RedisConstants.FEED_KEY;

/**
 * <p>
 * 评测 服务实现类
 * </p>
 *
 * @author agenthub
 * @since 2026-06-01
 */
@Service
public class ReviewServiceImpl extends ServiceImpl<ReviewMapper, Review> implements IReviewService {

    @Resource
    private IUserService userService;

    @Resource
    private StringRedisTemplate stringRedisTemplate;

    @Resource
    private IFollowService followService;

    @Override
    public Result queryHotReview(Integer current) {
        // 根据用户查询
        Page<Review> page = query()
                .orderByDesc("liked")
                .page(new Page<>(current, SystemConstants.MAX_PAGE_SIZE));
        // 获取当前页数据
        List<Review> records = page.getRecords();
        // 查询用户
        records.forEach(review -> {
            this.queryReviewUser(review);
            this.isReviewLiked(review);
        });
        return Result.ok(records);
    }

    @Override
    public Result queryReviewById(Long id) {
        // 1.查询review
        Review review = getById(id);
        if (review == null) {
            return Result.fail("评测不存在！");
        }
        // 2.查询review有关的用户
        queryReviewUser(review);
        // 3.查询review是否被点赞
        isReviewLiked(review);
        return Result.ok(review);
    }

    private void isReviewLiked(Review review) {
        // 1.获取登录用户
        UserDTO user = UserHolder.getUser();
        if (user == null) {
            // 用户未登录，无需查询是否点赞
            return;
        }
        Long userId = user.getId();
        // 2.判断当前登录用户是否已经点赞
        String key = "review:liked:" + review.getId();
        Double score = stringRedisTemplate.opsForZSet().score(key, userId.toString());
        review.setIsLike(score != null);
    }

    @Override
    public Result likeReview(Long id) {
        // 1.获取登录用户
        Long userId = UserHolder.getUser().getId();
        // 2.判断当前登录用户是否已经点赞
        String key = REVIEW_LIKED_KEY + id;
        Double score = stringRedisTemplate.opsForZSet().score(key, userId.toString());
        if (score == null) {
            // 3.如果未点赞，可以点赞
            // 3.1.数据库点赞数 + 1
            boolean isSuccess = update().setSql("liked = liked + 1").eq("id", id).update();
            // 3.2.保存用户到Redis的set集合  zadd key value score
            if (isSuccess) {
                stringRedisTemplate.opsForZSet().add(key, userId.toString(), System.currentTimeMillis());
            }
        } else {
            // 4.如果已点赞，取消点赞
            // 4.1.数据库点赞数 -1
            boolean isSuccess = update().setSql("liked = liked - 1").eq("id", id).update();
            // 4.2.把用户从Redis的set集合移除
            if (isSuccess) {
                stringRedisTemplate.opsForZSet().remove(key, userId.toString());
            }
        }
        return Result.ok();
    }

    @Override
    public Result queryReviewLikes(Long id) {
        String key = REVIEW_LIKED_KEY + id;
        // 1.查询top5的点赞用户 zrange key 0 4
        Set<String> top5 = stringRedisTemplate.opsForZSet().range(key, 0, 4);
        if (top5 == null || top5.isEmpty()) {
            return Result.ok(Collections.emptyList());
        }
        // 2.解析出其中的用户id
        List<Long> ids = top5.stream().map(Long::valueOf).collect(Collectors.toList());
        String idStr = StrUtil.join(",", ids);
        // 3.根据用户id查询用户 WHERE id IN ( 5 , 1 ) ORDER BY FIELD(id, 5, 1)
        List<UserDTO> userDTOS = userService.query()
                .in("id", ids).last("ORDER BY FIELD(id," + idStr + ")").list()
                .stream()
                .map(user -> BeanUtil.copyProperties(user, UserDTO.class))
                .collect(Collectors.toList());
        // 4.返回
        return Result.ok(userDTOS);
    }

    @Override
    public Result saveReview(Review review) {
        // 1.获取登录用户
        UserDTO user = UserHolder.getUser();
        review.setUserId(user.getId());
        // 2.保存评测
        boolean isSuccess = save(review);
        if(!isSuccess){
            return Result.fail("新增评测失败!");
        }
        // 3.查询评测作者的所有粉丝 select * from tb_follow where follow_user_id = ?
        List<Follow> follows = followService.query().eq("follow_user_id", user.getId()).list();
        // 4.推送评测id给所有粉丝
        for (Follow follow : follows) {
            // 4.1.获取粉丝id
            Long userId = follow.getUserId();
            // 4.2.推送
            String key = FEED_KEY + userId;
            stringRedisTemplate.opsForZSet().add(key, review.getId().toString(), System.currentTimeMillis());
        }
        // 5.返回id
        return Result.ok(review.getId());
    }

    @Override
    public Result queryReviewOfFollow(Long max, Integer offset) {
        // 1.获取当前用户
        Long userId = UserHolder.getUser().getId();
        // 2.查询收件箱 ZREVRANGEBYSCORE key Max Min LIMIT offset count
        String key = FEED_KEY + userId;
        Set<ZSetOperations.TypedTuple<String>> typedTuples = stringRedisTemplate.opsForZSet()
                .reverseRangeByScoreWithScores(key, 0, max, offset, 2);
        // 3.非空判断
        if (typedTuples == null || typedTuples.isEmpty()) {
            return Result.ok();
        }
        // 4.解析数据：reviewId、minTime（时间戳）、offset
        List<Long> ids = new ArrayList<>(typedTuples.size());
        long minTime = 0; // 2
        int os = 1; // 2
        for (ZSetOperations.TypedTuple<String> tuple : typedTuples) { // 5 4 4 2 2
            // 4.1.获取id
            ids.add(Long.valueOf(tuple.getValue()));
            // 4.2.获取分数(时间戳）
            long time = tuple.getScore().longValue();
            if(time == minTime){
                os++;
            }else{
                minTime = time;
                os = 1;
            }
        }

        // 5.根据id查询review
        String idStr = StrUtil.join(",", ids);
        List<Review> reviews = query().in("id", ids).last("ORDER BY FIELD(id," + idStr + ")").list();

        for (Review review : reviews) {
            // 5.1.查询review有关的用户
            queryReviewUser(review);
            // 5.2.查询review是否被点赞
            isReviewLiked(review);
        }

        // 6.封装并返回
        ScrollResult r = new ScrollResult();
        r.setList(reviews);
        r.setOffset(os);
        r.setMinTime(minTime);

        return Result.ok(r);
    }

    private void queryReviewUser(Review review) {
        Long userId = review.getUserId();
        User user = userService.getById(userId);
        review.setName(user.getNickName());
        review.setIcon(user.getIcon());
    }

    @Override
    public Result queryReviewBySkillId(Long skillId, Integer current) {
        Page<Review> page = query()
                .eq("skill_id", skillId)
                .orderByDesc("create_time")
                .page(new Page<>(current, SystemConstants.MAX_PAGE_SIZE));
        List<Review> records = page.getRecords();
        records.forEach(review -> {
            this.queryReviewUser(review);
            this.isReviewLiked(review);
        });
        return Result.ok(records);
    }
}
