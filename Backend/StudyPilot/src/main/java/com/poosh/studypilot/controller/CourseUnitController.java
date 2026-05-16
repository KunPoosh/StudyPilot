package com.poosh.studypilot.controller;

import com.poosh.studypilot.common.Result;
import com.poosh.studypilot.dto.unit.CourseUnitCreateDTO;
import com.poosh.studypilot.dto.unit.CourseUnitUpdateDTO;
import com.poosh.studypilot.entity.CourseUnit;
import com.poosh.studypilot.service.CourseUnitService;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;

import jakarta.validation.Valid;

import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/course-units")
@Tag(name = "课程单元管理", description = "课程单元相关接口")
public class CourseUnitController {

    private final CourseUnitService courseUnitService;

    public CourseUnitController(CourseUnitService courseUnitService) {
        this.courseUnitService = courseUnitService;
    }

    @Operation(summary = "根据课程ID查询单元列表")
    @GetMapping
    public Result<List<CourseUnit>> listByCourseId(
            @RequestParam @io.swagger.v3.oas.annotations.Parameter(description = "课程ID") Long courseId) {
        return Result.success(courseUnitService.listByCourseId(courseId));
    }

    @Operation(summary = "根据ID查询单元")
    @GetMapping("/{id}")
    public Result<CourseUnit> getById(@PathVariable Long id) {
        return Result.success(courseUnitService.getById(id));
    }

    @Operation(summary = "创建单元")
    @PostMapping
    public Result<CourseUnit> create(@Valid @RequestBody CourseUnitCreateDTO dto) {
        return Result.success(courseUnitService.create(dto));
    }

    @Operation(summary = "更新单元")
    @PutMapping("/{id}")
    public Result<CourseUnit> update(@PathVariable Long id, @Valid @RequestBody CourseUnitUpdateDTO dto) {
        return Result.success(courseUnitService.update(id, dto));
    }

    @Operation(summary = "删除单元")
    @DeleteMapping("/{id}")
    public Result<Void> delete(@PathVariable Long id) {
        courseUnitService.delete(id);
        return Result.success();
    }
}
