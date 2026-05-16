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
@Table(name = "assignment_submission")
@Schema(description = "作业提交记录")
public class AssignmentSubmission {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Schema(description = "提交记录ID", example = "1")
    private Long id;

    @Column(name = "assignment_id", nullable = false)
    @Schema(description = "关联作业ID")
    private Long assignmentId;

    @Column(name = "user_id", nullable = false)
    @Schema(description = "作答用户ID")
    private Long userId;

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(nullable = false, columnDefinition = "jsonb")
    @Schema(description = "作答详情, JSON数组: [{\"questionId\":1,\"answer\":\"A\",\"score\":10,\"correct\":true}, ...]")
    private List<Map<String, Object>> answers = new ArrayList<>();

    @Column(name = "total_score")
    @Schema(description = "总得分(批改后填入)")
    private Integer totalScore;

    @Column(nullable = false)
    @Schema(description = "状态: in_progress, submitted, graded", example = "in_progress")
    private String status;

    @Column(name = "submitted_at")
    @Schema(description = "提交时间")
    private LocalDateTime submittedAt;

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
