package com.agenthub.service;

import com.agenthub.dto.Result;
import com.agenthub.entity.VipMember;
import com.baomidou.mybatisplus.extension.service.IService;

public interface IVipMemberService extends IService<VipMember> {

    /**
     * 抢购每日免费会员
     */
    Result seckillDailyFreeVip(Long userId);

    /**
     * 检查用户是否为 VIP
     */
    boolean isVipUser(Long userId);

    /**
     * 获取用户 VIP 信息
     */
    VipMember getUserVipInfo(Long userId);
}
