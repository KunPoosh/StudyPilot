package com.poosh.studypilot.dto.post;

import io.swagger.v3.oas.annotations.media.Schema;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import lombok.Data;

import java.util.List;

@Data
@Schema(description = "社区帖子创建参数")
public class CommunityPostCreateDTO {

    @NotNull(message = "用户ID不能为空")
    @Schema(description = "用户ID")
    private Long userId;

    @NotBlank(message = "标题不能为空")
    @Schema(description = "标题", example = "关于软件工程的讨论")
    private String title;

    @NotBlank(message = "内容不能为空")
    @Schema(description = "内容")
    private String content;

    @Schema(description = "内容类型", example = "markdown")
    private String contentType;

    @Schema(description = "摘要")
    private String summary;

    @Schema(description = "标签")
    private List<String> tags;
}
