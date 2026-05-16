package com.poosh.studypilot.controller;

import com.poosh.studypilot.common.PageResult;
import com.poosh.studypilot.common.Result;
import com.poosh.studypilot.dto.PageQuery;
import com.poosh.studypilot.dto.chat.AiChatMessageCreateDTO;
import com.poosh.studypilot.dto.chat.AiChatMessageUpdateDTO;
import com.poosh.studypilot.entity.AiChatMessage;
import com.poosh.studypilot.service.AiChatMessageService;
import com.poosh.studypilot.util.SecurityUtils;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;

import jakarta.validation.Valid;

import org.springframework.data.domain.Page;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/chat-messages")
@Tag(name = "AI消息管理", description = "AI聊天消息相关接口")
public class AiChatMessageController {

    private final AiChatMessageService messageService;

    public AiChatMessageController(AiChatMessageService messageService) {
        this.messageService = messageService;
    }

    @Operation(summary = "获取全部AI消息")
    @GetMapping
    public Result<List<AiChatMessage>> listAll() {
        return Result.success(messageService.listAll());
    }

    @Operation(summary = "分页查询AI消息")
    @GetMapping("/page")
    public Result<PageResult<AiChatMessage>> page(@Valid @ModelAttribute PageQuery query) {
        Page<AiChatMessage> pageData = messageService.page(query.toPageable());
        return Result.success(PageResult.from(pageData));
    }

    @Operation(summary = "根据ID查询AI消息")
    @GetMapping("/{id}")
    public Result<AiChatMessage> getById(@PathVariable Long id) {
        return Result.success(messageService.getById(id));
    }

    @Operation(summary = "根据会话ID查询消息列表")
    @GetMapping("/session/{sessionId}")
    public Result<List<AiChatMessage>> getBySessionId(@PathVariable Long sessionId) {
        return Result.success(messageService.getBySessionId(sessionId));
    }

    @Operation(summary = "创建AI消息")
    @PostMapping
    public Result<AiChatMessage> create(@Valid @RequestBody AiChatMessageCreateDTO dto) {
        return Result.success(messageService.create(dto, SecurityUtils.getCurrentUserId()));
    }

    @Operation(summary = "更新AI消息")
    @PutMapping("/{id}")
    public Result<AiChatMessage> update(@PathVariable Long id, @Valid @RequestBody AiChatMessageUpdateDTO dto) {
        return Result.success(messageService.update(id, dto));
    }

    @Operation(summary = "删除AI消息")
    @DeleteMapping("/{id}")
    public Result<Void> delete(@PathVariable Long id) {
        messageService.delete(id);
        return Result.success();
    }
}
