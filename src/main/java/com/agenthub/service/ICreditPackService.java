package com.agenthub.service;

import com.agenthub.dto.Result;
import com.agenthub.entity.CreditPack;
import com.baomidou.mybatisplus.extension.service.IService;

/**
 * <p>
 * 算力额度包 服务类
 * </p>
 *
 * @author agenthub
 * @since 2026-06-01
 */
public interface ICreditPackService extends IService<CreditPack> {

    Result queryCreditPackOfAgent(Long agentId);

    void addSeckillCreditPack(CreditPack creditPack);
}
