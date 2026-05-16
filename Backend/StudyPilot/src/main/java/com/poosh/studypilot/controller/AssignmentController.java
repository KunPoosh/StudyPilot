package com.poosh.studypilot.controller;

import com.poosh.studypilot.common.PageResult;
import com.poosh.studypilot.common.Result;
import com.poosh.studypilot.dto.PageQuery;
import com.poosh.studypilot.dto.assignment.AssignmentCreateDTO;
import com.poosh.studypilot.dto.assignment.AssignmentUpdateDTO;
import com.poosh.studypilot.entity.Assignment;
import com.poosh.studypilot.service.AssignmentService;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;

import jakarta.validation.Valid;

import org.springframework.data.domain.Page;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/assignments")
@Tag(name = "作业管理", description = "作业相关接口")
public class AssignmentController {

    private final AssignmentService assignmentService;

    public AssignmentController(AssignmentService assignmentService) {
        this.assignmentService = assignmentService;
    }

    @Operation(summary = "获取全部作业")
    @GetMapping
    public Result<List<Assignment>> listAll() {
        return Result.success(assignmentService.listAll());
    }

    @Operation(summary = "分页查询作业（支持筛选）")
    @GetMapping("/page")
    public Result<PageResult<Assignment>> page(
            @Valid @ModelAttribute PageQuery query,
            @RequestParam(required = false) @io.swagger.v3.oas.annotations.Parameter(description = "状态: draft, published, closed") String status,
            @RequestParam(required = false) @io.swagger.v3.oas.annotations.Parameter(description = "所属课程") String courseName,
            @RequestParam(required = false) @io.swagger.v3.oas.annotations.Parameter(description = "关联课程ID") Long courseId) {
        Page<Assignment> pageData = assignmentService.page(status, courseName, courseId, query.toPageable());
        return Result.success(PageResult.from(pageData));
    }

    @Operation(summary = "根据ID查询作业")
    @GetMapping("/{id}")
    public Result<Assignment> getById(@PathVariable Long id) {
        return Result.success(assignmentService.getById(id));
    }

    @Operation(summary = "创建作业")
    @PostMapping
    public Result<Assignment> create(@Valid @RequestBody AssignmentCreateDTO dto) {
        return Result.success(assignmentService.create(dto));
    }

    @Operation(summary = "更新作业")
    @PutMapping("/{id}")
    public Result<Assignment> update(@PathVariable Long id, @Valid @RequestBody AssignmentUpdateDTO dto) {
        return Result.success(assignmentService.update(id, dto));
    }

    @Operation(summary = "删除作业")
    @DeleteMapping("/{id}")
    public Result<Void> delete(@PathVariable Long id) {
        assignmentService.delete(id);
        return Result.success();
    }
}
