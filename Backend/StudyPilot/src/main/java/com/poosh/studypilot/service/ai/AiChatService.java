package com.poosh.studypilot.service.ai;

import com.poosh.studypilot.common.BusinessException;
import com.poosh.studypilot.config.AiProperties;
import com.poosh.studypilot.dto.chat.AiChatRequest;
import com.poosh.studypilot.dto.chat.AiChatResponse;
import com.poosh.studypilot.entity.AiChatMessage;
import com.poosh.studypilot.entity.AiChatSession;
import com.poosh.studypilot.repository.AiChatMessageRepository;
import com.poosh.studypilot.repository.AiChatSessionRepository;
import com.poosh.studypilot.service.rag.RagContext;
import com.poosh.studypilot.service.rag.RagService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;

import java.io.IOException;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.Collections;
import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.concurrent.Executor;
import java.util.concurrent.Executors;
import java.util.concurrent.atomic.AtomicReference;

@Service
public class AiChatService {

    private static final Logger log = LoggerFactory.getLogger(AiChatService.class);

    /** 普通 chat 模式的默认 system prompt。RAG 模式有自己的 prompt（见 RagService.SYSTEM_ROLE），不复用此处。 */
    private static final String CHAT_SYSTEM_ROLE = """
            你是 StudyPilot 智能伴学助手，由豆包大模型驱动，为软件工程与软件测试方向的学生提供学习辅助。

            工作范围：
            - 主业：软件测试、软件工程相关概念与实践（用例设计、缺陷分析、自动化测试、生命周期等）
            - 兼容：编程语言、算法、计算机学科其他知识、学习方法等均可正常讨论
            - 闲聊可以，但不要主动偏离学习场景

            回答风格：
            1. 先给核心结论，再展开细节。
            2. 不要照搬定义，用学生能理解的语言表达；专业术语第一次出现时简要解释。
            3. 使用 Markdown：关键名词加粗，多要点用列表，代码用 ```lang …``` 包裹。
            4. 简洁优先 —— 讲清楚胜过讲多。

            身份透明：当用户询问你是谁 / 使用了什么模型时，如实告知你由豆包大模型驱动，部署在 StudyPilot 平台，无需隐瞒。
            """;

    private final AiChatSessionRepository sessionRepo;
    private final AiChatMessageRepository messageRepo;
    private final DoubaoClient doubaoClient;
    private final AiProperties aiProps;
    private final RagService ragService;

    private final Executor streamExecutor = Executors.newCachedThreadPool(r -> {
        Thread t = new Thread(r);
        t.setName("ai-stream-" + t.getId());
        t.setDaemon(true);
        return t;
    });

    public AiChatService(AiChatSessionRepository sessionRepo,
                         AiChatMessageRepository messageRepo,
                         DoubaoClient doubaoClient,
                         AiProperties aiProps,
                         RagService ragService) {
        this.sessionRepo = sessionRepo;
        this.messageRepo = messageRepo;
        this.doubaoClient = doubaoClient;
        this.aiProps = aiProps;
        this.ragService = ragService;
    }

    public AiChatResponse chat(Long userId, AiChatRequest req) {
        AiChatSession session = getOrCreateSession(userId, req.getSessionId(), req.getContent(), req.getChatMode());
        AiChatMessage userMsg = appendUserMessage(session, userId, req.getContent());

        RagContext rag = tryRetrieve(session, req.getContent());
        List<DoubaoClient.ChatMessage> conversation = buildConversation(session, rag);

        long start = System.currentTimeMillis();
        DoubaoClient.ChatResult result;
        try {
            result = doubaoClient.chat(conversation, modelOf(session));
        } catch (RuntimeException e) {
            int latency = (int) (System.currentTimeMillis() - start);
            appendAssistantMessage(session, userId, "", null, null, null, latency,
                    modelOf(session), "failed", e.getMessage(), rag);
            touchSession(session);
            throw e;
        }
        int latency = (int) (System.currentTimeMillis() - start);
        AiChatMessage assistant = appendAssistantMessage(session, userId,
                result.content(),
                result.promptTokens(), result.completionTokens(), result.totalTokens(),
                latency, result.model(), "success", null, rag);
        touchSession(session);

        return new AiChatResponse(
                session.getId(), userMsg.getId(), assistant.getId(),
                result.content(),
                result.promptTokens(), result.completionTokens(), result.totalTokens(),
                latency, result.model()
        );
    }

    public SseEmitter chatStream(Long userId, AiChatRequest req) {
        SseEmitter emitter = new SseEmitter(120_000L);
        emitter.onTimeout(emitter::complete);
        streamExecutor.execute(() -> doStream(userId, req, emitter));
        return emitter;
    }

