package com.poosh.studypilot.config;

import lombok.Data;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.stereotype.Component;

@Data
@Component
@ConfigurationProperties(prefix = "oss")
public class OssProperties {

    private String endpoint;
    private String region;
    private String bucket;
    private String accessKey;
    private String secretKey;
    private String keyPrefix = "repo";
    private long maxFileSize = 104_857_600L;
    private int maxFolderDepth = 10;
    private int trashRetainDays = 7;
}
