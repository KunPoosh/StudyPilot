package com.poosh.studypilot.dto.repo;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
@Schema(description = "新建文件夹参数")
public class FolderCreateDTO {

    @Schema(description = "父目录 ID，不传或为 null 表示在根目录下创建")
    private Long parentId;

    @NotBlank(message = "文件夹名不能为空")
    @Size(max = 255, message = "文件夹名最长 255 个字符")
    @Schema(description = "文件夹名")
    private String name;
}
