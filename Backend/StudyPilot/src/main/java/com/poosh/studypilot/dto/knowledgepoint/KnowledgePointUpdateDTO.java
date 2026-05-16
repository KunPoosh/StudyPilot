package com.poosh.studypilot.dto.knowledgepoint;

import io.swagger.v3.oas.annotations.media.Schema;

import lombok.Data;

import java.util.List;

@Data
@Schema(description = "知识点更新参数")
public class KnowledgePointUpdateDTO {

    @Schema(description = "知识点名称", example = "等价类划分")
    private String name;

    @Schema(description = "知识点内容")
    private String content;

    @Schema(description = "所属课程名", example = "软件测试")
    private String courseName;

    @Schema(description = "分类", example = "黑盒测试")
    private String category;

    @Schema(description = "标签")
    private List<String> tags;

    @Schema(description = "状态: published, draft, archived", example = "published")
    private String status;
}
