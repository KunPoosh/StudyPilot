package com.poosh.studypilot.dto.knowledgepoint;

import io.swagger.v3.oas.annotations.media.Schema;

import jakarta.validation.constraints.NotBlank;

import lombok.Data;

import java.util.List;

@Data
@Schema(description = "知识点创建参数")
public class KnowledgePointCreateDTO {

    @NotBlank(message = "知识点名称不能为空")
    @Schema(description = "知识点名称", example = "等价类划分")
    private String name;

    @NotBlank(message = "知识点内容不能为空")
    @Schema(description = "知识点内容")
    private String content;

    @Schema(description = "所属课程名", example = "软件测试")
    private String courseName;

    @Schema(description = "分类", example = "黑盒测试")
    private String category;

    @Schema(description = "标签")
    private List<String> tags;

    @Schema(description = "创建者ID")
    private Long createdBy;
}
