package com.poosh.studypilot.dto.chat;

import io.swagger.v3.oas.annotations.media.Schema;

import lombok.Data;

@Data
@Schema(description = "AI会话创建参数")
public class AiChatSessionCreateDTO {

    @Schema(description = "会话标题", example = "软件工程问答")
    private String title;

    @Schema(description = "会话模式", example = "chat")
    private String chatMode;

    @Schema(description = "系统提示词")
    private String systemPrompt;

    @Schema(description = "模型名称")
    private String modelName;
}
