package com.poosh.studypilot.repository;

import com.poosh.studypilot.entity.CommunityPost;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface CommunityPostRepository extends JpaRepository<CommunityPost, Long> {

    List<CommunityPost> findByUserId(Long userId);

    Page<CommunityPost> findByUserId(Long userId, Pageable pageable);

    Page<CommunityPost> findByStatus(String status, Pageable pageable);

    List<CommunityPost> findByIsPinnedTrue();
}
