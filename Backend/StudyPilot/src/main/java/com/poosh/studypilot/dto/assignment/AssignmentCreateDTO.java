package com.poosh.studypilot.dto.assignment;

import io.swagger.v3.oas.annotations.media.Schema;

import jakarta.validation.constraints.NotBlank;

import lombok.Data;

import java.time.LocalDateTime;
import java.util.List;

@Data
@Schema(description = "作业创建参数")
public class AssignmentCreateDTO {

    @NotBlank(message = "作业标题不能为空")
    @Schema(description = "作业标题", example = "第一章课后练习")
    private String title;

    @Schema(description = "作业说明/描述")
    private String description;

    @Schema(description = "关联课程ID")
    private Long courseId;

    @Schema(description = "所属课程", example = "软件测试")
    private String courseName;

    @Schema(description = "题目ID数组")
    private List<Long> questionIds;

    @Schema(description = "开始时间")
    private LocalDateTime startTime;

    @Schema(description = "截止时间")
    private LocalDateTime deadline;

    @Schema(description = "总分")
    private Integer totalScore;

    @Schema(description = "创建者ID")
    private Long createdBy;
}
