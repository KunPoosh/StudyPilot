package com.poosh.studypilot.controller;

import com.poosh.studypilot.common.BusinessException;
import com.poosh.studypilot.common.Result;
import com.poosh.studypilot.dto.repo.BreadcrumbItem;
import com.poosh.studypilot.dto.repo.FileNodeView;
import com.poosh.studypilot.dto.repo.FolderCreateDTO;
import com.poosh.studypilot.entity.FileNode;
import com.poosh.studypilot.service.storage.FileNodeService;
import com.poosh.studypilot.util.SecurityUtils;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;

import jakarta.validation.Valid;

import org.springframework.core.io.InputStreamResource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import software.amazon.awssdk.core.ResponseInputStream;
import software.amazon.awssdk.services.s3.model.GetObjectResponse;

import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.util.List;

@RestController
@RequestMapping("/api/repo")
@Tag(name = "资料库", description = "通用资料库（基于对象存储的目录树）")
public class RepoController {

    private final FileNodeService nodeService;

    public RepoController(FileNodeService nodeService) {
        this.nodeService = nodeService;
    }

    // ── 浏览（所有登录用户） ──

    @Operation(summary = "列出某目录下的子项", description = "parentId 为空则列出根目录")
    @GetMapping("/nodes")
    public Result<List<FileNodeView>> listChildren(@RequestParam(required = false) Long parentId) {
        return Result.success(nodeService.listChildren(parentId).stream()
                .map(FileNodeView::from)
                .toList());
    }

    @Operation(summary = "获取节点的面包屑路径")
    @GetMapping("/nodes/{id}/breadcrumb")
    public Result<List<BreadcrumbItem>> breadcrumb(@PathVariable("id") Long id) {
        return Result.success(nodeService.breadcrumb(id));
    }

    // ── 写操作（仅 admin） ──

    @Operation(summary = "新建文件夹（管理员）")
    @PostMapping("/folders")
    public Result<FileNodeView> createFolder(@Valid @RequestBody FolderCreateDTO dto) {
        requireAdmin();
        FileNode node = nodeService.createFolder(dto.getParentId(), dto.getName(), currentUserId());
        return Result.success(FileNodeView.from(node));
    }

    @Operation(summary = "上传文件（管理员）", description = "multipart/form-data，最大 100MB")
    @PostMapping(value = "/files", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public Result<FileNodeView> uploadFile(
            @RequestParam(value = "parentId", required = false) Long parentId,
            @RequestParam("file") MultipartFile file) {
        requireAdmin();
        FileNode node = nodeService.uploadFile(parentId, file, currentUserId());
        return Result.success(FileNodeView.from(node));
    }

    @Operation(summary = "删除节点（管理员）", description = "文件夹会级联软删所有后代")
    @DeleteMapping("/nodes/{id}")
    public Result<Void> delete(@PathVariable("id") Long id) {
        requireAdmin();
        nodeService.delete(id);
        return Result.success();
    }

    // ── 下载（所有登录用户） ──

    @Operation(summary = "下载文件")
    @GetMapping("/files/{id}/download")
    public ResponseEntity<InputStreamResource> download(@PathVariable("id") Long id) {
        FileNodeService.DownloadHandle handle = nodeService.openDownload(id);
        FileNode node = handle.node();
        ResponseInputStream<GetObjectResponse> stream = handle.stream();

        String filename = node.getName();
        String encoded = URLEncoder.encode(filename, StandardCharsets.UTF_8).replace("+", "%20");
        String contentType = node.getContentType() != null
                ? node.getContentType()
                : MediaType.APPLICATION_OCTET_STREAM_VALUE;

        ResponseEntity.BodyBuilder builder = ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION,
                        "attachment; filename=\"" + asciiFallback(filename) + "\"; filename*=UTF-8''" + encoded)
                .header(HttpHeaders.CONTENT_TYPE, contentType);
        if (node.getSizeBytes() != null) {
            builder.header(HttpHeaders.CONTENT_LENGTH, String.valueOf(node.getSizeBytes()));
        }
        return builder.body(new InputStreamResource(stream));
    }

    // ── 私有工具 ──

    private Long currentUserId() {
        Long uid = SecurityUtils.getCurrentUserId();
        if (uid == null) throw new BusinessException(401, "未登录");
        return uid;
    }

    private void requireAdmin() {
        String role = SecurityUtils.getCurrentRole();
        if (role == null || !"admin".equalsIgnoreCase(role)) {
            throw new BusinessException(403, "需要管理员权限");
        }
    }

    /** 把非 ASCII 字符替成下划线，作为 Content-Disposition filename 的兜底（旧浏览器用）。 */
    private static String asciiFallback(String s) {
        StringBuilder sb = new StringBuilder(s.length());
        for (char c : s.toCharArray()) {
            sb.append(c < 128 && c != '"' && c != '\\' ? c : '_');
        }
        return sb.toString();
    }
}
