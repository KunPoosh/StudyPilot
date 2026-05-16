package com.poosh.studypilot.service.rag;

import java.util.List;

/**
 * RAG 检索结果。
 * - materialIds: 命中的资料 ID 列表，去重保序，用于写入 ai_chat_message.source_material_ids
 * - contextText: 已拼好的 system 消息内容（含角色 + 规则 + 可选的命中资料）；为空表示未走 RAG
 */
public record RagContext(List<Long> materialIds, String contextText) {
    public static RagContext disabled() {
        return new RagContext(List.of(), "");
    }

    /** 没有 system prompt 文本，意味着此次未启用 RAG（chat 模式或异常降级）。 */
    public boolean isEmpty() {
        return contextText == null || contextText.isEmpty();
    }

    /** 是否真正命中过资料。 */
    public boolean hasHits() {
        return materialIds != null && !materialIds.isEmpty();
    }
}
