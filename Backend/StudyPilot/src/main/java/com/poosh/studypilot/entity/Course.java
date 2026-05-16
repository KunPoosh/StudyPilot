package com.poosh.studypilot.entity;

import io.swagger.v3.oas.annotations.media.Schema;

import jakarta.persistence.*;

import lombok.Data;

import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.annotations.SQLRestriction;
import org.hibernate.type.SqlTypes;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.Map;

@Data
@Entity
@Table(name = "course")
@SQLRestriction("deleted_at IS NULL")
@Schema(description = "课程")
public class Course {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Schema(description = "课程ID", example = "1")
    private Long id;

    @Column(nullable = false)
    @Schema(description = "课程名称", example = "软件测试")
    private String title;

    @Column(columnDefinition = "text")
    @Schema(description = "课程介绍")
    private String description;

    @Column(name = "cover_url")
    @Schema(description = "封面图URL")
    private String coverUrl;

    @Column(nullable = false)
    @Schema(description = "状态: draft, published, archived", example = "draft")
    private String status;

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
