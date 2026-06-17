package com.agenthub.service.impl;

import com.agenthub.dto.Result;
import com.agenthub.entity.DailyFreeVip;
import com.agenthub.entity.VipMember;
import com.agenthub.mapper.DailyFreeVipMapper;
import com.agenthub.mapper.VipMemberMapper;
import com.agenthub.service.IVipMemberService;
import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.core.conditions.update.LambdaUpdateWrapper;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import javax.annotation.Resource;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.concurrent.TimeUnit;

@Slf4j
@Service
public class VipMemberServiceImpl extends ServiceImpl<VipMemberMapper, VipMember> implements IVipMemberService {

    @Resource
    private DailyFreeVipMapper dailyFreeVipMapper;

    @Resource
    private StringRedisTemplate stringRedisTemplate;

    private static final String SECKILL_VIP_KEY = "seckill:vip:";
    private static final String SECKILL_VIP_STOCK_KEY = "seckill:vip:stock:";

    @Override
    @Transactional
    public Result seckillDailyFreeVip(Long userId) {
        // 1. 检查用户是否已经是 VIP
        if (isVipUser(userId)) {
            return Result.fail("您已经是 VIP 会员");
        }

        // 2. 检查时间是否在秒杀时间段内（上午10点-10:10）
        LocalDateTime now = LocalDateTime.now();
        LocalTime currentTime = now.toLocalTime();
        if (currentTime.isBefore(LocalTime.of(10, 0)) || currentTime.isAfter(LocalTime.of(10, 10))) {
            return Result.fail("秒杀时间为每天 10:00-10:10");
        }

        // 3. 检查今日秒杀记录
        DailyFreeVip dailyVip = dailyFreeVipMapper.selectOne(
                new LambdaQueryWrapper<DailyFreeVip>()
                        .eq(DailyFreeVip::getSeckillDate, now.toLocalDate())
        );

        if (dailyVip == null) {
            // 创建今日秒杀记录
            dailyVip = new DailyFreeVip();
            dailyVip.setSeckillDate(now.toLocalDate());
            dailyVip.setTotalCount(100);
            dailyVip.setRemainingCount(100);
            dailyVip.setSeckillTime(now.with(LocalTime.of(10, 0)));
            dailyFreeVipMapper.insert(dailyVip);
        }

        // 4. Redis 原子扣减库存
        String stockKey = SECKILL_VIP_STOCK_KEY + now.toLocalDate();
        Long stock = stringRedisTemplate.opsForValue().decrement(stockKey);

        if (stock == null || stock < 0) {
            // 恢复库存
            if (stock != null) {
                stringRedisTemplate.opsForValue().increment(stockKey);
            }
            return Result.fail("名额已抢完");
        }

        // 5. 检查用户是否已抢购
        String userKey = SECKILL_VIP_KEY + now.toLocalDate();
        Boolean isMember = stringRedisTemplate.opsForSet().isMember(userKey, userId.toString());
        if (Boolean.TRUE.equals(isMember)) {
            // 恢复库存
            stringRedisTemplate.opsForValue().increment(stockKey);
            return Result.fail("您今天已经抢购过了");
        }

        // 6. 记录用户已抢购
        stringRedisTemplate.opsForSet().add(userKey, userId.toString());

        // 7. 创建 VIP 会员记录（有效期 7 天）
        VipMember vipMember = new VipMember();
        vipMember.setUserId(userId);
        vipMember.setVipLevel(1);
        vipMember.setStartTime(now);
        vipMember.setEndTime(now.plusDays(7));
        vipMember.setSource("daily_free");
        save(vipMember);

        // 8. 更新数据库库存（使用 LambdaUpdateWrapper）
        dailyFreeVipMapper.update(null,
                new LambdaUpdateWrapper<DailyFreeVip>()
                        .eq(DailyFreeVip::getSeckillDate, now.toLocalDate())
                        .set(DailyFreeVip::getRemainingCount, dailyVip.getRemainingCount() - 1)
        );

        log.info("用户 {} 抢购每日免费 VIP 成功", userId);
        return Result.ok("恭喜！获得 7 天 VIP 会员");
    }

    @Override
    public boolean isVipUser(Long userId) {
        VipMember vip = getUserVipInfo(userId);
        return vip != null && vip.getEndTime().isAfter(LocalDateTime.now());
    }

    @Override
    public VipMember getUserVipInfo(Long userId) {
        return getOne(
                new LambdaQueryWrapper<VipMember>()
                        .eq(VipMember::getUserId, userId)
                        .gt(VipMember::getEndTime, LocalDateTime.now())
                        .orderByDesc(VipMember::getEndTime)
                        .last("LIMIT 1")
        );
    }
}
