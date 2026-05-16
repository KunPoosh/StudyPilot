package com.poosh.studypilot.service.storage;

import com.poosh.studypilot.common.BusinessException;
import com.poosh.studypilot.config.OssProperties;
import com.poosh.studypilot.dto.repo.BreadcrumbItem;
import com.poosh.studypilot.entity.FileNode;
import com.poosh.studypilot.repository.FileNodeRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;
import software.amazon.awssdk.core.ResponseInputStream;
import software.amazon.awssdk.services.s3.model.GetObjectResponse;

import java.io.IOException;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;

@Service
public class FileNodeService {

    private static final String NODE_FOLDER = "folder";
    private static final String NODE_FILE = "file";

    private final FileNodeRepository nodeRepo;
    private final FileStorageService storage;
    private final OssProperties ossProps;

    public FileNodeService(FileNodeRepository nodeRepo,
                           FileStorageService storage,
                           OssProperties ossProps) {
        this.nodeRepo = nodeRepo;
        this.storage = storage;
        this.ossProps = ossProps;
    }

    // ── 查询 ──

    public List<FileNode> listChildren(Long parentId) {
        if (parentId == null) {
            return nodeRepo.findRootChildren();
        }
        FileNode parent = requireFolder(parentId);
        return nodeRepo.findChildren(parent.getId());
    }

    public List<BreadcrumbItem> breadcrumb(Long nodeId) {
        List<BreadcrumbItem> chain = new ArrayList<>();
        chain.add(new BreadcrumbItem(null, "资料库"));
        if (nodeId == null) return chain;

        List<FileNode> reverse = new ArrayList<>();
        FileNode cur = nodeRepo.findByIdAndDeletedAtIsNull(nodeId)
                .orElseThrow(() -> new BusinessException(404, "节点不存在"));
        reverse.add(cur);
        Long pid = cur.getParentId();
        int safety = 32;
        while (pid != null && safety-- > 0) {
            FileNode p = nodeRepo.findByIdAndDeletedAtIsNull(pid).orElse(null);
            if (p == null) break;
            reverse.add(p);
            pid = p.getParentId();
        }
        Collections.reverse(reverse);
        for (FileNode n : reverse) {
            chain.add(new BreadcrumbItem(n.getId(), n.getName()));
        }
        return chain;
    }

    // ── 文件夹 ──

    @Transactional
    public FileNode createFolder(Long parentId, String rawName, Long userId) {
        String name = sanitizeName(rawName);
        int depth = 0;
        if (parentId != null) {
            FileNode parent = requireFolder(parentId);
            depth = parent.getDepth() + 1;
        }
        if (depth > ossProps.getMaxFolderDepth()) {
            throw new BusinessException(400, "目录层级超过上限（" + ossProps.getMaxFolderDepth() + "）");
        }
        String finalName = resolveUniqueName(parentId, name);

        FileNode node = new FileNode();
        node.setParentId(parentId);
        node.setName(finalName);
        node.setNodeType(NODE_FOLDER);
        node.setDepth(depth);
        node.setCreatedBy(userId);
        return nodeRepo.save(node);
    }

    // ── 上传文件 ──

    @Transactional
    public FileNode uploadFile(Long parentId, MultipartFile file, Long userId) {
        if (file == null || file.isEmpty()) {
            throw new BusinessException(400, "文件不能为空");
        }
        if (file.getSize() > ossProps.getMaxFileSize()) {
            throw new BusinessException(400, "文件大小超过上限（"
                    + (ossProps.getMaxFileSize() / 1024 / 1024) + "MB）");
        }

        int depth = 0;
        if (parentId != null) {
            FileNode parent = requireFolder(parentId);
            depth = parent.getDepth() + 1;
        }
        if (depth > ossProps.getMaxFolderDepth()) {
            throw new BusinessException(400, "目录层级超过上限");
        }

        String original = file.getOriginalFilename();
        if (original == null || original.isBlank()) original = "未命名文件";
        String safeName = sanitizeName(stripPath(original));
        String finalName = resolveUniqueName(parentId, safeName);

        String key = storage.generateKey(safeName);

        try {
            storage.upload(key, file.getInputStream(), file.getSize(), file.getContentType());
        } catch (IOException e) {
            throw new BusinessException(500, "读取上传内容失败: " + e.getMessage());
        }

        FileNode node = new FileNode();
        node.setParentId(parentId);
        node.setName(finalName);
        node.setNodeType(NODE_FILE);
        node.setStorageBucket(storage.getBucket());
        node.setStorageKey(key);
        node.setContentType(file.getContentType());
        node.setSizeBytes(file.getSize());
        node.setDepth(depth);
        node.setCreatedBy(userId);
        try {
            return nodeRepo.save(node);
        } catch (RuntimeException e) {
            // 落库失败，回滚 OSS 对象避免孤儿
            storage.delete(key);
            throw e;
        }
    }

