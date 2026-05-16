package com.poosh.studypilot.controller;

import com.poosh.studypilot.common.PageResult;
import com.poosh.studypilot.common.Result;
import com.poosh.studypilot.dto.PageQuery;
import com.poosh.studypilot.dto.submission.AssignmentSubmissionCreateDTO;
import com.poosh.studypilot.dto.submission.AssignmentSubmissionUpdateDTO;
import com.poosh.studypilot.entity.AssignmentSubmission;
import com.poosh.studypilot.service.AssignmentSubmissionService;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;

import jakarta.validation.Valid;

import org.springframework.data.domain.Page;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/submissions")
@Tag(name = "作业提交管理", description = "作业提交记录相关接口")
public class AssignmentSubmissionController {

    private final AssignmentSubmissionService submissionService;

    public AssignmentSubmissionController(AssignmentSubmissionService submissionService) {
        this.submissionService = submissionService;
    }

    @Operation(summary = "根据作业ID查询全部提交记录")
    @GetMapping
    public Result<List<AssignmentSubmission>> listByAssignmentId(
            @RequestParam @io.swagger.v3.oas.annotations.Parameter(description = "作业ID") Long assignmentId) {
        return Result.success(submissionService.listByAssignmentId(assignmentId));
    }

    @Operation(summary = "根据作业ID分页查询提交记录")
    @GetMapping("/page")
    public Result<PageResult<AssignmentSubmission>> pageByAssignmentId(
            @RequestParam @io.swagger.v3.oas.annotations.Parameter(description = "作业ID") Long assignmentId,
            @Valid @ModelAttribute PageQuery query) {
        Page<AssignmentSubmission> pageData = submissionService.pageByAssignmentId(assignmentId, query.toPageable());
        return Result.success(PageResult.from(pageData));
    }

    @Operation(summary = "根据ID查询提交记录")
    @GetMapping("/{id}")
    public Result<AssignmentSubmission> getById(@PathVariable Long id) {
        return Result.success(submissionService.getById(id));
    }

    @Operation(summary = "根据作业ID和用户ID查询提交记录")
    @GetMapping("/by-user")
    public Result<AssignmentSubmission> getByAssignmentAndUser(
            @RequestParam @io.swagger.v3.oas.annotations.Parameter(description = "作业ID") Long assignmentId,
            @RequestParam @io.swagger.v3.oas.annotations.Parameter(description = "用户ID") Long userId) {
        return Result.success(submissionService.getByAssignmentAndUser(assignmentId, userId));
    }

    @Operation(summary = "创建提交记录")
    @PostMapping
    public Result<AssignmentSubmission> create(@Valid @RequestBody AssignmentSubmissionCreateDTO dto) {
        return Result.success(submissionService.create(dto));
    }

    @Operation(summary = "更新提交记录")
    @PutMapping("/{id}")
    public Result<AssignmentSubmission> update(@PathVariable Long id, @Valid @RequestBody AssignmentSubmissionUpdateDTO dto) {
        return Result.success(submissionService.update(id, dto));
    }

    @Operation(summary = "删除提交记录")
    @DeleteMapping("/{id}")
    public Result<Void> delete(@PathVariable Long id) {
        submissionService.delete(id);
        return Result.success();
    }
}