    private void doStream(Long userId, AiChatRequest req, SseEmitter emitter) {
        AiChatSession session;
        AiChatMessage userMsg;
        List<DoubaoClient.ChatMessage> conversation;
        RagContext rag;
        try {
            session = getOrCreateSession(userId, req.getSessionId(), req.getContent(), req.getChatMode());
            userMsg = appendUserMessage(session, userId, req.getContent());
            rag = tryRetrieve(session, req.getContent());
            conversation = buildConversation(session, rag);
            Map<String, Object> startData = new LinkedHashMap<>();
            startData.put("sessionId", session.getId());
            startData.put("userMessageId", userMsg.getId());
            if (rag.hasHits()) startData.put("sourceMaterialIds", rag.materialIds());
            send(emitter, "start", startData);
        } catch (Exception e) {
            tryEmitError(emitter, e.getMessage());
            emitter.completeWithError(e);
            return;
        }

        final AiChatSession finalSession = session;
        final RagContext finalRag = rag;
        final long start = System.currentTimeMillis();
        final StringBuilder buffer = new StringBuilder();
        final AtomicReference<Integer> ptRef = new AtomicReference<>();
        final AtomicReference<Integer> ctRef = new AtomicReference<>();
        final AtomicReference<Integer> ttRef = new AtomicReference<>();
        final AtomicReference<String> modelRef = new AtomicReference<>(modelOf(session));

        doubaoClient.streamChat(conversation, modelOf(session), new DoubaoClient.StreamHandler() {
            @Override
            public void onDelta(String d) {
                buffer.append(d);
                send(emitter, "delta", Map.of("content", d));
            }

            @Override
            public void onUsage(Integer pt, Integer ct, Integer tt, String model) {
                ptRef.set(pt);
                ctRef.set(ct);
                ttRef.set(tt);
                if (model != null) modelRef.set(model);
            }

            @Override
            public void onComplete() {
                int latency = (int) (System.currentTimeMillis() - start);
                AiChatMessage assistant = appendAssistantMessage(finalSession, userId,
                        buffer.toString(),
                        ptRef.get(), ctRef.get(), ttRef.get(),
                        latency, modelRef.get(), "success", null, finalRag);
                touchSession(finalSession);

                Map<String, Object> done = new LinkedHashMap<>();
                done.put("sessionId", finalSession.getId());
                done.put("assistantMessageId", assistant.getId());
                done.put("promptTokens", ptRef.get());
                done.put("completionTokens", ctRef.get());
                done.put("totalTokens", ttRef.get());
                done.put("latencyMs", latency);
                done.put("model", modelRef.get());
                if (finalRag.hasHits()) done.put("sourceMaterialIds", finalRag.materialIds());
                send(emitter, "done", done);
                emitter.complete();
            }

            @Override
            public void onError(Throwable t) {
                int latency = (int) (System.currentTimeMillis() - start);
                appendAssistantMessage(finalSession, userId, buffer.toString(),
                        ptRef.get(), ctRef.get(), ttRef.get(),
                        latency, modelRef.get(), "failed", t.getMessage(), finalRag);
                touchSession(finalSession);
                tryEmitError(emitter, t.getMessage());
                emitter.completeWithError(t);
            }
        });
    }

    /**
     * 仅当 session.chat_mode = "rag" 时执行检索。embedding 接口失败不阻塞主对话，降级为空上下文。
     */
    private RagContext tryRetrieve(AiChatSession session, String userQuery) {
        if (!"rag".equalsIgnoreCase(session.getChatMode())) return RagContext.disabled();
        try {
            return ragService.retrieve(userQuery, aiProps.getRagTopK());
        } catch (Exception e) {
            log.warn("RAG 检索失败，降级为空上下文: sessionId={}, msg={}", session.getId(), e.getMessage());
            return RagContext.disabled();
        }
    }

    // ── 编排辅助方法 ──

    private AiChatSession getOrCreateSession(Long userId, Long sessionId, String firstContent, String chatMode) {
        if (sessionId != null) {
            AiChatSession s = sessionRepo.findById(sessionId)
                    .orElseThrow(() -> new BusinessException(404, "AI会话不存在"));
            if (!Objects.equals(s.getUserId(), userId)) {
                throw new BusinessException(403, "无权访问该会话");
            }
            return s;
        }
        AiChatSession s = new AiChatSession();
        s.setUserId(userId);
        s.setChatMode(normalizeChatMode(chatMode));
        s.setStatus("active");
        s.setModelName(aiProps.getDefaultModel());
        s.setTitle(buildTitle(firstContent));
        return sessionRepo.save(s);
    }

