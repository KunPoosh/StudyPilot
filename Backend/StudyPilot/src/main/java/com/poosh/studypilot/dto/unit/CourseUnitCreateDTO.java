package com.poosh.studypilot.dto.unit;

import io.swagger.v3.oas.annotations.media.Schema;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import lombok.Data;

@Data
@Schema(description = "课程单元创建参数")
public class CourseUnitCreateDTO {

    @NotNull(message = "课程ID不能为空")
    @Schema(description = "所属课程ID")
    private Long courseId;

    @NotBlank(message = "单元名称不能为空")
    @Schema(description = "单元名称", example = "第一章 软件测试基础")
    private String title;

    @Schema(description = "单元描述")
    private String description;

    @Schema(description = "排序序号", example = "0")
    private Integer sortOrder;
}
