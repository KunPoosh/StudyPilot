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
@Table(name = "assignment")
@SQLRestriction("deleted_at IS NULL")
@Schema(description = "作业")
public class Assignment {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Schema(description = "作业ID", example = "1")
    private Long id;

    @Column(nullable = false)
    @Schema(description = "作业标题", example = "第一章课后练习")
    private String title;

    @Column(columnDefinition = "text")
    @Schema(description = "作业说明/描述")
    private String description;

    @Column(name = "course_id")
    @Schema(description = "关联课程ID")
    private Long courseId;

    @Column(name = "course_name")
    @Schema(description = "所属课程", example = "软件测试")
    private String courseName;

    @JdbcTypeCode(SqlTypes.ARRAY)
    @Column(name = "question_ids", columnDefinition = "bigint[]")
    @Schema(description = "题目ID数组, 有序")
    private List<Long> questionIds = new ArrayList<>();

    @Column(name = "start_time")
    @Schema(description = "开始时间")
    private LocalDateTime startTime;

    @Schema(description = "截止时间")
    private LocalDateTime deadline;

    @Column(name = "total_score")
    @Schema(description = "总分")
    private Integer totalScore;

    @Column(nullable = false)
    @Schema(description = "状态: draft, published, closed", example = "draft")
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
