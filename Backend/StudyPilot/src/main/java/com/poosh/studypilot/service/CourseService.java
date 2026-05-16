package com.poosh.studypilot.service;

import com.poosh.studypilot.common.BusinessException;
import com.poosh.studypilot.dto.course.CourseCreateDTO;
import com.poosh.studypilot.dto.course.CourseUpdateDTO;
import com.poosh.studypilot.entity.Course;
import com.poosh.studypilot.repository.CourseRepository;
import jakarta.persistence.criteria.Predicate;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Service
public class CourseService {

    private final CourseRepository courseRepository;

    public CourseService(CourseRepository courseRepository) {
        this.courseRepository = courseRepository;
    }

    public List<Course> listAll() {
        return courseRepository.findAll();
    }

    public Page<Course> page(Pageable pageable) {
        return courseRepository.findAll(pageable);
    }

    public Page<Course> page(String status, Pageable pageable) {
        Specification<Course> spec = (root, query, cb) -> {
            List<Predicate> predicates = new ArrayList<>();
            if (status != null) predicates.add(cb.equal(root.get("status"), status));
            return cb.and(predicates.toArray(new Predicate[0]));
        };
        return courseRepository.findAll(spec, pageable);
    }

    public Course getById(Long id) {
        return courseRepository.findById(id)
                .orElseThrow(() -> new BusinessException(404, "课程不存在"));
    }

    public Course create(CourseCreateDTO dto) {
        Course course = new Course();
        course.setTitle(dto.getTitle());
        course.setDescription(dto.getDescription());
        course.setCoverUrl(dto.getCoverUrl());
        course.setStatus("draft");
        course.setCreatedBy(dto.getCreatedBy());
        return courseRepository.save(course);
    }

    public Course update(Long id, CourseUpdateDTO dto) {
        Course course = getById(id);
        if (dto.getTitle() != null) course.setTitle(dto.getTitle());
        if (dto.getDescription() != null) course.setDescription(dto.getDescription());
        if (dto.getCoverUrl() != null) course.setCoverUrl(dto.getCoverUrl());
        if (dto.getStatus() != null) course.setStatus(dto.getStatus());
        return courseRepository.save(course);
    }

    public void delete(Long id) {
        Course course = getById(id);
        course.setDeletedAt(LocalDateTime.now());
        courseRepository.save(course);
    }
}
