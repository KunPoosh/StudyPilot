package com.poosh.studypilot.dto.lesson;

import io.swagger.v3.oas.annotations.media.Schema;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import lombok.Data;

import java.util.List;

@Data
@Schema(description = "课时创建参数")
public class CourseLessonCreateDTO {

    @NotNull(message = "单元ID不能为空")
    @Schema(description = "所属单元ID")
    private Long unitId;

    @NotBlank(message = "课时标题不能为空")
    @Schema(description = "课时标题", example = "1.1 软件测试概述")
    private String title;

    @Schema(description = "课时正文内容")
    private String content;

    @Schema(description = "题目ID数组")
    private List<Long> questionIds;

    @Schema(description = "知识点ID数组")
    private List<Long> knowledgePointIds;

    @Schema(description = "排序序号", example = "0")
    private Integer sortOrder;
}
