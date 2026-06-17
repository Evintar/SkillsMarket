package com.agenthub.service;

import com.agenthub.dto.Result;
import com.agenthub.entity.CreditOrder;
import com.baomidou.mybatisplus.extension.service.IService;

/**
 * <p>
 * 算力订单 服务类
 * </p>
 *
 * @author agenthub
 * @since 2026-06-01
 */
public interface ICreditOrderService extends IService<CreditOrder> {

    Result seckillCredit(Long creditPackId);
}
