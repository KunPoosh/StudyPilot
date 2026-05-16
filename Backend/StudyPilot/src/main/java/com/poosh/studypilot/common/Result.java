package com.poosh.studypilot.common;

import io.swagger.v3.oas.annotations.media.Schema;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Schema(description = "统一接口返回结构")
public class Result<T> {

    @Schema(description = "返回码", example = "0")
    private Integer code;

    @Schema(description = "提示信息", example = "success")
    private String message;

    @Schema(description = "返回数据")
    private T data;

    public static <T> Result<T> success() {
        return new Result<>(0, "success", null);
    }

    public static <T> Result<T> success(T data) {
        return new Result<>(0, "success", data);
    }

    // 原来的
    public static <T> Result<T> fail(String message) {
        return new Result<>(-1, message, null);
    }

    // 新增这个
    public static <T> Result<T> fail(Integer code, String message) {
        return new Result<>(code, message, null);
    }
}