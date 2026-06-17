package com.agenthub.service;

import com.agenthub.dto.ChatRequest;
import com.agenthub.dto.Result;
import com.agenthub.entity.ChatMessage;
import com.agenthub.entity.ChatSession;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;

import java.util.List;

public interface IChatService {

    /**
     * 发送消息并获取流式回复
     */
    SseEmitter sendMessage(Long userId, ChatRequest request);

    /**
     * 获取用户的会话列表
     */
    Result getSessions(Long userId);

    /**
     * 获取会话的消息历史
     */
    Result getMessages(Long sessionId);
}
