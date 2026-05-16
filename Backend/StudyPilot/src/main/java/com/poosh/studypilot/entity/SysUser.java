package com.poosh.studypilot.entity;

import io.swagger.v3.oas.annotations.media.Schema;

import com.fasterxml.jackson.annotation.JsonIgnore;

import jakarta.persistence.*;

import lombok.Data;

import org.hibernate.annotations.SQLRestriction;
import org.hibernate.type.SqlTypes;
import org.hibernate.annotations.JdbcTypeCode;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.Map;

@Data
@Entity
@Table(name = "sys_user")
@SQLRestriction("deleted_at IS NULL")
@Schema(description = "系统用户")
public class SysUser {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Schema(description = "用户ID", example = "1")
    private Long id;

    @Column(nullable = false, unique = true)
    @Schema(description = "用户名", example = "admin")
    private String username;

    @JsonIgnore
    @Column(name = "password_hash", nullable = false)
    @Schema(description = "密码哈希", hidden = true)
    private String passwordHash;

    @Schema(description = "昵称", example = "管理员")
    private String nickname;

    @Column(unique = true)
    @Schema(description = "邮箱", example = "admin@test.com")
    private String email;

    @Column(unique = true)
    @Schema(description = "手机号", example = "13800000000")
    private String phone;

    @Column(name = "avatar_url")
    @Schema(description = "头像URL")
    private String avatarUrl;

    @Column(nullable = false)
    @Schema(description = "角色", example = "student")
    private String role;

    @Column(nullable = false)
    @Schema(description = "用户状态", example = "active")
    private String status;

    @Schema(description = "个人简介")
    private String bio;

    @Column(name = "last_login_at")
    @Schema(description = "最后登录时间")
    private LocalDateTime lastLoginAt;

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
