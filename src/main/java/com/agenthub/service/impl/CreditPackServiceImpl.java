package com.agenthub.service.impl;

import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.agenthub.dto.Result;
import com.agenthub.entity.SeckillCreditPack;
import com.agenthub.entity.CreditPack;
import com.agenthub.mapper.CreditPackMapper;
import com.agenthub.service.ISeckillCreditPackService;
import com.agenthub.service.ICreditPackService;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import javax.annotation.Resource;
import java.util.List;

import static com.agenthub.utils.RedisConstants.SECKILL_CREDIT_KEY;

/**
 * <p>
 * 算力额度包 服务实现类
 * </p>
 *
 * @author agenthub
 * @since 2026-06-01
 */
@Service
public class CreditPackServiceImpl extends ServiceImpl<CreditPackMapper, CreditPack> implements ICreditPackService {

    @Resource
    private ISeckillCreditPackService seckillCreditPackService;
    @Resource
    private StringRedisTemplate stringRedisTemplate;

    @Override
    public Result queryCreditPackOfAgent(Long agentId) {
        // 查询算力额度包信息
        List<CreditPack> creditPacks = getBaseMapper().queryCreditPackOfAgent(agentId);
        // 返回结果
        return Result.ok(creditPacks);
    }

    @Override
    @Transactional
    public void addSeckillCreditPack(CreditPack creditPack) {
        // 保存算力额度包
        save(creditPack);
        // 保存秒杀信息
        SeckillCreditPack seckillCreditPack = new SeckillCreditPack();
        seckillCreditPack.setCreditPackId(creditPack.getId());
        seckillCreditPack.setStock(creditPack.getStock());
        seckillCreditPack.setBeginTime(creditPack.getBeginTime());
        seckillCreditPack.setEndTime(creditPack.getEndTime());
        seckillCreditPackService.save(seckillCreditPack);
        // 保存秒杀库存到Redis中
        stringRedisTemplate.opsForValue().set(SECKILL_CREDIT_KEY + creditPack.getId(), creditPack.getStock().toString());
    }
}
