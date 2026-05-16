package com.poosh.studypilot.dto.user;

import io.swagger.v3.oas.annotations.media.Schema;

import jakarta.validation.constraints.Size;

import lombok.Data;

@Data
@Schema(description = "用户更新参数")
public class UserUpdateDTO {

    @Size(max = 64)
    @Schema(description = "昵称", example = "小明")
    private String nickname;

    @Schema(description = "邮箱", example = "student@test.com")
    private String email;

    @Schema(description = "手机号", example = "13800000000")
    private String phone;

    @Schema(description = "头像URL")
    private String avatarUrl;

    @Schema(description = "角色", example = "student")
    private String role;

    @Schema(description = "用户状态", example = "active")
    private String status;

    @Schema(description = "个人简介")
    private String bio;
}
