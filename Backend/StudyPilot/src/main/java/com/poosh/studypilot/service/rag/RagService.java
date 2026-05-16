package com.poosh.studypilot.service.rag;

import com.poosh.studypilot.config.AiProperties;
import com.poosh.studypilot.entity.CourseMaterial;
import com.poosh.studypilot.service.ai.DoubaoClient;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

/**
 * RAG 编排：写入侧（切片 + embed + 落库）和读取侧（query embed + 向量检索 + 拼上下文）。
 *
 * 注意：向量列 material_chunk.embedding 不通过 JPA 映射，直接走 JdbcTemplate，
 * 避免 Hibernate 对 pgvector 类型的特殊处理。
 */
@Service
public class RagService {

    /** 助教角色 + 通用作答规范，命中与未命中两种情况都会前置。 */
    private static final String SYSTEM_ROLE = """
            你是 StudyPilot 智能伴学助手，一名面向软件工程与软件测试方向学生的助教。
            你的目标不是复述资料，而是帮学生理解概念、建立联系、引发思考。

            作答规则：
            1. 先用 1-2 句给出问题的核心答案，再展开细节。
            2. 引用资料中的具体内容时用 [1] [2] … 角标对应资料编号。
            3. 不要照搬原文，要用学生能理解的话重新表达；专业术语第一次出现时简要解释。
            4. 当参考资料未完全覆盖问题时，可基于通识知识做合理补充，并以「补充说明：」开头清晰标注。
            5. 当参考资料完全未涉及问题时，明确告知「参考资料未涉及，以下基于通识回答」，避免编造细节。
            6. 使用 Markdown：关键名词加粗，多要点用列表，代码用 ```lang …``` 包裹。
            7. 简洁优先 —— 学生需要的是讲清楚，不是讲多。
            """;

    private static final String NO_HITS_NOTICE =
            "本次知识库检索未命中相关资料，请告知用户「参考资料未涉及本问题」，然后基于通识知识简要回答。";

    private final DoubaoClient doubaoClient;
    private final AiProperties aiProps;
    private final JdbcTemplate jdbc;

    public RagService(DoubaoClient doubaoClient, AiProperties aiProps, JdbcTemplate jdbc) {
        this.doubaoClient = doubaoClient;
        this.aiProps = aiProps;
        this.jdbc = jdbc;
    }

    /**
     * 删除指定资料的所有切片（status 变更或 content 更新时调用）。
     */
    @Transactional
    public int deleteChunksOf(Long materialId) {
        return jdbc.update("DELETE FROM material_chunk WHERE material_id = ?", materialId);
    }

    /**
     * 对一份已发布资料执行：切片 → 调豆包 embedding → 写入 material_chunk。
     * 已自动清空该资料原有切片，调用方无需先调 deleteChunksOf。
     */
    @Transactional
    public int chunkAndEmbed(CourseMaterial material) {
        if (material == null || material.getContent() == null || material.getContent().isBlank()) {
            return 0;
        }
        List<String> chunks = TextChunker.chunk(
                material.getContent(),
                aiProps.getChunkSize() == null ? 500 : aiProps.getChunkSize(),
                aiProps.getChunkOverlap() == null ? 50 : aiProps.getChunkOverlap()
        );
        if (chunks.isEmpty()) return 0;

        deleteChunksOf(material.getId());

        DoubaoClient.EmbedResult result = doubaoClient.embed(
                chunks, aiProps.getEmbeddingModel()
        );
        List<float[]> vectors = result.vectors();
        if (vectors.size() != chunks.size()) {
            throw new IllegalStateException(
                    "Embedding 返回数量与切片不一致: chunks=" + chunks.size() + ", vectors=" + vectors.size());
        }

        for (int i = 0; i < chunks.size(); i++) {
            String content = chunks.get(i);
            String vecLiteral = toVectorLiteral(vectors.get(i));
            jdbc.update(
                    "INSERT INTO material_chunk " +
                            "(material_id, chunk_index, content, token_count, keywords, embedding_model, embedding) " +
                            "VALUES (?, ?, ?, ?, '{}'::text[], ?, ?::vector)",
                    material.getId(), i, content, content.length(),
                    aiProps.getEmbeddingModel(), vecLiteral
            );
        }
        return chunks.size();
    }

