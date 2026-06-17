package com.agenthub.service;

import com.baomidou.mybatisplus.extension.service.IService;
import com.agenthub.dto.LoginFormDTO;
import com.agenthub.dto.Result;
import com.agenthub.entity.User;

import javax.servlet.http.HttpSession;

/**
 * <p>
 * 用户 服务类
 * </p>
 *
 * @author agenthub
 * @since 2026-06-01
 */
public interface IUserService extends IService<User> {

    Result sendCode(String phone, HttpSession session);

    Result login(LoginFormDTO loginForm, HttpSession session);

    Result sign();

    Result signCount();

}
