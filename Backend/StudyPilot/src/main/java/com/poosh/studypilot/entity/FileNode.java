package com.poosh.studypilot.entity;

import io.swagger.v3.oas.annotations.media.Schema;

import jakarta.persistence.*;

import lombok.Data;

import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.Map;

@Data
@Entity
@Table(name = "file_node")
@Schema(description = "资料库节点（文件夹或文件）")
public class FileNode {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Schema(description = "节点ID")
    private Long id;

    @Column(name = "parent_id")
    @Schema(description = "父节点ID（NULL 为根目录）")
    private Long parentId;

    @Column(nullable = false)
    @Schema(description = "显示名（文件名/文件夹名）")
    private String name;

    @Column(name = "node_type", nullable = false)
    @Schema(description = "节点类型: folder / file")
    private String nodeType;

    @Column(name = "storage_bucket")
    @Schema(description = "OSS 桶（仅文件）")
    private String storageBucket;

    @Column(name = "storage_key")
    @Schema(description = "OSS 对象 key（仅文件）")
    private String storageKey;

    @Column(name = "content_type")
    @Schema(description = "MIME 类型（仅文件）")
    private String contentType;

    @Column(name = "size_bytes")
    @Schema(description = "文件大小（字节）")
    private Long sizeBytes;

    @Column(name = "checksum")
    @Schema(description = "校验和（预留）")
    private String checksum;

    @Column(nullable = false)
    @Schema(description = "节点深度（根=0）")
    private Integer depth;

    @Column(name = "created_by")
    @Schema(description = "创建者ID")
    private Long createdBy;

    @Column(name = "created_at", updatable = false)
    @Schema(description = "创建时间")
    private LocalDateTime createdAt;

    @Column(name = "updated_at")
    @Schema(description = "更新时间")
    private LocalDateTime updatedAt;

    @Column(name = "deleted_at")
    @Schema(description = "删除时间（软删）")
    private LocalDateTime deletedAt;

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(columnDefinition = "jsonb")
    @Schema(description = "扩展信息")
    private Map<String, Object> extra = new HashMap<>();

    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
        updatedAt = LocalDateTime.now();
        if (depth == null) depth = 0;
    }

    @PreUpdate
    protected void onUpdate() {
        updatedAt = LocalDateTime.now();
    }
}
