package com.poosh.studypilot.controller;

import com.poosh.studypilot.common.BusinessException;
import com.poosh.studypilot.common.Result;
import com.poosh.studypilot.dto.chat.AiChatRequest;
import com.poosh.studypilot.dto.chat.AiChatResponse;
import com.poosh.studypilot.service.ai.AiChatService;
import com.poosh.studypilot.util.SecurityUtils;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;

import jakarta.validation.Valid;

import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;

@RestController
@RequestMapping("/api/ai")
@Tag(name = "AI对话", description = "调用大模型的对话接口")
public class AiController {

    private final AiChatService aiChatService;

    public AiController(AiChatService aiChatService) {
        this.aiChatService = aiChatService;
    }

    @Operation(summary = "AI对话(同步)", description = "一次性返回完整回复，sessionId为空时自动新建会话")
    @PostMapping("/chat")
    public Result<AiChatResponse> chat(@Valid @RequestBody AiChatRequest req) {
        return Result.success(aiChatService.chat(currentUserId(), req));
    }

    @Operation(summary = "AI对话(SSE流式)",
            description = "流式返回。事件类型：start/delta/done/error；data 为 JSON。")
    @PostMapping(value = "/chat/stream", produces = MediaType.TEXT_EVENT_STREAM_VALUE)
    public SseEmitter chatStream(@Valid @RequestBody AiChatRequest req) {
        return aiChatService.chatStream(currentUserId(), req);
    }

    private Long currentUserId() {
        Long userId = SecurityUtils.getCurrentUserId();
        if (userId == null) {
            throw new BusinessException(401, "未登录");
        }
        return userId;
    }
}
