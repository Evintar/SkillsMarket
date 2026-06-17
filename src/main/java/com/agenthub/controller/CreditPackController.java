package com.agenthub.controller;


import com.agenthub.dto.Result;
import com.agenthub.entity.CreditPack;
import com.agenthub.service.ICreditPackService;
import org.springframework.web.bind.annotation.*;

import javax.annotation.Resource;

/**
 * <p>
 * 算力额度包 前端控制器
 * </p>
 *
 * @author agenthub
 */
@RestController
@RequestMapping("/credit-pack")
public class CreditPackController {

    @Resource
    private ICreditPackService creditPackService;

    /**
     * 新增限时算力包
     * @param creditPack 算力额度包信息，包含秒杀信息
     * @return 算力额度包id
     */
    @PostMapping("seckill")
    public Result addSeckillCreditPack(@RequestBody CreditPack creditPack) {
        creditPackService.addSeckillCreditPack(creditPack);
        return Result.ok(creditPack.getId());
    }

    /**
     * 新增普通算力额度包
     * @param creditPack 算力额度包信息
     * @return 算力额度包id
     */
    @PostMapping
    public Result addCreditPack(@RequestBody CreditPack creditPack) {
        creditPackService.save(creditPack);
        return Result.ok(creditPack.getId());
    }


    /**
     * 查询智能体的算力额度包列表
     * @param agentId 智能体id
     * @return 算力额度包列表
     */
    @GetMapping("/list/{agentId}")
    public Result queryCreditPackOfAgent(@PathVariable("agentId") Long agentId) {
       return creditPackService.queryCreditPackOfAgent(agentId);
    }
}
