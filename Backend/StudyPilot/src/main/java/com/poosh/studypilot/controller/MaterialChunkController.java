package com.poosh.studypilot.controller;

import com.poosh.studypilot.common.PageResult;
import com.poosh.studypilot.common.Result;
import com.poosh.studypilot.dto.PageQuery;
import com.poosh.studypilot.dto.chunk.MaterialChunkCreateDTO;
import com.poosh.studypilot.dto.chunk.MaterialChunkUpdateDTO;
import com.poosh.studypilot.entity.MaterialChunk;
import com.poosh.studypilot.service.MaterialChunkService;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;

import jakarta.validation.Valid;

import org.springframework.data.domain.Page;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/chunks")
@Tag(name = "资料切片管理", description = "资料切片相关接口")
public class MaterialChunkController {

    private final MaterialChunkService chunkService;

    public MaterialChunkController(MaterialChunkService chunkService) {
        this.chunkService = chunkService;
    }

    @Operation(summary = "获取全部资料切片")
    @GetMapping
    public Result<List<MaterialChunk>> listAll() {
        return Result.success(chunkService.listAll());
    }

    @Operation(summary = "分页查询资料切片")
    @GetMapping("/page")
    public Result<PageResult<MaterialChunk>> page(@Valid @ModelAttribute PageQuery query) {
        Page<MaterialChunk> pageData = chunkService.page(query.toPageable());
        return Result.success(PageResult.from(pageData));
    }

    @Operation(summary = "根据ID查询资料切片")
    @GetMapping("/{id}")
    public Result<MaterialChunk> getById(@PathVariable Long id) {
        return Result.success(chunkService.getById(id));
    }

    @Operation(summary = "根据资料ID查询切片列表")
    @GetMapping("/material/{materialId}")
    public Result<List<MaterialChunk>> getByMaterialId(@PathVariable Long materialId) {
        return Result.success(chunkService.getByMaterialId(materialId));
    }

    @Operation(summary = "创建资料切片")
    @PostMapping
    public Result<MaterialChunk> create(@Valid @RequestBody MaterialChunkCreateDTO dto) {
        return Result.success(chunkService.create(dto));
    }

    @Operation(summary = "更新资料切片")
    @PutMapping("/{id}")
    public Result<MaterialChunk> update(@PathVariable Long id, @Valid @RequestBody MaterialChunkUpdateDTO dto) {
        return Result.success(chunkService.update(id, dto));
    }

    @Operation(summary = "删除资料切片")
    @DeleteMapping("/{id}")
    public Result<Void> delete(@PathVariable Long id) {
        chunkService.delete(id);
        return Result.success();
    }
}
