package com.agenthub.service.impl;

import com.agenthub.entity.UserInfo;
import com.agenthub.mapper.UserInfoMapper;
import com.agenthub.service.IUserInfoService;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import org.springframework.stereotype.Service;

/**
 * <p>
 * 用户信息 服务实现类
 * </p>
 *
 * @author agenthub
 * @since 2026-06-01
 */
@Service
public class UserInfoServiceImpl extends ServiceImpl<UserInfoMapper, UserInfo> implements IUserInfoService {

}
