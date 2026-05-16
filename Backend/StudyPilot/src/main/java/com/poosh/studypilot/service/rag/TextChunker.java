package com.poosh.studypilot.service.rag;

import java.util.ArrayList;
import java.util.List;

/**
 * 中文文本切片：按段落聚合，超长段落滑窗切分，相邻片段保留 overlap 字符重叠。
 * 目标片段大小以字符数估算（中文 1 字 ≈ 1 token，差不多够用）。
 */
public final class TextChunker {

    private TextChunker() {}

    public static List<String> chunk(String text, int targetSize, int overlap) {
        List<String> out = new ArrayList<>();
        if (text == null) return out;
        String normalized = text.replace("\r\n", "\n").replace('\r', '\n').strip();
        if (normalized.isEmpty()) return out;
        if (targetSize <= 0) targetSize = 500;
        if (overlap < 0) overlap = 0;
        if (overlap >= targetSize) overlap = targetSize / 5;

        StringBuilder buf = new StringBuilder();
        for (String para : normalized.split("\n\\s*\n")) {
            String p = para.strip();
            if (p.isEmpty()) continue;
            if (buf.length() + p.length() + 1 > targetSize && buf.length() > 0) {
                flushWithSlide(out, buf.toString(), targetSize, overlap);
                buf.setLength(0);
            }
            if (p.length() > targetSize) {
                if (buf.length() > 0) {
                    flushWithSlide(out, buf.toString(), targetSize, overlap);
                    buf.setLength(0);
                }
                slidingWindow(out, p, targetSize, overlap);
            } else {
                if (buf.length() > 0) buf.append('\n');
                buf.append(p);
            }
        }
        if (buf.length() > 0) {
            flushWithSlide(out, buf.toString(), targetSize, overlap);
        }
        return out;
    }

    private static void flushWithSlide(List<String> out, String segment, int targetSize, int overlap) {
        if (segment.length() <= targetSize) {
            out.add(segment);
        } else {
            slidingWindow(out, segment, targetSize, overlap);
        }
    }

    private static void slidingWindow(List<String> out, String text, int size, int overlap) {
        int step = Math.max(1, size - overlap);
        for (int start = 0; start < text.length(); start += step) {
            int end = Math.min(text.length(), start + size);
            out.add(text.substring(start, end));
            if (end == text.length()) break;
        }
    }
}
