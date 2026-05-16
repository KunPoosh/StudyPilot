package com.poosh.studypilot.dto.chat;

import io.swagger.v3.oas.annotations.media.Schema;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import lombok.Data;

import java.util.List;

@Data
@Schema(description = "AI消息创建参数")
public class AiChatMessageCreateDTO {

    @NotNull(message = "会话ID不能为空")
    @Schema(description = "会话ID")
    private Long sessionId;

    @NotBlank(message = "角色不能为空")
    @Schema(description = "角色", example = "user")
    private String role;

    @NotBlank(message = "消息内容不能为空")
    @Schema(description = "消息内容")
    private String content;

    @Schema(description = "内容类型", example = "text")
    private String contentType;

    @NotNull(message = "消息序号不能为空")
    @Schema(description = "消息序号")
    private Integer messageOrder;

    @Schema(description = "提示Token数")
    private Integer promptTokens;

    @Schema(description = "补全Token数")
    private Integer completionTokens;

    @Schema(description = "总Token数")
    private Integer totalTokens;

    @Schema(description = "延迟毫秒")
    private Integer latencyMs;

    @Schema(description = "模型名称")
    private String modelName;

    @Schema(description = "是否启用RAG")
    private Boolean ragEnabled;

    @Schema(description = "来源资料ID列表")
    private List<Long> sourceMaterialIds;
}
