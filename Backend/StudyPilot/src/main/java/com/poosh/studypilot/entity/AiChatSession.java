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
@Table(name = "ai_chat_session")
@Schema(description = "AI会话")
public class AiChatSession {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Schema(description = "会话ID", example = "1")
    private Long id;

    @Column(name = "user_id", nullable = false)
    @Schema(description = "用户ID")
    private Long userId;

    @Schema(description = "会话标题", example = "软件工程问答")
    private String title;

    @Column(name = "chat_mode", nullable = false)
    @Schema(description = "会话模式", example = "chat")
    private String chatMode;

    @Column(nullable = false)
    @Schema(description = "状态", example = "active")
    private String status;

    @Column(name = "system_prompt", columnDefinition = "text")
    @Schema(description = "系统提示词")
    private String systemPrompt;

    @Column(name = "model_name")
    @Schema(description = "模型名称")
    private String modelName;

    @Column(name = "last_message_at")
    @Schema(description = "最后消息时间")
    private LocalDateTime lastMessageAt;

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
