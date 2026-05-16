package com.poosh.studypilot.service;

import com.poosh.studypilot.common.BusinessException;
import com.poosh.studypilot.dto.chat.AiChatMessageCreateDTO;
import com.poosh.studypilot.dto.chat.AiChatMessageUpdateDTO;
import com.poosh.studypilot.entity.AiChatMessage;
import com.poosh.studypilot.repository.AiChatMessageRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class AiChatMessageService {

    private final AiChatMessageRepository messageRepository;

    public AiChatMessageService(AiChatMessageRepository messageRepository) {
        this.messageRepository = messageRepository;
    }

    public List<AiChatMessage> listAll() {
        return messageRepository.findAll();
    }

    public Page<AiChatMessage> page(Pageable pageable) {
        return messageRepository.findAll(pageable);
    }

    public AiChatMessage getById(Long id) {
        return messageRepository.findById(id)
                .orElseThrow(() -> new BusinessException(404, "AI消息不存在"));
    }

    public List<AiChatMessage> getBySessionId(Long sessionId) {
        return messageRepository.findBySessionIdOrderByMessageOrder(sessionId);
    }

    public AiChatMessage create(AiChatMessageCreateDTO dto, Long userId) {
        AiChatMessage message = new AiChatMessage();
        message.setSessionId(dto.getSessionId());
        message.setUserId(userId);
        message.setRole(dto.getRole());
        message.setContent(dto.getContent());
        message.setContentType(dto.getContentType() != null ? dto.getContentType() : "text");
        message.setMessageOrder(dto.getMessageOrder());
        message.setPromptTokens(dto.getPromptTokens());
        message.setCompletionTokens(dto.getCompletionTokens());
        message.setTotalTokens(dto.getTotalTokens());
        message.setLatencyMs(dto.getLatencyMs());
        message.setModelName(dto.getModelName());
        message.setRagEnabled(dto.getRagEnabled() != null ? dto.getRagEnabled() : false);
        message.setSourceMaterialIds(dto.getSourceMaterialIds());
        message.setStatus("success");
        return messageRepository.save(message);
    }

    public AiChatMessage update(Long id, AiChatMessageUpdateDTO dto) {
        AiChatMessage message = getById(id);
        if (dto.getContent() != null) message.setContent(dto.getContent());
        if (dto.getStatus() != null) message.setStatus(dto.getStatus());
        if (dto.getPromptTokens() != null) message.setPromptTokens(dto.getPromptTokens());
        if (dto.getCompletionTokens() != null) message.setCompletionTokens(dto.getCompletionTokens());
        if (dto.getTotalTokens() != null) message.setTotalTokens(dto.getTotalTokens());
        if (dto.getLatencyMs() != null) message.setLatencyMs(dto.getLatencyMs());
        if (dto.getSourceMaterialIds() != null) message.setSourceMaterialIds(dto.getSourceMaterialIds());
        return messageRepository.save(message);
    }

    @Transactional
    public void delete(Long id) {
        if (!messageRepository.existsById(id)) {
            throw new BusinessException(404, "AI消息不存在");
        }
        messageRepository.deleteById(id);
    }
}