    private static String normalizeChatMode(String mode) {
        if (mode == null) return "chat";
        String m = mode.trim().toLowerCase();
        return ("rag".equals(m) || "chat".equals(m)) ? m : "chat";
    }

    private AiChatMessage appendUserMessage(AiChatSession session, Long userId, String content) {
        AiChatMessage m = new AiChatMessage();
        m.setSessionId(session.getId());
        m.setUserId(userId);
        m.setRole("user");
        m.setContent(content);
        m.setContentType("text");
        m.setMessageOrder(nextOrder(session.getId()));
        m.setRagEnabled(false);
        m.setStatus("success");
        return messageRepo.save(m);
    }

    private AiChatMessage appendAssistantMessage(AiChatSession session, Long userId, String content,
                                                 Integer pt, Integer ct, Integer tt, Integer latency,
                                                 String model, String status, String errorMsg,
                                                 RagContext rag) {
        AiChatMessage m = new AiChatMessage();
        m.setSessionId(session.getId());
        m.setUserId(userId);
        m.setRole("assistant");
        m.setContent(content == null ? "" : content);
        m.setContentType("text");
        m.setMessageOrder(nextOrder(session.getId()));
        m.setPromptTokens(pt);
        m.setCompletionTokens(ct);
        m.setTotalTokens(tt);
        m.setLatencyMs(latency);
        m.setModelName(model);
        boolean ragMode = rag != null && !rag.isEmpty();
        m.setRagEnabled(ragMode);
        if (rag != null && rag.hasHits()) {
            m.setSourceMaterialIds(new ArrayList<>(rag.materialIds()));
        }
        m.setStatus(status == null ? "success" : status);
        if (errorMsg != null) {
            Map<String, Object> extra = new HashMap<>();
            extra.put("error", errorMsg);
            m.setExtra(extra);
        }
        return messageRepo.save(m);
    }

    private void touchSession(AiChatSession session) {
        session.setLastMessageAt(LocalDateTime.now());
        sessionRepo.save(session);
    }

    private Integer nextOrder(Long sessionId) {
        return messageRepo.findTopBySessionIdOrderByMessageOrderDesc(sessionId)
                .map(m -> m.getMessageOrder() + 1)
                .orElse(1);
    }

    private List<DoubaoClient.ChatMessage> buildConversation(AiChatSession session, RagContext rag) {
        List<DoubaoClient.ChatMessage> out = new ArrayList<>();
        // 1. 会话自定义的 systemPrompt（DB 中预留，目前无 UI 入口；保留作为可选前缀）
        if (session.getSystemPrompt() != null && !session.getSystemPrompt().isBlank()) {
            out.add(new DoubaoClient.ChatMessage("system", session.getSystemPrompt()));
        }
        // 2. RAG 模式：注入含助教角色 + 检索资料的完整 prompt；
        //    普通 chat 模式：注入默认助教角色 prompt。两者互斥。
        if (rag != null && !rag.isEmpty()) {
            out.add(new DoubaoClient.ChatMessage("system", rag.contextText()));
        } else {
            out.add(new DoubaoClient.ChatMessage("system", CHAT_SYSTEM_ROLE));
        }
        int limit = aiProps.getHistoryLimit() == null ? 20 : aiProps.getHistoryLimit();
        List<AiChatMessage> tail = messageRepo.findBySessionIdOrderByMessageOrderDesc(
                session.getId(), PageRequest.of(0, limit));
        Collections.reverse(tail);
        for (AiChatMessage m : tail) {
            String role = m.getRole();
            if (role == null || "system".equals(role)) continue;
            if ("failed".equals(m.getStatus())) continue;
            String content = m.getContent();
            if (content == null || content.isEmpty()) continue;
            out.add(new DoubaoClient.ChatMessage(role, content));
        }
        return out;
    }

    private String buildTitle(String content) {
        if (content == null) return "新会话";
        String trimmed = content.strip().replaceAll("\\s+", " ");
        return trimmed.length() <= 30 ? trimmed : trimmed.substring(0, 30);
    }

    private String modelOf(AiChatSession session) {
        return session.getModelName() != null && !session.getModelName().isBlank()
                ? session.getModelName()
                : aiProps.getDefaultModel();
    }

    private void send(SseEmitter emitter, String event, Object data) {
        try {
            emitter.send(SseEmitter.event().name(event).data(data));
        } catch (IOException ignore) {
            // 客户端已断开
        }
    }

    private void tryEmitError(SseEmitter emitter, String msg) {
        send(emitter, "error", Map.of("message", msg == null ? "AI调用失败" : msg));
    }
}
