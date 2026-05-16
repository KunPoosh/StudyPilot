package com.poosh.studypilot.dto.chat;

import io.swagger.v3.oas.annotations.media.Schema;

import lombok.Data;

import java.util.List;

@Data
@Schema(description = "AI消息更新参数")
public class AiChatMessageUpdateDTO {

    @Schema(description = "消息内容")
    private String content;

    @Schema(description = "状态", example = "success")
    private String status;

    @Schema(description = "提示Token数")
    private Integer promptTokens;

    @Schema(description = "补全Token数")
    private Integer completionTokens;

    @Schema(description = "总Token数")
    private Integer totalTokens;

    @Schema(description = "延迟毫秒")
    private Integer latencyMs;

    @Schema(description = "来源资料ID列表")
    private List<Long> sourceMaterialIds;
}
