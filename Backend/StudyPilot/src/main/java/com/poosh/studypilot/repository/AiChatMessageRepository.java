package com.poosh.studypilot.repository;

import com.poosh.studypilot.entity.AiChatMessage;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface AiChatMessageRepository extends JpaRepository<AiChatMessage, Long> {

    List<AiChatMessage> findBySessionIdOrderByMessageOrder(Long sessionId);

    List<AiChatMessage> findByUserId(Long userId);

    void deleteBySessionId(Long sessionId);

    Optional<AiChatMessage> findTopBySessionIdOrderByMessageOrderDesc(Long sessionId);

    List<AiChatMessage> findBySessionIdOrderByMessageOrderDesc(Long sessionId, Pageable pageable);
}
