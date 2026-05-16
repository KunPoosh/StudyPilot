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
@Table(name = "community_comment")
@SQLRestriction("deleted_at IS NULL")
@Schema(description = "社区评论")
public class CommunityComment {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Schema(description = "评论ID", example = "1")
    private Long id;

    @Column(name = "post_id", nullable = false)
    @Schema(description = "帖子ID")
    private Long postId;

    @Column(name = "user_id", nullable = false)
    @Schema(description = "用户ID")
    private Long userId;

    @Column(name = "parent_id")
    @Schema(description = "父评论ID")
    private Long parentId;

    @Column(name = "reply_to_user_id")
    @Schema(description = "回复目标用户ID")
    private Long replyToUserId;

    @Column(nullable = false, columnDefinition = "text")
    @Schema(description = "评论内容")
    private String content;

    @Column(nullable = false)
    @Schema(description = "状态", example = "published")
    private String status;

    @Column(name = "like_count", nullable = false)
    @Schema(description = "点赞数")
    private Integer likeCount;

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
