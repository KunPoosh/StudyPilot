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
@Table(name = "course_lesson")
@Schema(description = "课时")
public class CourseLesson {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Schema(description = "课时ID", example = "1")
    private Long id;

    @Column(name = "unit_id", nullable = false)
    @Schema(description = "所属单元ID")
    private Long unitId;

    @Column(nullable = false)
    @Schema(description = "课时标题", example = "1.1 软件测试概述")
    private String title;

    @Column(columnDefinition = "text")
    @Schema(description = "课时正文内容")
    private String content;

    @JdbcTypeCode(SqlTypes.ARRAY)
    @Column(name = "question_ids", columnDefinition = "bigint[]")
    @Schema(description = "题目ID数组(练习用, 不记录作答)")
    private List<Long> questionIds = new ArrayList<>();

    @JdbcTypeCode(SqlTypes.ARRAY)
    @Column(name = "knowledge_point_ids", columnDefinition = "bigint[]")
    @Schema(description = "知识点ID数组")
    private List<Long> knowledgePointIds = new ArrayList<>();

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
