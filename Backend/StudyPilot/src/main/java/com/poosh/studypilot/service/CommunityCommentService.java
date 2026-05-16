package com.poosh.studypilot.service;

import com.poosh.studypilot.common.BusinessException;
import com.poosh.studypilot.dto.comment.CommunityCommentCreateDTO;
import com.poosh.studypilot.dto.comment.CommunityCommentUpdateDTO;
import com.poosh.studypilot.entity.CommunityComment;
import com.poosh.studypilot.repository.CommunityCommentRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class CommunityCommentService {

    private final CommunityCommentRepository commentRepository;

    public CommunityCommentService(CommunityCommentRepository commentRepository) {
        this.commentRepository = commentRepository;
    }

    public List<CommunityComment> listAll() {
        return commentRepository.findAll();
    }

    public Page<CommunityComment> page(Pageable pageable) {
        return commentRepository.findAll(pageable);
    }

    public CommunityComment getById(Long id) {
        return commentRepository.findById(id)
                .orElseThrow(() -> new BusinessException(404, "评论不存在"));
    }

    public List<CommunityComment> getByPostId(Long postId) {
        return commentRepository.findByPostIdOrderByCreatedAtAsc(postId);
    }

    public CommunityComment create(CommunityCommentCreateDTO dto) {
        CommunityComment comment = new CommunityComment();
        comment.setPostId(dto.getPostId());
        comment.setUserId(dto.getUserId());
        comment.setParentId(dto.getParentId());
        comment.setReplyToUserId(dto.getReplyToUserId());
        comment.setContent(dto.getContent());
        comment.setStatus("published");
        comment.setLikeCount(0);
        return commentRepository.save(comment);
    }

    public CommunityComment update(Long id, CommunityCommentUpdateDTO dto) {
        CommunityComment comment = getById(id);
        if (dto.getContent() != null) comment.setContent(dto.getContent());
        if (dto.getStatus() != null) comment.setStatus(dto.getStatus());
        return commentRepository.save(comment);
    }

    public void delete(Long id) {
        CommunityComment comment = getById(id);
        comment.setDeletedAt(LocalDateTime.now());
        commentRepository.save(comment);
    }
}
