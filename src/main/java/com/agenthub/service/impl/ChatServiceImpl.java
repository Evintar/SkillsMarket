package com.agenthub.service.impl;

import com.agenthub.dto.ChatRequest;
import com.agenthub.dto.Result;
import com.agenthub.entity.ChatMessage;
import com.agenthub.entity.ChatSession;
import com.agenthub.entity.Skill;
import com.agenthub.mapper.ChatMessageMapper;
import com.agenthub.mapper.ChatSessionMapper;
import com.agenthub.service.IChatService;
import com.agenthub.service.ISkillService;
import com.agenthub.service.IVipMemberService;
import com.agenthub.service.llm.LlmClient;
import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;

import javax.annotation.Resource;
import java.time.LocalDateTime;
import java.util.*;

@Slf4j
@Service
public class ChatServiceImpl implements IChatService {

    @Resource
    private ChatSessionMapper chatSessionMapper;

    @Resource
    private ChatMessageMapper chatMessageMapper;

    @Resource
    private LlmClient llmClient;

    @Resource
    private ISkillService skillService;

    @Resource
    private IVipMemberService vipMemberService;

    // 非 VIP 用户的 token 限制
    private static final int NON_VIP_MAX_TOKENS = 1024;
    // VIP 用户的 token 限制（无限制）
    private static final int VIP_MAX_TOKENS = 4096;
    private static final int MAX_CONTEXT_MESSAGES = 20;

    @Override
    public SseEmitter sendMessage(Long userId, ChatRequest request) {
        SseEmitter emitter = new SseEmitter(60_000L);

        try {
            // 1. 检查用户权限
            boolean isVip = vipMemberService.isVipUser(userId);

            // 2. 检查 Skill 使用权限
            Long skillId = request.getSkillId();
            if (skillId != null) {
                Skill skill = skillService.getById(skillId);
                if (skill != null && (skill.getIsFree() == null || skill.getIsFree() == 0) && !isVip) {
                    try {
                        emitter.send(SseEmitter.event().name("error").data("{\"message\":\"该 Skill 需要 VIP 权限\"}"));
                    } catch (Exception ignored) {}
                    emitter.complete();
                    return emitter;
                }
            }

            // 3. 获取或创建会话
            final Long sessionId;
            ChatSession session;
            if (request.getSessionId() == null) {
                session = createSession(userId, skillId);
                sessionId = session.getId();
            } else {
                sessionId = request.getSessionId();
                session = chatSessionMapper.selectById(sessionId);
                if (session == null) {
                    try {
                        emitter.send(SseEmitter.event().name("error").data("{\"message\":\"会话不存在\"}"));
                    } catch (Exception ignored) {}
                    emitter.complete();
                    return emitter;
                }
            }

            // 4. 保存用户消息
            ChatMessage userMsg = new ChatMessage();
            userMsg.setSessionId(sessionId);
            userMsg.setRole("user");
            userMsg.setContent(request.getMessage());
            userMsg.setCreateTime(LocalDateTime.now());
            chatMessageMapper.insert(userMsg);

            // 5. 如果是第一条消息，更新会话标题
            if (session.getTitle() == null) {
                String title = request.getMessage().length() > 50
                        ? request.getMessage().substring(0, 50) + "..."
                        : request.getMessage();
                session.setTitle(title);
                chatSessionMapper.updateById(session);
            }

            // 6. 构建上下文消息
            List<Map<String, String>> messages = buildContext(sessionId, skillId);

            // 7. 流式调用 LLM
            StringBuilder fullResponse = new StringBuilder();
            llmClient.chatStream(
                    messages,
                    chunk -> {
                        try {
                            fullResponse.append(chunk);
                            emitter.send(SseEmitter.event().name("message").data(chunk));
                        } catch (Exception e) {
                            log.error("SSE 推送失败", e);
                        }
                    },
                    fullContent -> {
                        try {
                            ChatMessage assistantMsg = new ChatMessage();
                            assistantMsg.setSessionId(sessionId);
                            assistantMsg.setRole("assistant");
                            assistantMsg.setContent(fullContent);
                            assistantMsg.setCreateTime(LocalDateTime.now());
                            chatMessageMapper.insert(assistantMsg);
                            emitter.send(SseEmitter.event().name("done").data("{\"status\":\"ok\"}"));
                        } catch (Exception e) {
                            log.error("保存回复失败", e);
                        }
                        emitter.complete();
                    },
                    error -> {
                        try {
                            emitter.send(SseEmitter.event().name("error").data("{\"message\":\"" + error.getMessage() + "\"}"));
                        } catch (Exception ignored) {}
                        emitter.complete();
                    }
            );
        } catch (Exception e) {
            log.error("发送消息异常", e);
            try {
                emitter.send(SseEmitter.event().name("error").data("{\"message\":\"服务器异常\"}"));
            } catch (Exception ignored) {}
            emitter.complete();
        }

        return emitter;
    }

    @Override
    public Result getSessions(Long userId) {
        List<ChatSession> sessions = chatSessionMapper.selectList(
                new LambdaQueryWrapper<ChatSession>()
                        .eq(ChatSession::getUserId, userId)
                        .orderByDesc(ChatSession::getUpdateTime)
        );
        return Result.ok(sessions);
    }

    @Override
    public Result getMessages(Long sessionId) {
        List<ChatMessage> messages = chatMessageMapper.selectList(
                new LambdaQueryWrapper<ChatMessage>()
                        .eq(ChatMessage::getSessionId, sessionId)
                        .orderByAsc(ChatMessage::getCreateTime)
        );
        return Result.ok(messages);
    }

    private ChatSession createSession(Long userId, Long skillId) {
        ChatSession session = new ChatSession();
        session.setUserId(userId);
        session.setAgentId(skillId); // 复用 agentId 字段
        session.setCreateTime(LocalDateTime.now());
        session.setUpdateTime(LocalDateTime.now());
        chatSessionMapper.insert(session);
        return session;
    }

    private List<Map<String, String>> buildContext(Long sessionId, Long skillId) {
        List<Map<String, String>> messages = new ArrayList<>();

        // 添加系统提示词
        String systemPrompt = buildSystemPrompt(skillId);
        Map<String, String> systemMsg = new HashMap<>();
        systemMsg.put("role", "system");
        systemMsg.put("content", systemPrompt);
        messages.add(systemMsg);

        // 加载历史消息
        List<ChatMessage> history = chatMessageMapper.selectList(
                new LambdaQueryWrapper<ChatMessage>()
                        .eq(ChatMessage::getSessionId, sessionId)
                        .orderByAsc(ChatMessage::getCreateTime)
                        .last("LIMIT " + MAX_CONTEXT_MESSAGES)
        );

        for (ChatMessage msg : history) {
            Map<String, String> m = new HashMap<>();
            m.put("role", msg.getRole());
            m.put("content", msg.getContent());
            messages.add(m);
        }

        return messages;
    }

    private String buildSystemPrompt(Long skillId) {
        try {
            Skill skill = skillService.getById(skillId);
            if (skill != null) {
                return "你是技能「" + skill.getName() + "」的AI助手。\n" +
                        "技能描述：" + skill.getDescription() + "\n" +
                        "分类：" + skill.getCategory() + "\n" +
                        "请根据这个技能的特性和能力来回答用户的问题。如果问题超出这个技能的范围，请诚实告知。";
            }
        } catch (Exception e) {
            log.warn("获取技能信息失败: {}", skillId, e);
        }
        return "你是一个专业的AI助手，请用友好、专业的方式回答用户的问题。";
    }
}
