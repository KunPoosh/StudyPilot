package com.poosh.studypilot.controller;

import com.poosh.studypilot.common.Result;
import com.poosh.studypilot.dto.lesson.CourseLessonCreateDTO;
import com.poosh.studypilot.dto.lesson.CourseLessonUpdateDTO;
import com.poosh.studypilot.entity.CourseLesson;
import com.poosh.studypilot.service.CourseLessonService;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;

import jakarta.validation.Valid;

import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/course-lessons")
@Tag(name = "课时管理", description = "课时相关接口")
public class CourseLessonController {

    private final CourseLessonService courseLessonService;

    public CourseLessonController(CourseLessonService courseLessonService) {
        this.courseLessonService = courseLessonService;
    }

    @Operation(summary = "根据单元ID查询课时列表")
    @GetMapping
    public Result<List<CourseLesson>> listByUnitId(
            @RequestParam @io.swagger.v3.oas.annotations.Parameter(description = "单元ID") Long unitId) {
        return Result.success(courseLessonService.listByUnitId(unitId));
    }

    @Operation(summary = "根据ID查询课时")
    @GetMapping("/{id}")
    public Result<CourseLesson> getById(@PathVariable Long id) {
        return Result.success(courseLessonService.getById(id));
    }

    @Operation(summary = "创建课时")
    @PostMapping
    public Result<CourseLesson> create(@Valid @RequestBody CourseLessonCreateDTO dto) {
        return Result.success(courseLessonService.create(dto));
    }

    @Operation(summary = "更新课时")
    @PutMapping("/{id}")
    public Result<CourseLesson> update(@PathVariable Long id, @Valid @RequestBody CourseLessonUpdateDTO dto) {
        return Result.success(courseLessonService.update(id, dto));
    }

    @Operation(summary = "删除课时")
    @DeleteMapping("/{id}")
    public Result<Void> delete(@PathVariable Long id) {
        courseLessonService.delete(id);
        return Result.success();
    }
}
