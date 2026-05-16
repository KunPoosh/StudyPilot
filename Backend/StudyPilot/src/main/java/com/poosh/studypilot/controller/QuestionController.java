package com.poosh.studypilot.controller;

import com.poosh.studypilot.common.PageResult;
import com.poosh.studypilot.common.Result;
import com.poosh.studypilot.dto.PageQuery;
import com.poosh.studypilot.dto.question.QuestionCreateDTO;
import com.poosh.studypilot.dto.question.QuestionUpdateDTO;
import com.poosh.studypilot.entity.Question;
import com.poosh.studypilot.service.QuestionService;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;

import jakarta.validation.Valid;

import org.springframework.data.domain.Page;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/questions")
@Tag(name = "题库管理", description = "题库题目相关接口")
public class QuestionController {

    private final QuestionService questionService;

    public QuestionController(QuestionService questionService) {
        this.questionService = questionService;
    }

    @Operation(summary = "获取全部题目")
    @GetMapping
    public Result<List<Question>> listAll() {
        return Result.success(questionService.listAll());
    }

    @Operation(summary = "分页查询题目（支持筛选）")
    @GetMapping("/page")
    public Result<PageResult<Question>> page(
            @Valid @ModelAttribute PageQuery query,
            @RequestParam(required = false) @io.swagger.v3.oas.annotations.Parameter(description = "题目类型: single_choice, multiple_choice, fill_blank, short_answer") String type,
            @RequestParam(required = false) @io.swagger.v3.oas.annotations.Parameter(description = "难度: easy, medium, hard") String difficulty,
            @RequestParam(required = false) @io.swagger.v3.oas.annotations.Parameter(description = "所属课程") String courseName,
            @RequestParam(required = false) @io.swagger.v3.oas.annotations.Parameter(description = "状态: published, draft, archived") String status) {
        Page<Question> pageData = questionService.page(type, difficulty, courseName, status, query.toPageable());
        return Result.success(PageResult.from(pageData));
    }

    @Operation(summary = "根据ID查询题目")
    @GetMapping("/{id}")
    public Result<Question> getById(@PathVariable Long id) {
        return Result.success(questionService.getById(id));
    }

    @Operation(summary = "创建题目")
    @PostMapping
    public Result<Question> create(@Valid @RequestBody QuestionCreateDTO dto) {
        return Result.success(questionService.create(dto));
    }

    @Operation(summary = "更新题目")
    @PutMapping("/{id}")
    public Result<Question> update(@PathVariable Long id, @Valid @RequestBody QuestionUpdateDTO dto) {
        return Result.success(questionService.update(id, dto));
    }

    @Operation(summary = "删除题目")
    @DeleteMapping("/{id}")
    public Result<Void> delete(@PathVariable Long id) {
        questionService.delete(id);
        return Result.success();
    }
}
