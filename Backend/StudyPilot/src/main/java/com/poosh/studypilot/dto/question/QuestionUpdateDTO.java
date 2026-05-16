package com.poosh.studypilot.dto.question;

import io.swagger.v3.oas.annotations.media.Schema;

import lombok.Data;

import java.util.List;
import java.util.Map;

@Data
@Schema(description = "题目更新参数")
public class QuestionUpdateDTO {

    @Schema(description = "题目类型: single_choice, multiple_choice, fill_blank, short_answer", example = "single_choice")
    private String type;

    @Schema(description = "难度: easy, medium, hard", example = "medium")
    private String difficulty;

    @Schema(description = "题干")
    private String stem;

    @Schema(description = "选项(选择题), JSON数组格式: [{\"label\":\"A\",\"content\":\"选项内容\"}, ...]")
    private List<Map<String, String>> options;

    @Schema(description = "答案")
    private String answer;

    @Schema(description = "解析")
    private String explanation;

    @Schema(description = "所属课程", example = "软件测试")
    private String courseName;

    @Schema(description = "分类/章节", example = "单元测试")
    private String category;

    @Schema(description = "标签")
    private List<String> tags;

    @Schema(description = "状态: published, draft, archived", example = "published")
    private String status;
}
