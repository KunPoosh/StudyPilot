package com.poosh.studypilot.dto.submission;

import io.swagger.v3.oas.annotations.media.Schema;

import lombok.Data;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

@Data
@Schema(description = "作业提交更新参数")
public class AssignmentSubmissionUpdateDTO {

    @Schema(description = "作答详情, JSON数组: [{\"questionId\":1,\"answer\":\"A\",\"score\":10,\"correct\":true}, ...]")
    private List<Map<String, Object>> answers;

    @Schema(description = "总得分")
    private Integer totalScore;

    @Schema(description = "状态: in_progress, submitted, graded", example = "submitted")
    private String status;

    @Schema(description = "提交时间")
    private LocalDateTime submittedAt;
}
