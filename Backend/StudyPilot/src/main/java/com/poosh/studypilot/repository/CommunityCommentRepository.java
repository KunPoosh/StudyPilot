package com.poosh.studypilot.repository;

import com.poosh.studypilot.entity.CommunityComment;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface CommunityCommentRepository extends JpaRepository<CommunityComment, Long> {

    List<CommunityComment> findByPostIdOrderByCreatedAtAsc(Long postId);

    Page<CommunityComment> findByPostId(Long postId, Pageable pageable);

    List<CommunityComment> findByUserId(Long userId);

    List<CommunityComment> findByParentId(Long parentId);
}
