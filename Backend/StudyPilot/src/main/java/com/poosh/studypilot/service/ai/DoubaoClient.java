package com.poosh.studypilot.service.ai;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.poosh.studypilot.common.BusinessException;
import com.poosh.studypilot.config.AiProperties;
import org.springframework.stereotype.Component;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;
import java.util.ArrayList;
import java.util.Iterator;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;
import java.util.stream.Stream;

/**
 * 火山方舟（豆包）OpenAI 兼容接口客户端。
 * 同步走 send + ofString，流式走 send + ofLines 解析 SSE。
 */
@Component
public class DoubaoClient {

    private final AiProperties props;
    private final ObjectMapper mapper = new ObjectMapper();
    private final HttpClient httpClient;

    public DoubaoClient(AiProperties props) {
        this.props = props;
        this.httpClient = HttpClient.newBuilder()
                .connectTimeout(Duration.ofSeconds(10))
                .build();
    }

    public record ChatMessage(String role, String content) {}

    public record ChatResult(String content,
                             Integer promptTokens,
                             Integer completionTokens,
                             Integer totalTokens,
                             String model) {}

    public record EmbedResult(List<float[]> vectors, Integer promptTokens, Integer totalTokens, String model) {}

    public interface StreamHandler {
        void onDelta(String contentDelta);
        void onUsage(Integer promptTokens, Integer completionTokens, Integer totalTokens, String model);
        void onComplete();
        void onError(Throwable t);
    }

    public ChatResult chat(List<ChatMessage> messages, String model) {
        try {
            HttpRequest request = buildRequest(messages, model, false);
            HttpResponse<String> resp = httpClient.send(request, HttpResponse.BodyHandlers.ofString());
            if (resp.statusCode() / 100 != 2) {
                throw new BusinessException(500, "AI调用失败: HTTP " + resp.statusCode() + " " + resp.body());
            }
            JsonNode root = mapper.readTree(resp.body());
            String content = root.path("choices").path(0).path("message").path("content").asText("");
            JsonNode usage = root.path("usage");
            String mdl = root.path("model").asText(model);
            return new ChatResult(
                    content,
                    asNullableInt(usage, "prompt_tokens"),
                    asNullableInt(usage, "completion_tokens"),
                    asNullableInt(usage, "total_tokens"),
                    mdl
            );
        } catch (BusinessException e) {
            throw e;
        } catch (Exception e) {
            throw new BusinessException(500, "AI调用异常: " + e.getMessage());
        }
    }

    public void streamChat(List<ChatMessage> messages, String model, StreamHandler handler) {
        try {
            HttpRequest request = buildRequest(messages, model, true);
            HttpResponse<Stream<String>> resp = httpClient.send(request, HttpResponse.BodyHandlers.ofLines());
            if (resp.statusCode() / 100 != 2) {
                String errBody = resp.body().collect(Collectors.joining("\n"));
                handler.onError(new BusinessException(500, "AI流式调用失败: HTTP " + resp.statusCode() + " " + errBody));
                return;
            }

            Integer pt = null;
            Integer ct = null;
            Integer tt = null;
            String usedModel = model;

            try (Stream<String> lines = resp.body()) {
                Iterator<String> it = lines.iterator();
                while (it.hasNext()) {
                    String line = it.next();
                    if (line == null || line.isEmpty()) continue;
                    if (!line.startsWith("data:")) continue;
                    String data = line.substring(5).trim();
                    if ("[DONE]".equals(data)) break;
                    try {
                        JsonNode node = mapper.readTree(data);
                        JsonNode choices = node.path("choices");
                        if (choices.isArray() && !choices.isEmpty()) {
                            JsonNode delta = choices.path(0).path("delta");
                            String contentDelta = delta.path("content").asText("");
                            if (!contentDelta.isEmpty()) {
                                handler.onDelta(contentDelta);
                            }
                        }
                        JsonNode usage = node.path("usage");
                        if (usage.isObject() && !usage.isEmpty()) {
                            Integer p = asNullableInt(usage, "prompt_tokens");
                            Integer c = asNullableInt(usage, "completion_tokens");
                            Integer t = asNullableInt(usage, "total_tokens");
                            if (p != null) pt = p;
                            if (c != null) ct = c;
                            if (t != null) tt = t;
                        }
                        if (node.path("model").isTextual()) {
                            usedModel = node.path("model").asText();
                        }
                    } catch (Exception ignore) {
                        // 单行解析失败不影响整体流
                    }
                }
            }
            handler.onUsage(pt, ct, tt, usedModel);
            handler.onComplete();
        } catch (Exception e) {
            handler.onError(e);
        }
    }