    /**
     * 检索：embed query → pgvector 余弦距离搜索 → 拼 system 上下文。
     * 注意：即使未命中任何切片，也会返回一个仅含角色 + 未命中提示的 RagContext，
     * 让 LLM 在 RAG 模式下始终带着助教人设作答。
     */
    public RagContext retrieve(String query, Integer topK) {
        if (query == null || query.isBlank()) {
            return new RagContext(List.of(), SYSTEM_ROLE + "\n" + NO_HITS_NOTICE);
        }
        int k = topK == null ? (aiProps.getRagTopK() == null ? 5 : aiProps.getRagTopK()) : topK;

        DoubaoClient.EmbedResult result = doubaoClient.embed(
                List.of(query),
                aiProps.getEmbeddingModel()
        );
        if (result.vectors().isEmpty()) {
            return new RagContext(List.of(), SYSTEM_ROLE + "\n" + NO_HITS_NOTICE);
        }
        String queryVec = toVectorLiteral(result.vectors().get(0));

        List<Map<String, Object>> rows = jdbc.queryForList(
                "SELECT mc.material_id, mc.chunk_index, mc.content, cm.title " +
                        "FROM material_chunk mc " +
                        "JOIN course_material cm ON cm.id = mc.material_id " +
                        "WHERE cm.status = 'published' AND cm.deleted_at IS NULL " +
                        "  AND mc.embedding IS NOT NULL " +
                        "ORDER BY mc.embedding <=> ?::vector " +
                        "LIMIT ?",
                queryVec, k
        );
        if (rows.isEmpty()) {
            return new RagContext(List.of(), SYSTEM_ROLE + "\n" + NO_HITS_NOTICE);
        }

        // 按 material 分组并保持首次命中顺序：同一资料的多个命中切片合并到同一个角标下。
        // 关键：角标 [i] 必须与返回的 materialIds 第 i 个元素严格对应，
        // 否则前端把角标做成超链接时会跳到错误的资料。
        Map<Long, String> titleById = new LinkedHashMap<>();
        Map<Long, List<String>> chunksById = new LinkedHashMap<>();
        for (Map<String, Object> row : rows) {
            Long mid = ((Number) row.get("material_id")).longValue();
            String title = (String) row.get("title");
            String content = (String) row.get("content");
            titleById.putIfAbsent(mid, title == null ? "" : title);
            chunksById.computeIfAbsent(mid, k2 -> new ArrayList<>()).add(content);
        }

        List<Long> orderedIds = new ArrayList<>(chunksById.keySet());
        StringBuilder ctx = new StringBuilder(SYSTEM_ROLE);
        ctx.append("\n以下是从知识库检索到的相关资料，请优先基于资料作答：\n");
        for (int i = 0; i < orderedIds.size(); i++) {
            Long mid = orderedIds.get(i);
            ctx.append("\n[").append(i + 1).append("] 《").append(titleById.get(mid)).append("》\n");
            for (String chunk : chunksById.get(mid)) {
                ctx.append(chunk).append("\n");
            }
        }
        return new RagContext(orderedIds, ctx.toString());
    }

    /**
     * float[] 转 pgvector 字面量字符串："[0.1,0.2,...]"
     */
    private static String toVectorLiteral(float[] v) {
        StringBuilder sb = new StringBuilder(v.length * 10 + 2);
        sb.append('[');
        for (int i = 0; i < v.length; i++) {
            if (i > 0) sb.append(',');
            sb.append(v[i]);
        }
        sb.append(']');
        return sb.toString();
    }
}
