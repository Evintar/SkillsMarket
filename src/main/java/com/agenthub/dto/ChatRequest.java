package com.agenthub.dto;

import lombok.Data;

@Data
public class ChatRequest {

    private Long sessionId;

    private Long skillId;

    private String message;
}
