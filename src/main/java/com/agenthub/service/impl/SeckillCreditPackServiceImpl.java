package com.agenthub.service.impl;

import com.agenthub.entity.SeckillCreditPack;
import com.agenthub.mapper.SeckillCreditPackMapper;
import com.agenthub.service.ISeckillCreditPackService;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import org.springframework.stereotype.Service;

/**
 * <p>
 * 限时算力包，与算力额度包是一对一关系 服务实现类
 * </p>
 *
 * @author agenthub
 * @since 2026-06-01
 */
@Service
public class SeckillCreditPackServiceImpl extends ServiceImpl<SeckillCreditPackMapper, SeckillCreditPack> implements ISeckillCreditPackService {

}
