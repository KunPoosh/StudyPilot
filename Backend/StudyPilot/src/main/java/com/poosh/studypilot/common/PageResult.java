package com.poosh.studypilot.common;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.data.domain.Page;

import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class PageResult<T> {

    private List<T> records;
    private long total;
    private int page;
    private int size;
    private int totalPages;

    public static <T> PageResult<T> from(Page<T> pageData) {
        return new PageResult<>(
                pageData.getContent(),
                pageData.getTotalElements(),
                pageData.getNumber(),
                pageData.getSize(),
                pageData.getTotalPages()
        );
    }
}