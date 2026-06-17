package com.agenthub.controller;


import com.agenthub.dto.Result;
import com.agenthub.service.ICreditOrderService;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;

import org.springframework.web.bind.annotation.RestController;

import javax.annotation.Resource;

/**
 * <p>
 * 算力订单 前端控制器
 * </p>
 *
 * @author agenthub
 */
@RestController
@RequestMapping("/credit-order")
public class CreditOrderController {

    @Resource
    private ICreditOrderService creditOrderService;

    @PostMapping("seckill/{id}")
    public Result seckillCredit(@PathVariable("id") Long creditPackId) {
        return creditOrderService.seckillCredit(creditPackId);
    }
}
