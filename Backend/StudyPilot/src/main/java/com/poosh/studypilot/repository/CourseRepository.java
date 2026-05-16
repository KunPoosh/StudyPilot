package com.poosh.studypilot.repository;

import com.poosh.studypilot.entity.Course;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;

import java.util.List;

public interface CourseRepository extends JpaRepository<Course, Long>, JpaSpecificationExecutor<Course> {

    List<Course> findByStatus(String status);

    List<Course> findByCreatedBy(Long createdBy);

    Page<Course> findByStatus(String status, Pageable pageable);
}
