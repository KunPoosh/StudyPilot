package com.poosh.studypilot.service;

import com.poosh.studypilot.common.BusinessException;
import com.poosh.studypilot.dto.question.QuestionCreateDTO;
import com.poosh.studypilot.dto.question.QuestionUpdateDTO;
import com.poosh.studypilot.entity.Question;
import com.poosh.studypilot.repository.QuestionRepository;
import jakarta.persistence.criteria.Predicate;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Service
public class QuestionService {

    private final QuestionRepository questionRepository;

    public QuestionService(QuestionRepository questionRepository) {
        this.questionRepository = questionRepository;
    }

    public List<Question> listAll() {
        return questionRepository.findAll();
    }

    public Page<Question> page(Pageable pageable) {
        return questionRepository.findAll(pageable);
    }

    public Page<Question> page(String type, String difficulty, String courseName, String status, Pageable pageable) {
        Specification<Question> spec = (root, query, cb) -> {
            List<Predicate> predicates = new ArrayList<>();
            if (type != null) predicates.add(cb.equal(root.get("type"), type));
            if (difficulty != null) predicates.add(cb.equal(root.get("difficulty"), difficulty));
            if (courseName != null) predicates.add(cb.equal(root.get("courseName"), courseName));
            if (status != null) predicates.add(cb.equal(root.get("status"), status));
            return cb.and(predicates.toArray(new Predicate[0]));
        };
        return questionRepository.findAll(spec, pageable);
    }

    public Question getById(Long id) {
        return questionRepository.findById(id)
                .orElseThrow(() -> new BusinessException(404, "题目不存在"));
    }

    public Question create(QuestionCreateDTO dto) {
        Question question = new Question();
        question.setType(dto.getType());
        question.setDifficulty(dto.getDifficulty());
        question.setStem(dto.getStem());
        question.setOptions(dto.getOptions());
        question.setAnswer(dto.getAnswer());
        question.setExplanation(dto.getExplanation());
        question.setCourseName(dto.getCourseName());
        question.setCategory(dto.getCategory());
        question.setTags(dto.getTags());
        question.setStatus("published");
        question.setCreatedBy(dto.getCreatedBy());
        return questionRepository.save(question);
    }

    public Question update(Long id, QuestionUpdateDTO dto) {
        Question question = getById(id);
        if (dto.getType() != null) question.setType(dto.getType());
        if (dto.getDifficulty() != null) question.setDifficulty(dto.getDifficulty());
        if (dto.getStem() != null) question.setStem(dto.getStem());
        if (dto.getOptions() != null) question.setOptions(dto.getOptions());
        if (dto.getAnswer() != null) question.setAnswer(dto.getAnswer());
        if (dto.getExplanation() != null) question.setExplanation(dto.getExplanation());
        if (dto.getCourseName() != null) question.setCourseName(dto.getCourseName());
        if (dto.getCategory() != null) question.setCategory(dto.getCategory());
        if (dto.getTags() != null) question.setTags(dto.getTags());
        if (dto.getStatus() != null) question.setStatus(dto.getStatus());
        return questionRepository.save(question);
    }

    public void delete(Long id) {
        Question question = getById(id);
        question.setDeletedAt(LocalDateTime.now());
        questionRepository.save(question);
    }
}
