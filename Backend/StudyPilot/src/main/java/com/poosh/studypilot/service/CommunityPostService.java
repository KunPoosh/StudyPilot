package com.poosh.studypilot.service;

import com.poosh.studypilot.common.BusinessException;
import com.poosh.studypilot.dto.post.CommunityPostCreateDTO;
import com.poosh.studypilot.dto.post.CommunityPostUpdateDTO;
import com.poosh.studypilot.entity.CommunityPost;
import com.poosh.studypilot.repository.CommunityPostRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class CommunityPostService {

    private final CommunityPostRepository postRepository;

    public CommunityPostService(CommunityPostRepository postRepository) {
        this.postRepository = postRepository;
    }

    public List<CommunityPost> listAll() {
        return postRepository.findAll();
    }

    public Page<CommunityPost> page(Pageable pageable) {
        return postRepository.findAll(pageable);
    }

    public CommunityPost getById(Long id) {
        return postRepository.findById(id)
                .orElseThrow(() -> new BusinessException(404, "帖子不存在"));
    }

    public CommunityPost create(CommunityPostCreateDTO dto) {
        CommunityPost post = new CommunityPost();
        post.setUserId(dto.getUserId());
        post.setTitle(dto.getTitle());
        post.setContent(dto.getContent());
        post.setContentType(dto.getContentType() != null ? dto.getContentType() : "markdown");
        post.setSummary(dto.getSummary());
        post.setTags(dto.getTags());
        post.setViewCount(0);
        post.setLikeCount(0);
        post.setCommentCount(0);
        post.setIsPinned(false);
        post.setStatus("published");
        return postRepository.save(post);
    }

    public CommunityPost update(Long id, CommunityPostUpdateDTO dto) {
        CommunityPost post = getById(id);
        if (dto.getTitle() != null) post.setTitle(dto.getTitle());
        if (dto.getContent() != null) post.setContent(dto.getContent());
        if (dto.getContentType() != null) post.setContentType(dto.getContentType());
        if (dto.getSummary() != null) post.setSummary(dto.getSummary());
        if (dto.getTags() != null) post.setTags(dto.getTags());
        if (dto.getIsPinned() != null) post.setIsPinned(dto.getIsPinned());
        if (dto.getStatus() != null) post.setStatus(dto.getStatus());
        return postRepository.save(post);
    }

    public void delete(Long id) {
        CommunityPost post = getById(id);
        post.setDeletedAt(LocalDateTime.now());
        postRepository.save(post);
    }
}
