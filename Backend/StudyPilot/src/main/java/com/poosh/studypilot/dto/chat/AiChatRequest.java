package com.poosh.studypilot.dto.chat;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
@Schema(description = "AI对话请求")
public class AiChatRequest {

    @Schema(description = "会话ID，不传则自动新建", example = "1")
    private Long sessionId;

    @NotBlank(message = "消息内容不能为空")
    @Schema(description = "用户消息内容")
    private String content;

    @Schema(description = "对话模式：chat / rag，仅在新建会话时生效；老会话沿用其 chat_mode", example = "chat")
    private String chatMode;
}
