package com.poosh.studypilot.controller;

import com.poosh.studypilot.common.PageResult;
import com.poosh.studypilot.common.Result;
import com.poosh.studypilot.dto.PageQuery;
import com.poosh.studypilot.dto.knowledgepoint.KnowledgePointCreateDTO;
import com.poosh.studypilot.dto.knowledgepoint.KnowledgePointUpdateDTO;
import com.poosh.studypilot.entity.KnowledgePoint;
import com.poosh.studypilot.service.KnowledgePointService;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;

import jakarta.validation.Valid;

import org.springframework.data.domain.Page;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/knowledge-points")
@Tag(name = "知识点管理", description = "知识点相关接口")
public class KnowledgePointController {

    private final KnowledgePointService knowledgePointService;

    public KnowledgePointController(KnowledgePointService knowledgePointService) {
        this.knowledgePointService = knowledgePointService;
    }

    @Operation(summary = "获取全部知识点")
    @GetMapping
    public Result<List<KnowledgePoint>> listAll() {
        return Result.success(knowledgePointService.listAll());
    }

    @Operation(summary = "分页查询知识点（支持筛选）")
    @GetMapping("/page")
    public Result<PageResult<KnowledgePoint>> page(
            @Valid @ModelAttribute PageQuery query,
            @RequestParam(required = false) @io.swagger.v3.oas.annotations.Parameter(description = "状态: published, draft, archived") String status,
            @RequestParam(required = false) @io.swagger.v3.oas.annotations.Parameter(description = "所属课程名") String courseName) {
        Page<KnowledgePoint> pageData = knowledgePointService.page(status, courseName, query.toPageable());
        return Result.success(PageResult.from(pageData));
    }

    @Operation(summary = "根据ID查询知识点")
    @GetMapping("/{id}")
    public Result<KnowledgePoint> getById(@PathVariable Long id) {
        return Result.success(knowledgePointService.getById(id));
    }

    @Operation(summary = "创建知识点")
    @PostMapping
    public Result<KnowledgePoint> create(@Valid @RequestBody KnowledgePointCreateDTO dto) {
        return Result.success(knowledgePointService.create(dto));
    }

    @Operation(summary = "更新知识点")
    @PutMapping("/{id}")
    public Result<KnowledgePoint> update(@PathVariable Long id, @Valid @RequestBody KnowledgePointUpdateDTO dto) {
        return Result.success(knowledgePointService.update(id, dto));
    }

    @Operation(summary = "删除知识点")
    @DeleteMapping("/{id}")
    public Result<Void> delete(@PathVariable Long id) {
        knowledgePointService.delete(id);
        return Result.success();
    }
}
