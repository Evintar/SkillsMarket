package com.agenthub.service;

import com.agenthub.dto.Result;
import com.agenthub.entity.Agent;
import com.baomidou.mybatisplus.extension.service.IService;

/**
 * <p>
 * 智能体 服务类
 * </p>
 *
 * @author agenthub
 * @since 2026-06-01
 */
public interface IAgentService extends IService<Agent> {

    Result queryById(Long id);

    Result update(Agent agent);

    Result queryAgentByType(Integer typeId, Integer current, Double x, Double y);
}
