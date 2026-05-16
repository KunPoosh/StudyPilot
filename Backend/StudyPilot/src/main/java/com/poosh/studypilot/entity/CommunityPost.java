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
@Table(name = "community_post")
@SQLRestriction("deleted_at IS NULL")
@Schema(description = "社区帖子")
public class CommunityPost {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Schema(description = "帖子ID", example = "1")
    private Long id;

    @Column(name = "user_id", nullable = false)
    @Schema(description = "用户ID")
    private Long userId;

    @Column(nullable = false)
    @Schema(description = "标题", example = "关于软件工程的讨论")
    private String title;

    @Column(nullable = false, columnDefinition = "text")
    @Schema(description = "内容")
    private String content;

    @Column(name = "content_type", nullable = false)
    @Schema(description = "内容类型", example = "markdown")
    private String contentType;

    @Schema(description = "摘要")
    private String summary;

    @JdbcTypeCode(SqlTypes.ARRAY)
    @Column(columnDefinition = "text[]")
    @Schema(description = "标签")
    private List<String> tags = new ArrayList<>();

    @Column(name = "view_count", nullable = false)
    @Schema(description = "浏览数")
    private Integer viewCount;

    @Column(name = "like_count", nullable = false)
    @Schema(description = "点赞数")
    private Integer likeCount;

    @Column(name = "comment_count", nullable = false)
    @Schema(description = "评论数")
    private Integer commentCount;

    @Column(name = "is_pinned", nullable = false)
    @Schema(description = "是否置顶")
    private Boolean isPinned;

    @Column(nullable = false)
    @Schema(description = "状态", example = "published")
    private String status;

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
