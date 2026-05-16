package com.poosh.studypilot.controller;

import com.poosh.studypilot.common.PageResult;
import com.poosh.studypilot.common.Result;
import com.poosh.studypilot.dto.PageQuery;
import com.poosh.studypilot.dto.chat.AiChatSessionCreateDTO;
import com.poosh.studypilot.dto.chat.AiChatSessionUpdateDTO;
import com.poosh.studypilot.entity.AiChatSession;
import com.poosh.studypilot.service.AiChatSessionService;
import com.poosh.studypilot.util.SecurityUtils;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;

import jakarta.validation.Valid;

import org.springframework.data.domain.Page;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/chat-sessions")
@Tag(name = "AI会话管理", description = "AI会话相关接口")
public class AiChatSessionController {

    private final AiChatSessionService sessionService;

    public AiChatSessionController(AiChatSessionService sessionService) {
        this.sessionService = sessionService;
    }

    @Operation(summary = "获取全部AI会话")
    @GetMapping
    public Result<List<AiChatSession>> listAll() {
        return Result.success(sessionService.listAll());
    }

    @Operation(summary = "分页查询AI会话")
    @GetMapping("/page")
    public Result<PageResult<AiChatSession>> page(@Valid @ModelAttribute PageQuery query) {
        Page<AiChatSession> pageData = sessionService.page(query.toPageable());
        return Result.success(PageResult.from(pageData));
    }

    @Operation(summary = "根据ID查询AI会话")
    @GetMapping("/{id}")
    public Result<AiChatSession> getById(@PathVariable Long id) {
        return Result.success(sessionService.getById(id));
    }

    @Operation(summary = "根据用户ID查询AI会话列表")
    @GetMapping("/user/{userId}")
    public Result<List<AiChatSession>> getByUserId(@PathVariable Long userId) {
        return Result.success(sessionService.getByUserId(userId));
    }

    @Operation(summary = "创建AI会话")
    @PostMapping
    public Result<AiChatSession> create(@Valid @RequestBody AiChatSessionCreateDTO dto) {
        return Result.success(sessionService.create(dto, SecurityUtils.getCurrentUserId()));
    }

    @Operation(summary = "更新AI会话")
    @PutMapping("/{id}")
    public Result<AiChatSession> update(@PathVariable Long id, @Valid @RequestBody AiChatSessionUpdateDTO dto) {
        return Result.success(sessionService.update(id, dto));
    }

    @Operation(summary = "删除AI会话")
    @DeleteMapping("/{id}")
    public Result<Void> delete(@PathVariable Long id) {
        sessionService.delete(id);
        return Result.success();
    }
}
