package com.poosh.studypilot.repository;

import com.poosh.studypilot.entity.Assignment;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;

import java.util.List;

public interface AssignmentRepository extends JpaRepository<Assignment, Long>, JpaSpecificationExecutor<Assignment> {

    List<Assignment> findByCourseName(String courseName);

    List<Assignment> findByStatus(String status);

    List<Assignment> findByCreatedBy(Long createdBy);

    Page<Assignment> findByStatus(String status, Pageable pageable);
}
