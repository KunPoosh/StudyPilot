package com.poosh.studypilot.controller;

import com.poosh.studypilot.common.PageResult;
import com.poosh.studypilot.common.Result;
import com.poosh.studypilot.dto.PageQuery;
import com.poosh.studypilot.dto.comment.CommunityCommentCreateDTO;
import com.poosh.studypilot.dto.comment.CommunityCommentUpdateDTO;
import com.poosh.studypilot.entity.CommunityComment;
import com.poosh.studypilot.service.CommunityCommentService;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;

import jakarta.validation.Valid;

import org.springframework.data.domain.Page;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/comments")
@Tag(name = "社区评论管理", description = "社区评论相关接口")
public class CommunityCommentController {

    private final CommunityCommentService commentService;

    public CommunityCommentController(CommunityCommentService commentService) {
        this.commentService = commentService;
    }

    @Operation(summary = "获取全部评论")
    @GetMapping
    public Result<List<CommunityComment>> listAll() {
        return Result.success(commentService.listAll());
    }

    @Operation(summary = "分页查询评论")
    @GetMapping("/page")
    public Result<PageResult<CommunityComment>> page(@Valid @ModelAttribute PageQuery query) {
        Page<CommunityComment> pageData = commentService.page(query.toPageable());
        return Result.success(PageResult.from(pageData));
    }

    @Operation(summary = "根据ID查询评论")
    @GetMapping("/{id}")
    public Result<CommunityComment> getById(@PathVariable Long id) {
        return Result.success(commentService.getById(id));
    }

    @Operation(summary = "根据帖子ID查询评论列表")
    @GetMapping("/post/{postId}")
    public Result<List<CommunityComment>> getByPostId(@PathVariable Long postId) {
        return Result.success(commentService.getByPostId(postId));
    }

    @Operation(summary = "创建评论")
    @PostMapping
    public Result<CommunityComment> create(@Valid @RequestBody CommunityCommentCreateDTO dto) {
        return Result.success(commentService.create(dto));
    }

    @Operation(summary = "更新评论")
    @PutMapping("/{id}")
    public Result<CommunityComment> update(@PathVariable Long id, @Valid @RequestBody CommunityCommentUpdateDTO dto) {
        return Result.success(commentService.update(id, dto));
    }

    @Operation(summary = "删除评论")
    @DeleteMapping("/{id}")
    public Result<Void> delete(@PathVariable Long id) {
        commentService.delete(id);
        return Result.success();
    }
}
