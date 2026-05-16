package com.poosh.studypilot.dto.course;

import io.swagger.v3.oas.annotations.media.Schema;

import jakarta.validation.constraints.NotBlank;

import lombok.Data;

@Data
@Schema(description = "课程创建参数")
public class CourseCreateDTO {

    @NotBlank(message = "课程名称不能为空")
    @Schema(description = "课程名称", example = "软件测试")
    private String title;

    @Schema(description = "课程介绍")
    private String description;

    @Schema(description = "封面图URL")
    private String coverUrl;

    @Schema(description = "创建者ID")
    private Long createdBy;
}
