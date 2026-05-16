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
@Table(name = "ai_chat_message", uniqueConstraints = {
        @UniqueConstraint(columnNames = {"session_id", "message_order"})
})
@Schema(description = "AI聊天消息")
public class AiChatMessage {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Schema(description = "消息ID", example = "1")
    private Long id;

    @Column(name = "session_id", nullable = false)
    @Schema(description = "会话ID")
    private Long sessionId;

    @Column(name = "user_id")
    @Schema(description = "用户ID")
    private Long userId;

    @Column(nullable = false)
    @Schema(description = "角色", example = "user")
    private String role;

    @Column(nullable = false, columnDefinition = "text")
    @Schema(description = "消息内容")
    private String content;

    @Column(name = "content_type", nullable = false)
    @Schema(description = "内容类型", example = "text")
    private String contentType;

    @Column(name = "message_order", nullable = false)
    @Schema(description = "消息序号")
    private Integer messageOrder;

    @Column(name = "prompt_tokens")
    @Schema(description = "提示Token数")
    private Integer promptTokens;

    @Column(name = "completion_tokens")
    @Schema(description = "补全Token数")
    private Integer completionTokens;

    @Column(name = "total_tokens")
    @Schema(description = "总Token数")
    private Integer totalTokens;

    @Column(name = "latency_ms")
    @Schema(description = "延迟毫秒")
    private Integer latencyMs;

    @Column(name = "model_name")
    @Schema(description = "模型名称")
    private String modelName;

    @Column(name = "rag_enabled", nullable = false)
    @Schema(description = "是否启用RAG")
    private Boolean ragEnabled;

    @JdbcTypeCode(SqlTypes.ARRAY)
    @Column(name = "source_material_ids", columnDefinition = "bigint[]")
    @Schema(description = "来源资料ID列表")
    private List<Long> sourceMaterialIds = new ArrayList<>();

    @Column(nullable = false)
    @Schema(description = "状态", example = "success")
    private String status;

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
