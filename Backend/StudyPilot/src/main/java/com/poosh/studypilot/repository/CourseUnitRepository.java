package com.poosh.studypilot.repository;

import com.poosh.studypilot.entity.CourseUnit;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface CourseUnitRepository extends JpaRepository<CourseUnit, Long> {

    List<CourseUnit> findByCourseIdOrderBySortOrderAsc(Long courseId);
}
