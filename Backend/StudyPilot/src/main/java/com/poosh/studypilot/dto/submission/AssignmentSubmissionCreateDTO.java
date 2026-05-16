package com.poosh.studypilot.dto.submission;

import io.swagger.v3.oas.annotations.media.Schema;

import jakarta.validation.constraints.NotNull;

import lombok.Data;

import java.util.List;
import java.util.Map;

@Data
@Schema(description = "作业提交创建参数")
public class AssignmentSubmissionCreateDTO {

    @NotNull(message = "作业ID不能为空")
    @Schema(description = "关联作业ID")
    private Long assignmentId;

    @NotNull(message = "用户ID不能为空")
    @Schema(description = "作答用户ID")
    private Long userId;

    @Schema(description = "作答详情, JSON数组: [{\"questionId\":1,\"answer\":\"A\"}, ...]")
    private List<Map<String, Object>> answers;
}
