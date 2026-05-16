package com.poosh.studypilot.service.storage;

import com.poosh.studypilot.common.BusinessException;
import com.poosh.studypilot.config.OssProperties;
import org.springframework.stereotype.Service;
import software.amazon.awssdk.core.ResponseInputStream;
import software.amazon.awssdk.core.sync.RequestBody;
import software.amazon.awssdk.services.s3.S3Client;
import software.amazon.awssdk.services.s3.model.DeleteObjectRequest;
import software.amazon.awssdk.services.s3.model.GetObjectRequest;
import software.amazon.awssdk.services.s3.model.GetObjectResponse;
import software.amazon.awssdk.services.s3.model.PutObjectRequest;

import java.io.IOException;
import java.io.InputStream;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.UUID;

/**
 * 对象存储抽象层。屏蔽具体的 S3/京东云细节，业务层只看 storage_key 字符串。
 */
@Service
public class FileStorageService {

    private static final DateTimeFormatter DATE_FMT = DateTimeFormatter.ofPattern("yyyy/MM");

    private final S3Client s3Client;
    private final OssProperties props;

    public FileStorageService(S3Client s3Client, OssProperties props) {
        this.s3Client = s3Client;
        this.props = props;
    }

    /**
     * 生成一个新对象的 key。结构：{prefix}/{yyyy/MM}/{uuid}.{ext}
     */
    public String generateKey(String originalFilename) {
        String ext = extractExtension(originalFilename);
        String date = LocalDate.now().format(DATE_FMT);
        String uuid = UUID.randomUUID().toString().replace("-", "");
        StringBuilder sb = new StringBuilder();
        if (props.getKeyPrefix() != null && !props.getKeyPrefix().isBlank()) {
            sb.append(props.getKeyPrefix()).append('/');
        }
        sb.append(date).append('/').append(uuid);
        if (!ext.isEmpty()) sb.append('.').append(ext);
        return sb.toString();
    }

    public void upload(String key, InputStream input, long size, String contentType) {
        try {
            PutObjectRequest req = PutObjectRequest.builder()
                    .bucket(props.getBucket())
                    .key(key)
                    .contentType(contentType == null ? "application/octet-stream" : contentType)
                    .contentLength(size)
                    .build();
            s3Client.putObject(req, RequestBody.fromInputStream(input, size));
        } catch (Exception e) {
            throw new BusinessException(500, "上传到 OSS 失败: " + e.getMessage());
        }
    }

    public ResponseInputStream<GetObjectResponse> download(String key) {
        try {
            GetObjectRequest req = GetObjectRequest.builder()
                    .bucket(props.getBucket())
                    .key(key)
                    .build();
            return s3Client.getObject(req);
        } catch (Exception e) {
            throw new BusinessException(500, "从 OSS 下载失败: " + e.getMessage());
        }
    }

    public void delete(String key) {
        try {
            DeleteObjectRequest req = DeleteObjectRequest.builder()
                    .bucket(props.getBucket())
                    .key(key)
                    .build();
            s3Client.deleteObject(req);
        } catch (Exception e) {
            throw new BusinessException(500, "删除 OSS 对象失败: " + e.getMessage());
        }
    }

    public String getBucket() {
        return props.getBucket();
    }

    public OssProperties getProps() {
        return props;
    }

    private String extractExtension(String filename) {
        if (filename == null) return "";
        int dot = filename.lastIndexOf('.');
        if (dot < 0 || dot == filename.length() - 1) return "";
        String ext = filename.substring(dot + 1).toLowerCase();
        // 简单清洗
        return ext.replaceAll("[^a-z0-9]", "");
    }

    /** 关闭流的工具方法（调用方使用 try-with-resources 也行）。 */
    public static void closeQuietly(InputStream is) {
        if (is == null) return;
        try {
            is.close();
        } catch (IOException ignore) {
            // ignore
        }
    }
}