    /**
     * 调用豆包多模态 embedding 接口 /embeddings/multimodal。
     * 多模态接口每次只能 embed 一个 input（input 内的多个 part 会合并成单个向量），
     * 所以对 N 个文本要循环调 N 次，5xx 短暂错误自动重试 1 次。
     */
    public EmbedResult embed(List<String> inputs, String model) {
        if (inputs == null || inputs.isEmpty()) {
            return new EmbedResult(List.of(), 0, 0, model);
        }
        List<float[]> vectors = new ArrayList<>(inputs.size());
        int totalPromptTokens = 0;
        int totalTokens = 0;
        String usedModel = model;
        for (String text : inputs) {
            EmbedSingle one = embedOneWithRetry(text, model, 1);
            vectors.add(one.vector);
            if (one.promptTokens != null) totalPromptTokens += one.promptTokens;
            if (one.totalTokens != null) totalTokens += one.totalTokens;
            usedModel = one.model;
        }
        return new EmbedResult(vectors, totalPromptTokens, totalTokens, usedModel);
    }

    private record EmbedSingle(float[] vector, Integer promptTokens, Integer totalTokens, String model) {}

    private EmbedSingle embedOneWithRetry(String text, String model, int maxRetries) {
        BusinessException last = null;
        for (int attempt = 0; attempt <= maxRetries; attempt++) {
            try {
                return embedOne(text, model);
            } catch (BusinessException e) {
                last = e;
                if (e.getCode() == null || e.getCode() / 100 != 5) break;  // 仅 5xx 重试
            }
        }
        throw last;
    }

    private EmbedSingle embedOne(String text, String model) {
        try {
            Map<String, Object> textPart = new LinkedHashMap<>();
            textPart.put("type", "text");
            textPart.put("text", text == null ? "" : text);

            Map<String, Object> body = new LinkedHashMap<>();
            body.put("model", model);
            body.put("input", List.of(textPart));

            String json = mapper.writeValueAsString(body);
            HttpRequest req = HttpRequest.newBuilder()
                    .uri(URI.create(props.getBaseUrl() + "/embeddings/multimodal"))
                    .timeout(Duration.ofMillis(props.getTimeoutMs() == null ? 60000 : props.getTimeoutMs()))
                    .header("Authorization", "Bearer " + props.getApiKey())
                    .header("Content-Type", "application/json")
                    .POST(HttpRequest.BodyPublishers.ofString(json))
                    .build();
            HttpResponse<String> resp = httpClient.send(req, HttpResponse.BodyHandlers.ofString());
            int code = resp.statusCode();
            if (code / 100 != 2) {
                throw new BusinessException(code, "Embedding调用失败: HTTP " + code + " " + resp.body());
            }
            JsonNode root = mapper.readTree(resp.body());
            JsonNode embeddingNode = root.path("data").path("embedding");
            if (!embeddingNode.isArray()) {
                throw new BusinessException(500, "Embedding响应解析失败: " + resp.body());
            }
            float[] v = new float[embeddingNode.size()];
            for (int i = 0; i < v.length; i++) {
                v[i] = (float) embeddingNode.get(i).asDouble();
            }
            JsonNode usage = root.path("usage");
            return new EmbedSingle(
                    v,
                    asNullableInt(usage, "prompt_tokens"),
                    asNullableInt(usage, "total_tokens"),
                    root.path("model").asText(model)
            );
        } catch (BusinessException e) {
            throw e;
        } catch (Exception e) {
            throw new BusinessException(500, "Embedding调用异常: " + e.getMessage());
        }
    }

    private HttpRequest buildRequest(List<ChatMessage> messages, String model, boolean stream) throws Exception {
        Map<String, Object> body = new LinkedHashMap<>();
        body.put("model", model);
        body.put("messages", messages.stream()
                .map(m -> Map.of("role", m.role(), "content", m.content() == null ? "" : m.content()))
                .toList());
        body.put("stream", stream);

        String json = mapper.writeValueAsString(body);
        HttpRequest.Builder b = HttpRequest.newBuilder()
                .uri(URI.create(props.getBaseUrl() + "/chat/completions"))
                .timeout(Duration.ofMillis(props.getTimeoutMs() == null ? 60000 : props.getTimeoutMs()))
                .header("Authorization", "Bearer " + props.getApiKey())
                .header("Content-Type", "application/json")
                .POST(HttpRequest.BodyPublishers.ofString(json));
        if (stream) {
            b.header("Accept", "text/event-stream");
        }
        return b.build();
    }

    private static Integer asNullableInt(JsonNode parent, String field) {
        JsonNode n = parent.path(field);
        return n.isInt() || n.isLong() ? n.asInt() : null;
    }
}
