package com.poosh.studypilot.dto.material;

import io.swagger.v3.oas.annotations.media.Schema;

import lombok.Data;

import java.util.List;

@Data
@Schema(description = "课程资料更新参数")
public class CourseMaterialUpdateDTO {

    @Schema(description = "标题", example = "软件工程导论")
    private String title;

    @Schema(description = "摘要")
    private String summary;

    @Schema(description = "课程名称", example = "软件工程")
    private String courseName;

    @Schema(description = "分类", example = "理论基础")
    private String category;

    @Schema(description = "来源类型", example = "manual")
    private String sourceType;

    @Schema(description = "来源URL")
    private String sourceUrl;

    @Schema(description = "内容")
    private String content;

    @Schema(description = "标签")
    private List<String> tags;

    @Schema(description = "状态", example = "published")
    private String status;
}
