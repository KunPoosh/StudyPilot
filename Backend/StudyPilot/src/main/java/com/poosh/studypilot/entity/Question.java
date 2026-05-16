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
@Table(name = "question")
@SQLRestriction("deleted_at IS NULL")
@Schema(description = "题库题目")
public class Question {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Schema(description = "题目ID", example = "1")
    private Long id;

    @Column(nullable = false)
    @Schema(description = "题目类型: single_choice, multiple_choice, fill_blank, short_answer", example = "single_choice")
    private String type;

    @Schema(description = "难度: easy, medium, hard", example = "medium")
    private String difficulty;

    @Column(nullable = false, columnDefinition = "text")
    @Schema(description = "题干")
    private String stem;

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(columnDefinition = "jsonb")
    @Schema(description = "选项(选择题), JSON数组格式: [{\"label\":\"A\",\"content\":\"选项内容\"}, ...]")
    private List<Map<String, String>> options;

    @Column(nullable = false, columnDefinition = "text")
    @Schema(description = "答案: 单选题存选项标识如A, 多选题存A,B,D, 填空题存答案文本, 简答题存参考答案")
    private String answer;

    @Column(columnDefinition = "text")
    @Schema(description = "解析")
    private String explanation;

    @Column(name = "course_name")
    @Schema(description = "所属课程", example = "软件测试")
    private String courseName;

    @Schema(description = "分类/章节", example = "单元测试")
    private String category;

    @JdbcTypeCode(SqlTypes.ARRAY)
    @Column(columnDefinition = "text[]")
    @Schema(description = "标签")
    private List<String> tags = new ArrayList<>();

    @Column(nullable = false)
    @Schema(description = "状态: published, draft, archived", example = "published")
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
