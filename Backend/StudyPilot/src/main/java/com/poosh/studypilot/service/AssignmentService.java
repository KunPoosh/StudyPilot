package com.poosh.studypilot.service;

import com.poosh.studypilot.common.BusinessException;
import com.poosh.studypilot.dto.assignment.AssignmentCreateDTO;
import com.poosh.studypilot.dto.assignment.AssignmentUpdateDTO;
import com.poosh.studypilot.entity.Assignment;
import com.poosh.studypilot.repository.AssignmentRepository;
import jakarta.persistence.criteria.Predicate;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Service
public class AssignmentService {

    private final AssignmentRepository assignmentRepository;

    public AssignmentService(AssignmentRepository assignmentRepository) {
        this.assignmentRepository = assignmentRepository;
    }

    public List<Assignment> listAll() {
        return assignmentRepository.findAll();
    }

    public Page<Assignment> page(Pageable pageable) {
        return assignmentRepository.findAll(pageable);
    }

    public Page<Assignment> page(String status, String courseName, Long courseId, Pageable pageable) {
        Specification<Assignment> spec = (root, query, cb) -> {
            List<Predicate> predicates = new ArrayList<>();
            if (status != null) predicates.add(cb.equal(root.get("status"), status));
            if (courseName != null) predicates.add(cb.equal(root.get("courseName"), courseName));
            if (courseId != null) predicates.add(cb.equal(root.get("courseId"), courseId));
            return cb.and(predicates.toArray(new Predicate[0]));
        };
        return assignmentRepository.findAll(spec, pageable);
    }

    public Assignment getById(Long id) {
        return assignmentRepository.findById(id)
                .orElseThrow(() -> new BusinessException(404, "作业不存在"));
    }

    public Assignment create(AssignmentCreateDTO dto) {
        Assignment assignment = new Assignment();
        assignment.setTitle(dto.getTitle());
        assignment.setDescription(dto.getDescription());
        assignment.setCourseId(dto.getCourseId());
        assignment.setCourseName(dto.getCourseName());
        assignment.setQuestionIds(dto.getQuestionIds());
        assignment.setStartTime(dto.getStartTime());
        assignment.setDeadline(dto.getDeadline());
        assignment.setTotalScore(dto.getTotalScore());
        assignment.setStatus("draft");
        assignment.setCreatedBy(dto.getCreatedBy());
        return assignmentRepository.save(assignment);
    }

    public Assignment update(Long id, AssignmentUpdateDTO dto) {
        Assignment assignment = getById(id);
        if (dto.getTitle() != null) assignment.setTitle(dto.getTitle());
        if (dto.getDescription() != null) assignment.setDescription(dto.getDescription());
        if (dto.getCourseId() != null) assignment.setCourseId(dto.getCourseId());
        if (dto.getCourseName() != null) assignment.setCourseName(dto.getCourseName());
        if (dto.getQuestionIds() != null) assignment.setQuestionIds(dto.getQuestionIds());
        if (dto.getStartTime() != null) assignment.setStartTime(dto.getStartTime());
        if (dto.getDeadline() != null) assignment.setDeadline(dto.getDeadline());
        if (dto.getTotalScore() != null) assignment.setTotalScore(dto.getTotalScore());
        if (dto.getStatus() != null) assignment.setStatus(dto.getStatus());
        return assignmentRepository.save(assignment);
    }

    public void delete(Long id) {
        Assignment assignment = getById(id);
        assignment.setDeletedAt(LocalDateTime.now());
        assignmentRepository.save(assignment);
    }
}
