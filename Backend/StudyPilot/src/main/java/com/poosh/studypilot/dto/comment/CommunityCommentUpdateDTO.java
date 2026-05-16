package com.poosh.studypilot.dto.comment;

import io.swagger.v3.oas.annotations.media.Schema;

import lombok.Data;

@Data
@Schema(description = "社区评论更新参数")
public class CommunityCommentUpdateDTO {

    @Schema(description = "评论内容")
    private String content;

    @Schema(description = "状态", example = "published")
    private String status;
}
