package com.poosh.studypilot.repository;

import com.poosh.studypilot.entity.KnowledgePoint;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;

import java.util.List;

public interface KnowledgePointRepository extends JpaRepository<KnowledgePoint, Long>, JpaSpecificationExecutor<KnowledgePoint> {

    List<KnowledgePoint> findByStatus(String status);

    List<KnowledgePoint> findByCourseName(String courseName);

    List<KnowledgePoint> findByCreatedBy(Long createdBy);

    Page<KnowledgePoint> findByStatus(String status, Pageable pageable);
}
