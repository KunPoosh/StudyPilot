package com.poosh.studypilot.controller;

import com.poosh.studypilot.common.Result;
import com.poosh.studypilot.dto.auth.LoginDTO;
import com.poosh.studypilot.dto.auth.LoginResponse;
import com.poosh.studypilot.dto.user.UserCreateDTO;
import com.poosh.studypilot.entity.SysUser;
import com.poosh.studypilot.service.UserService;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;

import jakarta.validation.Valid;

import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
@Tag(name = "认证管理", description = "登录和注册接口")
public class AuthController {

    private final UserService userService;

    public AuthController(UserService userService) {
        this.userService = userService;
    }

    @Operation(summary = "用户登录", description = "通过用户名和密码登录，返回JWT令牌")
    @PostMapping("/login")
    public Result<LoginResponse> login(@Valid @RequestBody LoginDTO dto) {
        return Result.success(userService.login(dto.getUsername(), dto.getPassword()));
    }

    @Operation(summary = "用户注册", description = "注册新用户")
    @PostMapping("/register")
    public Result<SysUser> register(@Valid @RequestBody UserCreateDTO dto) {
        return Result.success(userService.create(dto));
    }
}
