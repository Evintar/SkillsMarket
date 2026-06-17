package com.agenthub.service.impl;

import com.agenthub.dto.Result;
import com.agenthub.entity.CreditOrder;
import com.agenthub.mapper.CreditOrderMapper;
import com.agenthub.service.ISeckillCreditPackService;
import com.agenthub.service.ICreditOrderService;
import com.agenthub.utils.RedisIdWorker;
import com.agenthub.utils.UserHolder;
import lombok.extern.slf4j.Slf4j;
import org.redisson.api.RLock;
import org.redisson.api.RedissonClient;
import org.springframework.amqp.core.AmqpTemplate;
import org.springframework.amqp.rabbit.annotation.RabbitListener;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.core.io.ClassPathResource;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.data.redis.core.script.DefaultRedisScript;
import org.springframework.stereotype.Service;

import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;

import javax.annotation.Resource;
import java.time.LocalDateTime;
import java.util.Collections;

import static com.agenthub.config.RabbitMQConfig.ORDER_EXCHANGE;
import static com.agenthub.config.RabbitMQConfig.ORDER_ROUTING_KEY;

/**
 * <p>
 * 算力订单 服务实现类（RabbitMQ 版）
 * </p>
 *
 * @author agenthub
 * @since 2026-06-01
 */
@Slf4j
@Service
public class CreditOrderServiceImpl extends ServiceImpl<CreditOrderMapper, CreditOrder> implements ICreditOrderService {

    @Resource
    private ISeckillCreditPackService seckillCreditPackService;

    @Resource
    private RedisIdWorker redisIdWorker;

    @Resource
    private RedissonClient redissonClient;

    @Resource
    private StringRedisTemplate stringRedisTemplate;

    @Autowired
    private AmqpTemplate amqpTemplate;

    private static final DefaultRedisScript<Long> SECKILL_SCRIPT;

    static {
        SECKILL_SCRIPT = new DefaultRedisScript<>();
        SECKILL_SCRIPT.setLocation(new ClassPathResource("seckill.lua"));
        SECKILL_SCRIPT.setResultType(Long.class);
    }

    @Override
    public Result seckillCredit(Long creditPackId) {
        Long userId = UserHolder.getUser().getId();
        long orderId = redisIdWorker.nextId("order");

        // 1. 执行 Lua 脚本（只做校验和扣库存，不再发消息）
        Long result = stringRedisTemplate.execute(
                SECKILL_SCRIPT,
                Collections.emptyList(),
                creditPackId.toString(), userId.toString(), String.valueOf(orderId)
        );
        int r = result.intValue();
        if (r != 0) {
            return Result.fail(r == 1 ? "库存不足" : "不能重复下单");
        }

        // 2. 发送消息到 RabbitMQ
        String msg = userId + ":" + creditPackId + ":" + orderId;
        amqpTemplate.convertAndSend(ORDER_EXCHANGE, ORDER_ROUTING_KEY, msg);
        log.info("订单消息已发送到 RabbitMQ: {}", msg);

        return Result.ok(orderId);
    }

    /**
     * 消费订单（支持重试，失败进入死信队列）
     */
    @RabbitListener(queues = "${spring.rabbitmq.listener.queues:order.queue}")
    public void handleOrder(String msg) {
        log.info("RabbitMQ 收到订单: {}", msg);
        try {
            String[] parts = msg.split(":");
            if (parts.length < 3) {
                log.error("订单格式错误: {}", msg);
                return;
            }

            CreditOrder creditOrder = new CreditOrder();
            creditOrder.setUserId(Long.valueOf(parts[0]));
            creditOrder.setCreditPackId(Long.valueOf(parts[1]));
            creditOrder.setId(Long.valueOf(parts[2]));
            creditOrder.setCreateTime(LocalDateTime.now());
            creditOrder.setPayType(1);
            creditOrder.setStatus(1);

            createCreditOrder(creditOrder);
            log.info("订单处理成功: {}", msg);
        } catch (Exception e) {
            log.error("订单处理失败，将进入死信队列: {}", msg, e);
            // 抛出异常触发 RabbitMQ 重试
            throw e;
        }
    }

    /**
     * 死信队列消费者（记录日志，人工介入）
     */
    @RabbitListener(queues = "${spring.rabbitmq.listener.dlx-queues:order.dlx.queue}")
    public void handleDlxOrder(String msg) {
        log.error("订单进入死信队列，需人工处理: {}", msg);
        // 可在此发送告警通知
    }

    private void createCreditOrder(CreditOrder creditOrder) {
        Long userId = creditOrder.getUserId();
        Long creditPackId = creditOrder.getCreditPackId();
        RLock redisLock = redissonClient.getLock("lock:order:" + userId);
        boolean isLock = redisLock.tryLock();
        if (!isLock) {
            log.error("获取锁失败，不允许重复下单！userId={}", userId);
            return;
        }

        try {
            long count = query().eq("user_id", userId).eq("credit_pack_id", creditPackId).count();
            if (count > 0) {
                log.error("订单已存在，不允许重复下单！userId={}, creditPackId={}", userId, creditPackId);
                return;
            }

            boolean success = seckillCreditPackService.update()
                    .setSql("stock = stock - 1")
                    .eq("credit_pack_id", creditPackId).gt("stock", 0)
                    .update();
            if (!success) {
                log.error("库存不足！creditPackId={}", creditPackId);
                return;
            }

            save(creditOrder);
            log.info("订单创建成功: orderId={}, userId={}, creditPackId={}",
                    creditOrder.getId(), userId, creditPackId);
        } finally {
            redisLock.unlock();
        }
    }
}
