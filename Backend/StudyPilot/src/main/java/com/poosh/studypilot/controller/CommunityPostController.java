package com.poosh.studypilot.controller;

import com.poosh.studypilot.common.PageResult;
import com.poosh.studypilot.common.Result;
import com.poosh.studypilot.dto.PageQuery;
import com.poosh.studypilot.dto.post.CommunityPostCreateDTO;
import com.poosh.studypilot.dto.post.CommunityPostUpdateDTO;
import com.poosh.studypilot.entity.CommunityPost;
import com.poosh.studypilot.service.CommunityPostService;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;

import jakarta.validation.Valid;

import org.springframework.data.domain.Page;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/posts")
@Tag(name = "社区帖子管理", description = "社区帖子相关接口")
public class CommunityPostController {

    private final CommunityPostService postService;

    public CommunityPostController(CommunityPostService postService) {
        this.postService = postService;
    }

    @Operation(summary = "获取全部帖子")
    @GetMapping
    public Result<List<CommunityPost>> listAll() {
        return Result.success(postService.listAll());
    }

    @Operation(summary = "分页查询帖子")
    @GetMapping("/page")
    public Result<PageResult<CommunityPost>> page(@Valid @ModelAttribute PageQuery query) {
        Page<CommunityPost> pageData = postService.page(query.toPageable());
        return Result.success(PageResult.from(pageData));
    }

    @Operation(summary = "根据ID查询帖子")
    @GetMapping("/{id}")
    public Result<CommunityPost> getById(@PathVariable Long id) {
        return Result.success(postService.getById(id));
    }

    @Operation(summary = "创建帖子")
    @PostMapping
    public Result<CommunityPost> create(@Valid @RequestBody CommunityPostCreateDTO dto) {
        return Result.success(postService.create(dto));
    }

    @Operation(summary = "更新帖子")
    @PutMapping("/{id}")
    public Result<CommunityPost> update(@PathVariable Long id, @Valid @RequestBody CommunityPostUpdateDTO dto) {
        return Result.success(postService.update(id, dto));
    }

    @Operation(summary = "删除帖子")
    @DeleteMapping("/{id}")
    public Result<Void> delete(@PathVariable Long id) {
        postService.delete(id);
        return Result.success();
    }
}
