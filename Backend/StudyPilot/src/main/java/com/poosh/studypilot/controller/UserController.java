package com.poosh.studypilot.controller;

import com.poosh.studypilot.common.PageResult;
import com.poosh.studypilot.common.Result;
import com.poosh.studypilot.dto.PageQuery;
import com.poosh.studypilot.dto.user.UserCreateDTO;
import com.poosh.studypilot.dto.user.UserUpdateDTO;
import com.poosh.studypilot.entity.SysUser;
import com.poosh.studypilot.service.UserService;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;

import jakarta.validation.Valid;

import org.springframework.data.domain.Page;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/users")
@Tag(name = "用户管理", description = "用户相关接口")
public class UserController {

    private final UserService userService;

    public UserController(UserService userService) {
        this.userService = userService;
    }

    @Operation(summary = "获取全部用户", description = "返回系统中的全部用户列表")
    @GetMapping
    public Result<List<SysUser>> listUsers() {
        return Result.success(userService.listUsers());
    }

    @Operation(summary = "分页查询用户", description = "按分页参数查询用户列表")
    @GetMapping("/page")
    public Result<PageResult<SysUser>> pageUsers(@Valid @ModelAttribute PageQuery query) {
        Page<SysUser> pageData = userService.pageUsers(query.toPageable());
        return Result.success(PageResult.from(pageData));
    }

    @Operation(summary = "根据ID查询用户")
    @GetMapping("/{id}")
    public Result<SysUser> getById(@PathVariable Long id) {
        return Result.success(userService.getById(id));
    }

    @Operation(summary = "创建用户")
    @PostMapping
    public Result<SysUser> create(@Valid @RequestBody UserCreateDTO dto) {
        return Result.success(userService.create(dto));
    }

    @Operation(summary = "更新用户")
    @PutMapping("/{id}")
    public Result<SysUser> update(@PathVariable Long id, @Valid @RequestBody UserUpdateDTO dto) {
        return Result.success(userService.update(id, dto));
    }

    @Operation(summary = "删除用户")
    @DeleteMapping("/{id}")
    public Result<Void> delete(@PathVariable Long id) {
        userService.delete(id);
        return Result.success();
    }
}
