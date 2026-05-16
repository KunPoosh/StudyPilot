package com.poosh.studypilot.dto.user;

import io.swagger.v3.oas.annotations.media.Schema;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

import lombok.Data;

@Data
@Schema(description = "用户创建参数")
public class UserCreateDTO {

    @NotBlank(message = "用户名不能为空")
    @Size(min = 3, max = 64, message = "用户名长度 3-64")
    @Schema(description = "用户名", example = "student01")
    private String username;

    @NotBlank(message = "密码不能为空")
    @Size(min = 6, max = 128, message = "密码长度 6-128")
    @Schema(description = "密码", example = "123456")
    private String password;

    @Size(max = 64)
    @Schema(description = "昵称", example = "小明")
    private String nickname;

    @Schema(description = "邮箱", example = "student@test.com")
    private String email;

    @Schema(description = "手机号", example = "13800000000")
    private String phone;

    @Schema(description = "角色", example = "student")
    private String role;
}
