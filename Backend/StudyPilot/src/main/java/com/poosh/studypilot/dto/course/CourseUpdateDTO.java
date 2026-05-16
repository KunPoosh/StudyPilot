package com.poosh.studypilot.dto.course;

import io.swagger.v3.oas.annotations.media.Schema;

import lombok.Data;

@Data
@Schema(description = "课程更新参数")
public class CourseUpdateDTO {

    @Schema(description = "课程名称", example = "软件测试")
    private String title;

    @Schema(description = "课程介绍")
    private String description;

    @Schema(description = "封面图URL")
    private String coverUrl;

    @Schema(description = "状态: draft, published, archived", example = "published")
    private String status;
}
