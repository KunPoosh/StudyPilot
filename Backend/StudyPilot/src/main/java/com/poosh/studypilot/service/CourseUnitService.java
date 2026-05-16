package com.poosh.studypilot.service;

import com.poosh.studypilot.common.BusinessException;
import com.poosh.studypilot.dto.unit.CourseUnitCreateDTO;
import com.poosh.studypilot.dto.unit.CourseUnitUpdateDTO;
import com.poosh.studypilot.entity.CourseUnit;
import com.poosh.studypilot.repository.CourseUnitRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class CourseUnitService {

    private final CourseUnitRepository courseUnitRepository;

    public CourseUnitService(CourseUnitRepository courseUnitRepository) {
        this.courseUnitRepository = courseUnitRepository;
    }

    public List<CourseUnit> listByCourseId(Long courseId) {
        return courseUnitRepository.findByCourseIdOrderBySortOrderAsc(courseId);
    }

    public CourseUnit getById(Long id) {
        return courseUnitRepository.findById(id)
                .orElseThrow(() -> new BusinessException(404, "单元不存在"));
    }

    public CourseUnit create(CourseUnitCreateDTO dto) {
        CourseUnit unit = new CourseUnit();
        unit.setCourseId(dto.getCourseId());
        unit.setTitle(dto.getTitle());
        unit.setDescription(dto.getDescription());
        unit.setSortOrder(dto.getSortOrder() != null ? dto.getSortOrder() : 0);
        return courseUnitRepository.save(unit);
    }

    public CourseUnit update(Long id, CourseUnitUpdateDTO dto) {
        CourseUnit unit = getById(id);
        if (dto.getTitle() != null) unit.setTitle(dto.getTitle());
        if (dto.getDescription() != null) unit.setDescription(dto.getDescription());
        if (dto.getSortOrder() != null) unit.setSortOrder(dto.getSortOrder());
        return courseUnitRepository.save(unit);
    }

    public void delete(Long id) {
        if (!courseUnitRepository.existsById(id)) {
            throw new BusinessException(404, "单元不存在");
        }
        courseUnitRepository.deleteById(id);
    }
}
