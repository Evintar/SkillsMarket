package com.agenthub.controller;

import com.agenthub.dto.ChatRequest;
import com.agenthub.dto.Result;
import com.agenthub.dto.UserDTO;
import com.agenthub.service.IChatService;
import com.agenthub.utils.UserHolder;
import lombok.extern.slf4j.Slf4j;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;

import javax.annotation.Resource;

@Slf4j
@RestController
@RequestMapping("/chat")
public class ChatController {

    @Resource
    private IChatService chatService;

    /**
     * 发送消息，返回 SSE 流式响应
     */
    @PostMapping("/send")
    public SseEmitter send(@RequestBody ChatRequest request) {
        UserDTO user = UserHolder.getUser();
        if (user == null) {
            log.error("用户未登录");
            SseEmitter emitter = new SseEmitter();
            try {
                emitter.send(SseEmitter.event().name("error").data("{\"message\":\"请先登录\"}"));
            } catch (Exception ignored) {}
            emitter.complete();
            return emitter;
        }
        return chatService.sendMessage(user.getId(), request);
    }

    /**
     * 获取用户的会话列表
     */
    @GetMapping("/sessions")
    public Result getSessions() {
        UserDTO user = UserHolder.getUser();
        if (user == null) {
            return Result.fail("请先登录");
        }
        return chatService.getSessions(user.getId());
    }

    /**
     * 获取会话的消息历史
     */
    @GetMapping("/messages/{sessionId}")
    public Result getMessages(@PathVariable("sessionId") Long sessionId) {
        return chatService.getMessages(sessionId);
    }
}
