package com.poosh.studypilot.service;

import com.poosh.studypilot.common.BusinessException;
import com.poosh.studypilot.dto.chat.AiChatSessionCreateDTO;
import com.poosh.studypilot.dto.chat.AiChatSessionUpdateDTO;
import com.poosh.studypilot.entity.AiChatSession;
import com.poosh.studypilot.repository.AiChatSessionRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class AiChatSessionService {

    private final AiChatSessionRepository sessionRepository;

    public AiChatSessionService(AiChatSessionRepository sessionRepository) {
        this.sessionRepository = sessionRepository;
    }

    public List<AiChatSession> listAll() {
        return sessionRepository.findAll();
    }

    public Page<AiChatSession> page(Pageable pageable) {
        return sessionRepository.findAll(pageable);
    }

    public AiChatSession getById(Long id) {
        return sessionRepository.findById(id)
                .orElseThrow(() -> new BusinessException(404, "AI会话不存在"));
    }

    public List<AiChatSession> getByUserId(Long userId) {
        return sessionRepository.findByUserId(userId);
    }

    public AiChatSession create(AiChatSessionCreateDTO dto, Long userId) {
        AiChatSession session = new AiChatSession();
        session.setUserId(userId);
        session.setTitle(dto.getTitle());
        session.setChatMode(dto.getChatMode() != null ? dto.getChatMode() : "chat");
        session.setStatus("active");
        session.setSystemPrompt(dto.getSystemPrompt());
        session.setModelName(dto.getModelName());
        return sessionRepository.save(session);
    }

    public AiChatSession update(Long id, AiChatSessionUpdateDTO dto) {
        AiChatSession session = getById(id);
        if (dto.getTitle() != null) session.setTitle(dto.getTitle());
        if (dto.getStatus() != null) session.setStatus(dto.getStatus());
        if (dto.getSystemPrompt() != null) session.setSystemPrompt(dto.getSystemPrompt());
        if (dto.getModelName() != null) session.setModelName(dto.getModelName());
        return sessionRepository.save(session);
    }

    public void delete(Long id) {
        if (!sessionRepository.existsById(id)) {
            throw new BusinessException(404, "AI会话不存在");
        }
        sessionRepository.deleteById(id);
    }
}
