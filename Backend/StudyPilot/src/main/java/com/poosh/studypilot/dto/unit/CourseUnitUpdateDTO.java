package com.poosh.studypilot.dto.unit;

import io.swagger.v3.oas.annotations.media.Schema;

import lombok.Data;

@Data
@Schema(description = "课程单元更新参数")
public class CourseUnitUpdateDTO {

    @Schema(description = "单元名称", example = "第一章 软件测试基础")
    private String title;

    @Schema(description = "单元描述")
    private String description;

    @Schema(description = "排序序号", example = "0")
    private Integer sortOrder;
}
