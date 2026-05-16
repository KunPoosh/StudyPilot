package com.poosh.studypilot.dto.repo;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Schema(description = "面包屑节点")
public class BreadcrumbItem {

    @Schema(description = "节点 ID（根目录为 null）")
    private Long id;

    @Schema(description = "节点名（根为 '资料库'）")
    private String name;
}
