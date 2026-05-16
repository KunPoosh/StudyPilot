package com.poosh.studypilot.repository;

import com.poosh.studypilot.entity.AiChatSession;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface AiChatSessionRepository extends JpaRepository<AiChatSession, Long> {

    List<AiChatSession> findByUserId(Long userId);

    List<AiChatSession> findByUserIdAndStatus(Long userId, String status);

    Page<AiChatSession> findByUserId(Long userId, Pageable pageable);
}
