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
@Table(name = "course_unit")
@Schema(description = "课程单元")
public class CourseUnit {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Schema(description = "单元ID", example = "1")
    private Long id;

    @Column(name = "course_id", nullable = false)
    @Schema(description = "所属课程ID")
    private Long courseId;

    @Column(nullable = false)
    @Schema(description = "单元名称", example = "第一章 软件测试基础")
    private String title;

    @Column(columnDefinition = "text")
    @Schema(description = "单元描述")
    private String description;

    @Column(name = "sort_order", nullable = false)
    @Schema(description = "排序序号")
    private Integer sortOrder;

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
