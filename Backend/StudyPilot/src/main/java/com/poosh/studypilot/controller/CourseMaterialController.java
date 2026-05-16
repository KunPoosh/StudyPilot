package com.poosh.studypilot.controller;

import com.poosh.studypilot.common.PageResult;
import com.poosh.studypilot.common.Result;
import com.poosh.studypilot.dto.PageQuery;
import com.poosh.studypilot.dto.material.CourseMaterialCreateDTO;
import com.poosh.studypilot.dto.material.CourseMaterialUpdateDTO;
import com.poosh.studypilot.entity.CourseMaterial;
import com.poosh.studypilot.service.CourseMaterialService;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;

import jakarta.validation.Valid;

import org.springframework.data.domain.Page;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/materials")
@Tag(name = "课程资料管理", description = "课程资料相关接口")
public class CourseMaterialController {

    private final CourseMaterialService materialService;

    public CourseMaterialController(CourseMaterialService materialService) {
        this.materialService = materialService;
    }

    @Operation(summary = "获取全部课程资料")
    @GetMapping
    public Result<List<CourseMaterial>> listAll() {
        return Result.success(materialService.listAll());
    }

    @Operation(summary = "分页查询课程资料")
    @GetMapping("/page")
    public Result<PageResult<CourseMaterial>> page(@Valid @ModelAttribute PageQuery query) {
        Page<CourseMaterial> pageData = materialService.page(query.toPageable());
        return Result.success(PageResult.from(pageData));
    }

    @Operation(summary = "根据ID查询课程资料")
    @GetMapping("/{id}")
    public Result<CourseMaterial> getById(@PathVariable Long id) {
        return Result.success(materialService.getById(id));
    }

    @Operation(summary = "创建课程资料")
    @PostMapping
    public Result<CourseMaterial> create(@Valid @RequestBody CourseMaterialCreateDTO dto) {
        return Result.success(materialService.create(dto));
    }

    @Operation(summary = "更新课程资料")
    @PutMapping("/{id}")
    public Result<CourseMaterial> update(@PathVariable Long id, @Valid @RequestBody CourseMaterialUpdateDTO dto) {
        return Result.success(materialService.update(id, dto));
    }

    @Operation(summary = "删除课程资料")
    @DeleteMapping("/{id}")
    public Result<Void> delete(@PathVariable Long id) {
        materialService.delete(id);
        return Result.success();
    }
}
