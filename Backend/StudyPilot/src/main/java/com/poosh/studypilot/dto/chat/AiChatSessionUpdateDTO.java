package com.poosh.studypilot.dto.chat;

import io.swagger.v3.oas.annotations.media.Schema;

import lombok.Data;

@Data
@Schema(description = "AI会话更新参数")
public class AiChatSessionUpdateDTO {

    @Schema(description = "会话标题", example = "软件工程问答")
    private String title;

    @Schema(description = "状态", example = "archived")
    private String status;

    @Schema(description = "系统提示词")
    private String systemPrompt;

    @Schema(description = "模型名称")
    private String modelName;
}