    // ── 下载 ──

    public DownloadHandle openDownload(Long fileId) {
        FileNode node = requireFile(fileId);
        ResponseInputStream<GetObjectResponse> input = storage.download(node.getStorageKey());
        return new DownloadHandle(node, input);
    }

    public record DownloadHandle(FileNode node, ResponseInputStream<GetObjectResponse> stream) {}

    // ── 删除（软删，文件夹级联） ──

    @Transactional
    public void delete(Long nodeId) {
        FileNode node = nodeRepo.findByIdAndDeletedAtIsNull(nodeId)
                .orElseThrow(() -> new BusinessException(404, "节点不存在"));
        LocalDateTime now = LocalDateTime.now();
        if (NODE_FILE.equals(node.getNodeType())) {
            node.setDeletedAt(now);
            nodeRepo.save(node);
            return;
        }
        // 文件夹：递归找到所有后代，统统软删
        List<FileNode> all = nodeRepo.findDescendantsIncludingSelf(nodeId);
        for (FileNode n : all) {
            n.setDeletedAt(now);
        }
        nodeRepo.saveAll(all);
    }

    // ── 内部工具 ──

    private FileNode requireFolder(Long id) {
        FileNode n = nodeRepo.findByIdAndDeletedAtIsNull(id)
                .orElseThrow(() -> new BusinessException(404, "目录不存在"));
        if (!NODE_FOLDER.equals(n.getNodeType())) {
            throw new BusinessException(400, "目标不是文件夹");
        }
        return n;
    }

    private FileNode requireFile(Long id) {
        FileNode n = nodeRepo.findByIdAndDeletedAtIsNull(id)
                .orElseThrow(() -> new BusinessException(404, "文件不存在"));
        if (!NODE_FILE.equals(n.getNodeType())) {
            throw new BusinessException(400, "目标不是文件");
        }
        return n;
    }

    private String sanitizeName(String name) {
        if (name == null) throw new BusinessException(400, "名字不能为空");
        String trimmed = name.strip();
        if (trimmed.isEmpty()) throw new BusinessException(400, "名字不能为空");
        if (".".equals(trimmed) || "..".equals(trimmed)) {
            throw new BusinessException(400, "非法名称");
        }
        if (trimmed.length() > 255) trimmed = trimmed.substring(0, 255);
        // 禁用文件系统级危险字符
        if (trimmed.matches(".*[\\\\/:*?\"<>|].*")) {
            throw new BusinessException(400, "名称包含非法字符");
        }
        return trimmed;
    }

    private String stripPath(String filename) {
        if (filename == null) return "";
        int slash = Math.max(filename.lastIndexOf('/'), filename.lastIndexOf('\\'));
        return slash >= 0 ? filename.substring(slash + 1) : filename;
    }

    /**
     * 在同一 parent 下检查是否同名，若冲突则自动追加 (1)、(2) … 直到不冲突。
     */
    private String resolveUniqueName(Long parentId, String desired) {
        if (!nodeRepo.existsActiveSibling(parentId, desired)) return desired;

        String base;
        String ext;
        int dot = desired.lastIndexOf('.');
        if (dot > 0 && dot < desired.length() - 1) {
            base = desired.substring(0, dot);
            ext = desired.substring(dot); // 含 '.'
        } else {
            base = desired;
            ext = "";
        }
        for (int i = 1; i < 1000; i++) {
            String candidate = base + " (" + i + ")" + ext;
            if (!nodeRepo.existsActiveSibling(parentId, candidate)) return candidate;
        }
        throw new BusinessException(409, "同名冲突过多，请改名后重试");
    }
}
