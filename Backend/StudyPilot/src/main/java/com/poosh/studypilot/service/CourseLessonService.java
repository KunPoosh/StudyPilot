package com.poosh.studypilot.service;

import com.poosh.studypilot.common.BusinessException;
import com.poosh.studypilot.dto.lesson.CourseLessonCreateDTO;
import com.poosh.studypilot.dto.lesson.CourseLessonUpdateDTO;
import com.poosh.studypilot.entity.CourseLesson;
import com.poosh.studypilot.repository.CourseLessonRepository;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;

@Service
public class CourseLessonService {

    private final CourseLessonRepository courseLessonRepository;

    public CourseLessonService(CourseLessonRepository courseLessonRepository) {
        this.courseLessonRepository = courseLessonRepository;
    }

    public List<CourseLesson> listByUnitId(Long unitId) {
        return courseLessonRepository.findByUnitIdOrderBySortOrderAsc(unitId);
    }

    public CourseLesson getById(Long id) {
        return courseLessonRepository.findById(id)
                .orElseThrow(() -> new BusinessException(404, "课时不存在"));
    }

    public CourseLesson create(CourseLessonCreateDTO dto) {
        CourseLesson lesson = new CourseLesson();
        lesson.setUnitId(dto.getUnitId());
        lesson.setTitle(dto.getTitle());
        lesson.setContent(dto.getContent());
        lesson.setQuestionIds(dto.getQuestionIds() != null ? dto.getQuestionIds() : new ArrayList<>());
        lesson.setKnowledgePointIds(dto.getKnowledgePointIds() != null ? dto.getKnowledgePointIds() : new ArrayList<>());
        lesson.setSortOrder(dto.getSortOrder() != null ? dto.getSortOrder() : 0);
        return courseLessonRepository.save(lesson);
    }

    public CourseLesson update(Long id, CourseLessonUpdateDTO dto) {
        CourseLesson lesson = getById(id);
        if (dto.getTitle() != null) lesson.setTitle(dto.getTitle());
        if (dto.getContent() != null) lesson.setContent(dto.getContent());
        if (dto.getQuestionIds() != null) lesson.setQuestionIds(dto.getQuestionIds());
        if (dto.getKnowledgePointIds() != null) lesson.setKnowledgePointIds(dto.getKnowledgePointIds());
        if (dto.getSortOrder() != null) lesson.setSortOrder(dto.getSortOrder());
        return courseLessonRepository.save(lesson);
    }

    public void delete(Long id) {
        if (!courseLessonRepository.existsById(id)) {
            throw new BusinessException(404, "课时不存在");
        }
        courseLessonRepository.deleteById(id);
    }
}
