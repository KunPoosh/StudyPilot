package com.poosh.studypilot.controller;

import com.poosh.studypilot.common.PageResult;
import com.poosh.studypilot.common.Result;
import com.poosh.studypilot.dto.PageQuery;
import com.poosh.studypilot.dto.course.CourseCreateDTO;
import com.poosh.studypilot.dto.course.CourseUpdateDTO;
import com.poosh.studypilot.entity.Course;
import com.poosh.studypilot.service.CourseService;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;

import jakarta.validation.Valid;

import org.springframework.data.domain.Page;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/courses")
@Tag(name = "课程管理", description = "课程相关接口")
public class CourseController {

    private final CourseService courseService;

    public CourseController(CourseService courseService) {
        this.courseService = courseService;
    }

    @Operation(summary = "获取全部课程")
    @GetMapping
    public Result<List<Course>> listAll() {
        return Result.success(courseService.listAll());
    }

    @Operation(summary = "分页查询课程（支持筛选）")
    @GetMapping("/page")
    public Result<PageResult<Course>> page(
            @Valid @ModelAttribute PageQuery query,
            @RequestParam(required = false) @io.swagger.v3.oas.annotations.Parameter(description = "状态: draft, published, archived") String status) {
        Page<Course> pageData = courseService.page(status, query.toPageable());
        return Result.success(PageResult.from(pageData));
    }

    @Operation(summary = "根据ID查询课程")
    @GetMapping("/{id}")
    public Result<Course> getById(@PathVariable Long id) {
        return Result.success(courseService.getById(id));
    }

    @Operation(summary = "创建课程")
    @PostMapping
    public Result<Course> create(@Valid @RequestBody CourseCreateDTO dto) {
        return Result.success(courseService.create(dto));
    }

    @Operation(summary = "更新课程")
    @PutMapping("/{id}")
    public Result<Course> update(@PathVariable Long id, @Valid @RequestBody CourseUpdateDTO dto) {
        return Result.success(courseService.update(id, dto));
    }

    @Operation(summary = "删除课程")
    @DeleteMapping("/{id}")
    public Result<Void> delete(@PathVariable Long id) {
        courseService.delete(id);
        return Result.success();
    }
}
