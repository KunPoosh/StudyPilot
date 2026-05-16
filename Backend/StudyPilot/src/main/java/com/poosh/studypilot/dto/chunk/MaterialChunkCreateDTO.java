package com.poosh.studypilot.dto.chunk;

import io.swagger.v3.oas.annotations.media.Schema;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import lombok.Data;

import java.util.List;

@Data
@Schema(description = "资料切片创建参数")
public class MaterialChunkCreateDTO {

    @NotNull(message = "资料ID不能为空")
    @Schema(description = "资料ID")
    private Long materialId;

    @NotNull(message = "切片序号不能为空")
    @Schema(description = "切片序号")
    private Integer chunkIndex;

    @NotBlank(message = "切片内容不能为空")
    @Schema(description = "切片内容")
    private String content;

    @Schema(description = "Token数量")
    private Integer tokenCount;

    @Schema(description = "关键词")
    private List<String> keywords;

    @Schema(description = "嵌入模型")
    private String embeddingModel;

    @Schema(description = "嵌入向量ID")
    private String embeddingVectorId;
}
