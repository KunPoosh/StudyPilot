package com.poosh.studypilot.dto;

import io.swagger.v3.oas.annotations.media.Schema;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;

import lombok.Data;

import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;

@Data
@Schema(description = "分页查询参数")
public class PageQuery {

    @Schema(description = "页码（从0开始）", example = "0")
    @Min(value = 0, message = "page 不能小于 0")
    private Integer page = 0;

    @Schema(description = "每页数量", example = "10")
    @Min(value = 1)
    @Max(value = 100)
    private Integer size = 10;

    @Schema(description = "排序字段", example = "id")
    private String sortBy = "id";

    @Schema(description = "排序方向", example = "desc")
    private String sortDir = "desc";

    public Pageable toPageable() {
        Sort sort = "asc".equalsIgnoreCase(sortDir)
                ? Sort.by(sortBy).ascending()
                : Sort.by(sortBy).descending();

        return PageRequest.of(page, size, sort);
    }
}