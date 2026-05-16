package com.poosh.studypilot.repository;

import com.poosh.studypilot.entity.CourseMaterial;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface CourseMaterialRepository extends JpaRepository<CourseMaterial, Long> {

    List<CourseMaterial> findByCourseName(String courseName);

    List<CourseMaterial> findByCategory(String category);

    List<CourseMaterial> findByStatus(String status);

    List<CourseMaterial> findByCreatedBy(Long createdBy);

    Page<CourseMaterial> findByStatus(String status, Pageable pageable);
}
