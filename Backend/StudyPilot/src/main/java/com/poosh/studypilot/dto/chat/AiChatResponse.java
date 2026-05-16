package com.poosh.studypilot.dto.chat;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Schema(description = "AI对话响应")
public class AiChatResponse {

    @Schema(description = "会话ID")
    private Long sessionId;

    @Schema(description = "用户消息ID")
    private Long userMessageId;

    @Schema(description = "AI回复消息ID")
    private Long assistantMessageId;

    @Schema(description = "AI回复内容")
    private String content;

    @Schema(description = "提示Token数")
    private Integer promptTokens;

    @Schema(description = "补全Token数")
    private Integer completionTokens;

    @Schema(description = "总Token数")
    private Integer totalTokens;

    @Schema(description = "请求耗时(毫秒)")
    private Integer latencyMs;

    @Schema(description = "实际使用的模型")
    private String model;
}
