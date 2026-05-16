package com.poosh.studypilot.dto.repo;

import com.poosh.studypilot.entity.FileNode;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Schema(description = "资料库节点视图")
public class FileNodeView {

    @Schema(description = "节点 ID")
    private Long id;

    @Schema(description = "父节点 ID（NULL 表示根）")
    private Long parentId;

    @Schema(description = "显示名")
    private String name;

    @Schema(description = "节点类型: folder / file")
    private String nodeType;

    @Schema(description = "MIME 类型（仅文件）")
    private String contentType;

    @Schema(description = "文件大小，字节（仅文件）")
    private Long sizeBytes;

    @Schema(description = "深度（根=0）")
    private Integer depth;

    @Schema(description = "创建者 ID")
    private Long createdBy;

    @Schema(description = "创建时间")
    private LocalDateTime createdAt;

    @Schema(description = "更新时间")
    private LocalDateTime updatedAt;

    public static FileNodeView from(FileNode n) {
        return new FileNodeView(
                n.getId(),
                n.getParentId(),
                n.getName(),
                n.getNodeType(),
                n.getContentType(),
                n.getSizeBytes(),
                n.getDepth(),
                n.getCreatedBy(),
                n.getCreatedAt(),
                n.getUpdatedAt()
        );
    }
}
