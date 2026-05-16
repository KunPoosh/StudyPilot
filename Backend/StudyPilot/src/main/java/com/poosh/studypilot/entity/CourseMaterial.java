package com.poosh.studypilot.entity;

import io.swagger.v3.oas.annotations.media.Schema;

import jakarta.persistence.*;

import lombok.Data;

import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.annotations.SQLRestriction;
import org.hibernate.type.SqlTypes;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Data
@Entity
@Table(name = "course_material")
@SQLRestriction("deleted_at IS NULL")
@Schema(description = "课程资料")
public class CourseMaterial {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Schema(description = "资料ID", example = "1")
    private Long id;

    @Column(nullable = false)
    @Schema(description = "标题", example = "软件工程导论")
    private String title;

    @Schema(description = "摘要")
    private String summary;

    @Column(name = "course_name")
    @Schema(description = "课程名称", example = "软件工程")
    private String courseName;

    @Schema(description = "分类", example = "理论基础")
    private String category;

    @Column(name = "source_type", nullable = false)
    @Schema(description = "来源类型", example = "manual")
    private String sourceType;

    @Column(name = "source_url")
    @Schema(description = "来源URL")
    private String sourceUrl;

    @Column(nullable = false, columnDefinition = "text")
    @Schema(description = "内容")
    private String content;

    @JdbcTypeCode(SqlTypes.ARRAY)
    @Column(columnDefinition = "text[]")
    @Schema(description = "标签")
    private List<String> tags = new ArrayList<>();

    @Column(nullable = false)
    @Schema(description = "状态", example = "draft")
    private String status;

    @Column(name = "created_by")
    @Schema(description = "创建者ID")
    private Long createdBy;

    @Column(name = "published_at")
    @Schema(description = "发布时间")
    private LocalDateTime publishedAt;

    @Column(name = "created_at", updatable = false)
    @Schema(description = "创建时间")
    private LocalDateTime createdAt;

    @Column(name = "updated_at")
    @Schema(description = "更新时间")
    private LocalDateTime updatedAt;

    @Column(name = "deleted_at")
    @Schema(description = "删除时间")
    private LocalDateTime deletedAt;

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
