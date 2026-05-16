package com.poosh.studypilot.dto.post;

import io.swagger.v3.oas.annotations.media.Schema;

import lombok.Data;

import java.util.List;

@Data
@Schema(description = "社区帖子更新参数")
public class CommunityPostUpdateDTO {

    @Schema(description = "标题", example = "关于软件工程的讨论")
    private String title;

    @Schema(description = "内容")
    private String content;

    @Schema(description = "内容类型", example = "markdown")
    private String contentType;

    @Schema(description = "摘要")
    private String summary;

    @Schema(description = "标签")
    private List<String> tags;

    @Schema(description = "是否置顶")
    private Boolean isPinned;

    @Schema(description = "状态", example = "published")
    private String status;
}
