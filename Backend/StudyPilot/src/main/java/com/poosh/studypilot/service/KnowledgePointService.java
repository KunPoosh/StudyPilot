package com.poosh.studypilot.service;

import com.poosh.studypilot.common.BusinessException;
import com.poosh.studypilot.dto.knowledgepoint.KnowledgePointCreateDTO;
import com.poosh.studypilot.dto.knowledgepoint.KnowledgePointUpdateDTO;
import com.poosh.studypilot.entity.KnowledgePoint;
import com.poosh.studypilot.repository.KnowledgePointRepository;
import jakarta.persistence.criteria.Predicate;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Service
public class KnowledgePointService {

    private final KnowledgePointRepository knowledgePointRepository;

    public KnowledgePointService(KnowledgePointRepository knowledgePointRepository) {
        this.knowledgePointRepository = knowledgePointRepository;
    }

    public List<KnowledgePoint> listAll() {
        return knowledgePointRepository.findAll();
    }

    public Page<KnowledgePoint> page(Pageable pageable) {
        return knowledgePointRepository.findAll(pageable);
    }

    public Page<KnowledgePoint> page(String status, String courseName, Pageable pageable) {
        Specification<KnowledgePoint> spec = (root, query, cb) -> {
            List<Predicate> predicates = new ArrayList<>();
            if (status != null) predicates.add(cb.equal(root.get("status"), status));
            if (courseName != null) predicates.add(cb.equal(root.get("courseName"), courseName));
            return cb.and(predicates.toArray(new Predicate[0]));
        };
        return knowledgePointRepository.findAll(spec, pageable);
    }

    public KnowledgePoint getById(Long id) {
        return knowledgePointRepository.findById(id)
                .orElseThrow(() -> new BusinessException(404, "知识点不存在"));
    }

    public KnowledgePoint create(KnowledgePointCreateDTO dto) {
        KnowledgePoint knowledgePoint = new KnowledgePoint();
        knowledgePoint.setName(dto.getName());
        knowledgePoint.setContent(dto.getContent());
        knowledgePoint.setCourseName(dto.getCourseName());
        knowledgePoint.setCategory(dto.getCategory());
        knowledgePoint.setTags(dto.getTags());
        knowledgePoint.setStatus("published");
        knowledgePoint.setCreatedBy(dto.getCreatedBy());
        return knowledgePointRepository.save(knowledgePoint);
    }

    public KnowledgePoint update(Long id, KnowledgePointUpdateDTO dto) {
        KnowledgePoint knowledgePoint = getById(id);
        if (dto.getName() != null) knowledgePoint.setName(dto.getName());
        if (dto.getContent() != null) knowledgePoint.setContent(dto.getContent());
        if (dto.getCourseName() != null) knowledgePoint.setCourseName(dto.getCourseName());
        if (dto.getCategory() != null) knowledgePoint.setCategory(dto.getCategory());
        if (dto.getTags() != null) knowledgePoint.setTags(dto.getTags());
        if (dto.getStatus() != null) knowledgePoint.setStatus(dto.getStatus());
        return knowledgePointRepository.save(knowledgePoint);
    }

    public void delete(Long id) {
        KnowledgePoint knowledgePoint = getById(id);
        knowledgePoint.setDeletedAt(LocalDateTime.now());
        knowledgePointRepository.save(knowledgePoint);
    }
}
