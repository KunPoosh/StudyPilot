package com.poosh.studypilot.service;

import com.poosh.studypilot.common.BusinessException;
import com.poosh.studypilot.dto.chunk.MaterialChunkCreateDTO;
import com.poosh.studypilot.dto.chunk.MaterialChunkUpdateDTO;
import com.poosh.studypilot.entity.MaterialChunk;
import com.poosh.studypilot.repository.MaterialChunkRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class MaterialChunkService {

    private final MaterialChunkRepository chunkRepository;

    public MaterialChunkService(MaterialChunkRepository chunkRepository) {
        this.chunkRepository = chunkRepository;
    }

    public List<MaterialChunk> listAll() {
        return chunkRepository.findAll();
    }

    public Page<MaterialChunk> page(Pageable pageable) {
        return chunkRepository.findAll(pageable);
    }

    public MaterialChunk getById(Long id) {
        return chunkRepository.findById(id)
                .orElseThrow(() -> new BusinessException(404, "资料切片不存在"));
    }

    public List<MaterialChunk> getByMaterialId(Long materialId) {
        return chunkRepository.findByMaterialIdOrderByChunkIndex(materialId);
    }

    public MaterialChunk create(MaterialChunkCreateDTO dto) {
        MaterialChunk chunk = new MaterialChunk();
        chunk.setMaterialId(dto.getMaterialId());
        chunk.setChunkIndex(dto.getChunkIndex());
        chunk.setContent(dto.getContent());
        chunk.setTokenCount(dto.getTokenCount());
        chunk.setKeywords(dto.getKeywords());
        chunk.setEmbeddingModel(dto.getEmbeddingModel());
        chunk.setEmbeddingVectorId(dto.getEmbeddingVectorId());
        return chunkRepository.save(chunk);
    }

    public MaterialChunk update(Long id, MaterialChunkUpdateDTO dto) {
        MaterialChunk chunk = getById(id);
        if (dto.getContent() != null) chunk.setContent(dto.getContent());
        if (dto.getTokenCount() != null) chunk.setTokenCount(dto.getTokenCount());
        if (dto.getKeywords() != null) chunk.setKeywords(dto.getKeywords());
        if (dto.getEmbeddingModel() != null) chunk.setEmbeddingModel(dto.getEmbeddingModel());
        if (dto.getEmbeddingVectorId() != null) chunk.setEmbeddingVectorId(dto.getEmbeddingVectorId());
        return chunkRepository.save(chunk);
    }

    @Transactional
    public void delete(Long id) {
        if (!chunkRepository.existsById(id)) {
            throw new BusinessException(404, "资料切片不存在");
        }
        chunkRepository.deleteById(id);
    }
}
