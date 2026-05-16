package com.poosh.studypilot.repository;

import com.poosh.studypilot.entity.MaterialChunk;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface MaterialChunkRepository extends JpaRepository<MaterialChunk, Long> {

    List<MaterialChunk> findByMaterialIdOrderByChunkIndex(Long materialId);

    void deleteByMaterialId(Long materialId);
}
