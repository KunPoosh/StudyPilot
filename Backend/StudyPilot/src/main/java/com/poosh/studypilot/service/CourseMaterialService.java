package com.poosh.studypilot.service;

import com.poosh.studypilot.common.BusinessException;
import com.poosh.studypilot.dto.material.CourseMaterialCreateDTO;
import com.poosh.studypilot.dto.material.CourseMaterialUpdateDTO;
import com.poosh.studypilot.entity.CourseMaterial;
import com.poosh.studypilot.repository.CourseMaterialRepository;
import com.poosh.studypilot.service.rag.RagService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class CourseMaterialService {

    private static final Logger log = LoggerFactory.getLogger(CourseMaterialService.class);

    private final CourseMaterialRepository materialRepository;
    private final RagService ragService;

    public CourseMaterialService(CourseMaterialRepository materialRepository, RagService ragService) {
        this.materialRepository = materialRepository;
        this.ragService = ragService;
    }

    public List<CourseMaterial> listAll() {
        return materialRepository.findAll();
    }

    public Page<CourseMaterial> page(Pageable pageable) {
        return materialRepository.findAll(pageable);
    }

    public CourseMaterial getById(Long id) {
        return materialRepository.findById(id)
                .orElseThrow(() -> new BusinessException(404, "课程资料不存在"));
    }

    public CourseMaterial create(CourseMaterialCreateDTO dto) {
        CourseMaterial material = new CourseMaterial();
        material.setTitle(dto.getTitle());
        material.setSummary(dto.getSummary());
        material.setCourseName(dto.getCourseName());
        material.setCategory(dto.getCategory());
        material.setSourceType(dto.getSourceType() != null ? dto.getSourceType() : "manual");
        material.setSourceUrl(dto.getSourceUrl());
        material.setContent(dto.getContent());
        if (dto.getTags() != null) material.setTags(dto.getTags());
        material.setStatus("published");
        material.setPublishedAt(LocalDateTime.now());
        material.setCreatedBy(dto.getCreatedBy());
        CourseMaterial saved = materialRepository.save(material);
        syncRagIndex(saved, null, null);
        return saved;
    }

    public CourseMaterial update(Long id, CourseMaterialUpdateDTO dto) {
        CourseMaterial material = getById(id);
        String oldStatus = material.getStatus();
        String oldContent = material.getContent();
        if (dto.getTitle() != null) material.setTitle(dto.getTitle());
        if (dto.getSummary() != null) material.setSummary(dto.getSummary());
        if (dto.getCourseName() != null) material.setCourseName(dto.getCourseName());
        if (dto.getCategory() != null) material.setCategory(dto.getCategory());
        if (dto.getSourceType() != null) material.setSourceType(dto.getSourceType());
        if (dto.getSourceUrl() != null) material.setSourceUrl(dto.getSourceUrl());
        if (dto.getContent() != null) material.setContent(dto.getContent());
        if (dto.getTags() != null) material.setTags(dto.getTags());
        if (dto.getStatus() != null) {
            material.setStatus(dto.getStatus());
            if ("published".equals(dto.getStatus()) && material.getPublishedAt() == null) {
                material.setPublishedAt(LocalDateTime.now());
            }
        }
        CourseMaterial saved = materialRepository.save(material);
        syncRagIndex(saved, oldStatus, oldContent);
        return saved;
    }

    public void delete(Long id) {
        CourseMaterial material = getById(id);
        material.setDeletedAt(LocalDateTime.now());
        materialRepository.save(material);
        safeDeleteChunks(id);
    }

    /**
     * 根据保存前后的状态/内容决定 RAG 索引动作：
     *   - 当前已发布且（之前未发布 或 内容变化）→ 重新切片+embedding
     *   - 当前非发布且之前已发布 → 清掉旧切片
     * 单独 try-catch 避免 embedding 接口异常影响主流程。
     */
    private void syncRagIndex(CourseMaterial saved, String oldStatus, String oldContent) {
        boolean nowPublished = "published".equals(saved.getStatus());
        boolean wasPublished = "published".equals(oldStatus);
        boolean contentChanged = saved.getContent() != null && !saved.getContent().equals(oldContent);

        try {
            if (nowPublished && (!wasPublished || contentChanged)) {
                int n = ragService.chunkAndEmbed(saved);
                log.info("RAG ingest: materialId={}, chunks={}", saved.getId(), n);
            } else if (!nowPublished && wasPublished) {
                int n = ragService.deleteChunksOf(saved.getId());
                log.info("RAG drop: materialId={}, removed={}", saved.getId(), n);
            }
        } catch (Exception e) {
            log.error("RAG sync failed: materialId={}, msg={}", saved.getId(), e.getMessage(), e);
        }
    }

    private void safeDeleteChunks(Long id) {
        try {
            ragService.deleteChunksOf(id);
        } catch (Exception e) {
            log.error("RAG cleanup on delete failed: materialId={}, msg={}", id, e.getMessage(), e);
        }
    }
}
