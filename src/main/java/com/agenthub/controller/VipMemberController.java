package com.agenthub.controller;

import com.agenthub.dto.Result;
import com.agenthub.dto.UserDTO;
import com.agenthub.entity.VipMember;
import com.agenthub.service.IVipMemberService;
import com.agenthub.utils.UserHolder;
import org.springframework.web.bind.annotation.*;

import javax.annotation.Resource;

@RestController
@RequestMapping("/vip")
public class VipMemberController {

    @Resource
    private IVipMemberService vipMemberService;

    /**
     * 抢购每日免费会员
     */
    @PostMapping("/seckill")
    public Result seckillDailyFreeVip() {
        UserDTO user = UserHolder.getUser();
        if (user == null) {
            return Result.fail("请先登录");
        }
        return vipMemberService.seckillDailyFreeVip(user.getId());
    }

    /**
     * 检查用户是否为 VIP
     */
    @GetMapping("/check")
    public Result checkVip() {
        UserDTO user = UserHolder.getUser();
        if (user == null) {
            return Result.ok(false);
        }
        boolean isVip = vipMemberService.isVipUser(user.getId());
        return Result.ok(isVip);
    }

    /**
     * 获取用户 VIP 信息
     */
    @GetMapping("/info")
    public Result getVipInfo() {
        UserDTO user = UserHolder.getUser();
        if (user == null) {
            return Result.fail("请先登录");
        }
        VipMember vipInfo = vipMemberService.getUserVipInfo(user.getId());
        return Result.ok(vipInfo);
    }
}
