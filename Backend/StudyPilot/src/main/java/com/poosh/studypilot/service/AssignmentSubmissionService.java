package com.poosh.studypilot.service;

import com.poosh.studypilot.common.BusinessException;
import com.poosh.studypilot.dto.submission.AssignmentSubmissionCreateDTO;
import com.poosh.studypilot.dto.submission.AssignmentSubmissionUpdateDTO;
import com.poosh.studypilot.entity.AssignmentSubmission;
import com.poosh.studypilot.repository.AssignmentSubmissionRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class AssignmentSubmissionService {

    private final AssignmentSubmissionRepository submissionRepository;

    public AssignmentSubmissionService(AssignmentSubmissionRepository submissionRepository) {
        this.submissionRepository = submissionRepository;
    }

    public List<AssignmentSubmission> listByAssignmentId(Long assignmentId) {
        return submissionRepository.findByAssignmentId(assignmentId);
    }

    public Page<AssignmentSubmission> pageByAssignmentId(Long assignmentId, Pageable pageable) {
        return submissionRepository.findByAssignmentId(assignmentId, pageable);
    }

    public AssignmentSubmission getById(Long id) {
        return submissionRepository.findById(id)
                .orElseThrow(() -> new BusinessException(404, "提交记录不存在"));
    }

    public AssignmentSubmission getByAssignmentAndUser(Long assignmentId, Long userId) {
        return submissionRepository.findByAssignmentIdAndUserId(assignmentId, userId)
                .orElseThrow(() -> new BusinessException(404, "该用户的提交记录不存在"));
    }

    public AssignmentSubmission create(AssignmentSubmissionCreateDTO dto) {
        AssignmentSubmission submission = new AssignmentSubmission();
        submission.setAssignmentId(dto.getAssignmentId());
        submission.setUserId(dto.getUserId());
        if (dto.getAnswers() != null) submission.setAnswers(dto.getAnswers());
        submission.setStatus("in_progress");
        return submissionRepository.save(submission);
    }

    public AssignmentSubmission update(Long id, AssignmentSubmissionUpdateDTO dto) {
        AssignmentSubmission submission = getById(id);
        if (dto.getAnswers() != null) submission.setAnswers(dto.getAnswers());
        if (dto.getTotalScore() != null) submission.setTotalScore(dto.getTotalScore());
        if (dto.getStatus() != null) submission.setStatus(dto.getStatus());
        if (dto.getSubmittedAt() != null) submission.setSubmittedAt(dto.getSubmittedAt());
        return submissionRepository.save(submission);
    }

    public void delete(Long id) {
        if (!submissionRepository.existsById(id)) {
            throw new BusinessException(404, "提交记录不存在");
        }
        submissionRepository.deleteById(id);
    }
}
