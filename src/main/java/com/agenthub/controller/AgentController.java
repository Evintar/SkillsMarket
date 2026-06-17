package com.agenthub.controller;


import cn.hutool.core.util.StrUtil;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.agenthub.dto.Result;
import com.agenthub.entity.Agent;
import com.agenthub.service.IAgentService;
import com.agenthub.utils.SystemConstants;
import org.springframework.web.bind.annotation.*;

import javax.annotation.Resource;

/**
 * <p>
 * 智能体 前端控制器
 * </p>
 *
 * @author agenthub
 */
@RestController
@RequestMapping("/agent")
public class AgentController {

    @Resource
    public IAgentService agentService;

    /**
     * 根据id查询智能体信息
     * @param id 智能体id
     * @return 智能体详情数据
     */
    @GetMapping("/{id}")
    public Result queryAgentById(@PathVariable("id") Long id) {
        return agentService.queryById(id);
    }

    /**
     * 新增智能体信息
     * @param agent 智能体数据
     * @return 智能体id
     */
    @PostMapping
    public Result saveAgent(@RequestBody Agent agent) {
        // 写入数据库
        agentService.save(agent);
        // 返回智能体id
        return Result.ok(agent.getId());
    }

    /**
     * 更新智能体信息
     * @param agent 智能体数据
     * @return 无
     */
    @PutMapping
    public Result updateAgent(@RequestBody Agent agent) {
        // 写入数据库
        return agentService.update(agent);
    }

    /**
     * 根据智能体分类分页查询智能体信息
     * @param typeId 智能体分类
     * @param current 页码
     * @return 智能体列表
     */
    @GetMapping("/of/type")
    public Result queryAgentByType(
            @RequestParam("typeId") Integer typeId,
            @RequestParam(value = "current", defaultValue = "1") Integer current,
            @RequestParam(value = "x", required = false) Double x,
            @RequestParam(value = "y", required = false) Double y
    ) {
       return agentService.queryAgentByType(typeId, current, x, y);
    }

    /**
     * 根据智能体名称关键字分页查询智能体信息
     * @param name 智能体名称关键字
     * @param current 页码
     * @return 智能体列表
     */
    @GetMapping("/of/name")
    public Result queryAgentByName(
            @RequestParam(value = "name", required = false) String name,
            @RequestParam(value = "current", defaultValue = "1") Integer current
    ) {
        // 根据类型分页查询
        Page<Agent> page = agentService.query()
                .like(StrUtil.isNotBlank(name), "name", name)
                .page(new Page<>(current, SystemConstants.MAX_PAGE_SIZE));
        // 返回数据
        return Result.ok(page.getRecords());
    }
}
