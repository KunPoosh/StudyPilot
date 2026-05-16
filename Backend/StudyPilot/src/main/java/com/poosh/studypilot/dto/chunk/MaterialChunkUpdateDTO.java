package com.poosh.studypilot.dto.chunk;

import io.swagger.v3.oas.annotations.media.Schema;

import lombok.Data;

import java.util.List;

@Data
@Schema(description = "资料切片更新参数")
public class MaterialChunkUpdateDTO {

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
