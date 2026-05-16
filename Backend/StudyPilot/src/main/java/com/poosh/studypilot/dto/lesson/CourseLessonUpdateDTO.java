package com.poosh.studypilot.dto.lesson;

import io.swagger.v3.oas.annotations.media.Schema;

import lombok.Data;

import java.util.List;

@Data
@Schema(description = "课时更新参数")
public class CourseLessonUpdateDTO {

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
