package com.agenthub.service;

import com.agenthub.dto.Result;
import com.agenthub.entity.Follow;
import com.baomidou.mybatisplus.extension.service.IService;

/**
 * <p>
 * 关注关系 服务类
 * </p>
 *
 * @author agenthub
 * @since 2026-06-01
 */
public interface IFollowService extends IService<Follow> {

    Result follow(Long followUserId, Boolean isFollow);

    Result isFollow(Long followUserId);

    Result followCommons(Long id);
}
