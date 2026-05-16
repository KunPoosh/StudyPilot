package com.poosh.studypilot.entity;

import io.swagger.v3.oas.annotations.media.Schema;

import jakarta.persistence.*;

import lombok.Data;

import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Data
@Entity
@Table(name = "material_chunk", uniqueConstraints = {
        @UniqueConstraint(columnNames = {"material_id", "chunk_index"})
})
@Schema(description = "资料切片")
public class MaterialChunk {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Schema(description = "切片ID", example = "1")
    private Long id;

    @Column(name = "material_id", nullable = false)
    @Schema(description = "资料ID")
    private Long materialId;

    @Column(name = "chunk_index", nullable = false)
    @Schema(description = "切片序号")
    private Integer chunkIndex;

    @Column(nullable = false, columnDefinition = "text")
    @Schema(description = "切片内容")
    private String content;

    @Column(name = "token_count")
    @Schema(description = "Token数量")
    private Integer tokenCount;

    @JdbcTypeCode(SqlTypes.ARRAY)
    @Column(columnDefinition = "text[]")
    @Schema(description = "关键词")
    private List<String> keywords = new ArrayList<>();

    @Column(name = "embedding_model")
    @Schema(description = "嵌入模型")
    private String embeddingModel;

    @Column(name = "embedding_vector_id")
    @Schema(description = "嵌入向量ID")
    private String embeddingVectorId;

    @Column(name = "created_at", updatable = false)
    @Schema(description = "创建时间")
    private LocalDateTime createdAt;

    @Column(name = "updated_at")
    @Schema(description = "更新时间")
    private LocalDateTime updatedAt;

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(columnDefinition = "jsonb")
    @Schema(description = "扩展信息")
    private Map<String, Object> extra = new HashMap<>();

    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
        updatedAt = LocalDateTime.now();
    }

    @PreUpdate
    protected void onUpdate() {
        updatedAt = LocalDateTime.now();
    }
}
