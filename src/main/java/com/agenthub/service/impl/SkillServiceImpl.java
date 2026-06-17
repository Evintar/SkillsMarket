package com.agenthub.service.impl;

import cn.hutool.core.util.StrUtil;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.agenthub.dto.Result;
import com.agenthub.dto.UserDTO;
import com.agenthub.entity.Skill;
import com.agenthub.mapper.SkillMapper;
import com.agenthub.service.ISkillService;
import com.agenthub.service.IVipMemberService;
import com.agenthub.utils.SystemConstants;
import com.agenthub.utils.UserHolder;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.stereotype.Service;

import javax.annotation.Resource;
import java.util.List;

@Service
public class SkillServiceImpl extends ServiceImpl<SkillMapper, Skill> implements ISkillService {

    @Resource
    private StringRedisTemplate stringRedisTemplate;

    @Resource
    private IVipMemberService vipMemberService;

    private static final String FAVORITE_KEY = "skill:favorite:";

    @Override
    public Result queryByCategory(String category, Integer current) {
        Page<Skill> page = query()
                .eq(StrUtil.isNotBlank(category), "category", category)
                .eq("status", 1)
                .page(new Page<>(current, SystemConstants.MAX_PAGE_SIZE));
        return Result.ok(page.getRecords());
    }

    @Override
    public Result queryByName(String name, Integer current) {
        Page<Skill> page = query()
                .like(StrUtil.isNotBlank(name), "name", name)
                .eq("status", 1)
                .page(new Page<>(current, SystemConstants.MAX_PAGE_SIZE));
        return Result.ok(page.getRecords());
    }

    @Override
    public Result favoriteSkill(Long userId, Long skillId) {
        String key = FAVORITE_KEY + skillId;
        Long result = stringRedisTemplate.opsForSet().add(key, userId.toString());
        if (result != null && result > 0) {
            // 收藏数 +1
            update().setSql("sold = sold + 1").eq("id", skillId).update();
            return Result.ok("收藏成功");
        }
        return Result.fail("已收藏");
    }

    @Override
    public Result unfavoriteSkill(Long userId, Long skillId) {
        String key = FAVORITE_KEY + skillId;
        Long result = stringRedisTemplate.opsForSet().remove(key, userId.toString());
        if (result != null && result > 0) {
            // 收藏数 -1
            update().setSql("sold = sold - 1").eq("id", skillId).gt("sold", 0).update();
            return Result.ok("取消收藏");
        }
        return Result.fail("未收藏");
    }

    @Override
    public Result isFavorited(Long userId, Long skillId) {
        String key = FAVORITE_KEY + skillId;
        Boolean isMember = stringRedisTemplate.opsForSet().isMember(key, userId.toString());
        return Result.ok(Boolean.TRUE.equals(isMember));
    }

    @Override
    public Result getRanking(String sortBy, Integer limit) {
        Page<Skill> page;
        if ("sold".equals(sortBy)) {
            page = query()
                    .eq("status", 1)
                    .orderByDesc("sold")
                    .page(new Page<>(1, limit));
        } else {
            page = query()
                    .eq("status", 1)
                    .orderByDesc("score")
                    .page(new Page<>(1, limit));
        }
        return Result.ok(page.getRecords());
    }

    /**
     * 检查用户是否有权使用该 Skill
     * VIP 用户：所有 Skill 免费
     * 普通用户：只能使用免费 Skill（is_free = 1）
     */
    public boolean canUseSkill(Long userId, Long skillId) {
        // 1. 检查是否为 VIP
        if (vipMemberService.isVipUser(userId)) {
            return true;  // VIP 用户可以使用所有 Skill
        }

        // 2. 检查 Skill 是否免费
        Skill skill = getById(skillId);
        if (skill == null) {
            return false;
        }
        return skill.getIsFree() != null && skill.getIsFree() == 1;  // 免费 Skill
    }

    /**
     * 获取 Skill 的使用类型描述
     */
    public String getSkillAccessType(Long userId, Long skillId) {
        if (vipMemberService.isVipUser(userId)) {
            return "VIP免费";
        }

        Skill skill = getById(skillId);
        if (skill != null && skill.getIsFree() != null && skill.getIsFree() == 1) {
            return "免费";
        }
        return "付费";
    }
}
