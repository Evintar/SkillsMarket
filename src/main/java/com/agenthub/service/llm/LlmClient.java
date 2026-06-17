package com.agenthub.service.llm;

import com.agenthub.config.LlmConfig;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.node.ArrayNode;
import com.fasterxml.jackson.databind.node.ObjectNode;
import lombok.extern.slf4j.Slf4j;
import okhttp3.*;
import org.springframework.stereotype.Component;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;

import javax.annotation.Resource;
import java.io.BufferedReader;
import java.io.IOException;
import java.io.InputStreamReader;
import java.util.List;
import java.util.Map;
import java.util.concurrent.TimeUnit;
import java.util.function.Consumer;

@Slf4j
@Component
public class LlmClient {

    @Resource
    private LlmConfig llmConfig;

    private final OkHttpClient httpClient = new OkHttpClient.Builder()
            .connectTimeout(30, TimeUnit.SECONDS)
            .readTimeout(60, TimeUnit.SECONDS)
            .writeTimeout(30, TimeUnit.SECONDS)
            .build();

    private final ObjectMapper objectMapper = new ObjectMapper();

    /**
     * 流式调用 OpenAI 兼容 API
     *
     * @param messages   消息列表，每条包含 role 和 content
     * @param onChunk    收到每个 token 时的回调
     * @param onComplete 完成时的回调（传入完整回复）
     * @param onError    出错时的回调
     */
    public void chatStream(List<Map<String, String>> messages,
                           Consumer<String> onChunk,
                           Consumer<String> onComplete,
                           Consumer<Exception> onError) {
        try {
            ObjectNode body = objectMapper.createObjectNode();
            body.put("model", llmConfig.getModel());
            body.put("stream", true);
            body.put("max_tokens", llmConfig.getMaxTokens());

            ArrayNode messagesNode = body.putArray("messages");
            for (Map<String, String> msg : messages) {
                ObjectNode msgNode = messagesNode.addObject();
                msgNode.put("role", msg.get("role"));
                msgNode.put("content", msg.get("content"));
            }

            Request request = new Request.Builder()
                    .url(llmConfig.getApiUrl())
                    .addHeader("Authorization", "Bearer " + llmConfig.getApiKey())
                    .addHeader("Content-Type", "application/json")
                    .post(RequestBody.create(
                            MediaType.parse("application/json"),
                            objectMapper.writeValueAsString(body)
                    ))
                    .build();

            httpClient.newCall(request).enqueue(new Callback() {
                @Override
                public void onFailure(Call call, IOException e) {
                    log.error("LLM API 调用失败", e);
                    onError.accept(e);
                }

                @Override
                public void onResponse(Call call, Response response) throws IOException {
                    if (!response.isSuccessful()) {
                        String errorBody = response.body() != null ? response.body().string() : "unknown";
                        log.error("LLM API 返回错误: {} - {}", response.code(), errorBody);
                        onError.accept(new RuntimeException("LLM API error: " + response.code()));
                        return;
                    }

                    StringBuilder fullContent = new StringBuilder();
                    try (BufferedReader reader = new BufferedReader(
                            new InputStreamReader(response.body().byteStream()))) {
                        String line;
                        while ((line = reader.readLine()) != null) {
                            if (line.isEmpty() || !line.startsWith("data: ")) {
                                continue;
                            }
                            String data = line.substring(6).trim();
                            if ("[DONE]".equals(data)) {
                                break;
                            }
                            try {
                                JsonNode json = objectMapper.readTree(data);
                                JsonNode delta = json.at("/choices/0/delta/content");
                                if (!delta.isMissingNode() && !delta.isNull()) {
                                    String chunk = delta.asText();
                                    fullContent.append(chunk);
                                    onChunk.accept(chunk);
                                }
                            } catch (Exception e) {
                                log.warn("解析 SSE 数据失败: {}", data, e);
                            }
                        }
                    }
                    onComplete.accept(fullContent.toString());
                }
            });
        } catch (Exception e) {
            log.error("构建 LLM 请求失败", e);
            onError.accept(e);
        }
    }
}
