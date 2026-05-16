package com.poosh.studypilot.config;

import lombok.Data;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.stereotype.Component;

@Data
@Component
@ConfigurationProperties(prefix = "ai.doubao")
public class AiProperties {

    private String baseUrl;
    private String apiKey;
    private String defaultModel;
    private Integer timeoutMs = 60000;
    private Integer historyLimit = 20;

    private String embeddingModel = "ep-20260514194915-twf88";
    private Integer embeddingDim = 2048;
    private Integer ragTopK = 5;
    private Integer chunkSize = 500;
    private Integer chunkOverlap = 50;
}
