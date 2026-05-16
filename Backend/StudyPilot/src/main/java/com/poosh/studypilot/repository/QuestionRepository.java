package com.poosh.studypilot.repository;

import com.poosh.studypilot.entity.Question;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;

import java.util.List;

public interface QuestionRepository extends JpaRepository<Question, Long>, JpaSpecificationExecutor<Question> {

    List<Question> findByType(String type);

    List<Question> findByDifficulty(String difficulty);

    List<Question> findByCourseName(String courseName);

    List<Question> findByStatus(String status);

    List<Question> findByCreatedBy(Long createdBy);

    Page<Question> findByType(String type, Pageable pageable);

    Page<Question> findByStatus(String status, Pageable pageable);
}
