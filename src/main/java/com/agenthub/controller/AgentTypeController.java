package com.agenthub.controller;


import com.agenthub.dto.Result;
import com.agenthub.entity.AgentType;
import com.agenthub.service.IAgentTypeService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import javax.annotation.Resource;
import java.util.List;

/**
 * <p>
 * 智能体分类 前端控制器
 * </p>
 *
 * @author agenthub
 */
@RestController
@RequestMapping("/agent-type")
public class AgentTypeController {
    @Resource
    private IAgentTypeService typeService;

    @GetMapping("list")
    public Result queryTypeList() {
        List<AgentType> typeList = typeService
                .query().orderByAsc("sort").list();
        return Result.ok(typeList);
    }
}
