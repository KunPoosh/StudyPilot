CREATE TABLE question (
    id BIGSERIAL PRIMARY KEY,
    type VARCHAR(32) NOT NULL,
    difficulty VARCHAR(32),
    stem TEXT NOT NULL,
    options JSONB,
    answer TEXT NOT NULL,
    explanation TEXT,
    course_name VARCHAR(128),
    category VARCHAR(64),
    tags TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
    status VARCHAR(32) NOT NULL DEFAULT 'published',
    created_by BIGINT REFERENCES sys_user(id),
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP,
    extra JSONB NOT NULL DEFAULT '{}'::jsonb
);

COMMENT ON TABLE question IS '题库';
COMMENT ON COLUMN question.type IS '题目类型: single_choice(单选题), multiple_choice(多选题), fill_blank(填空题), short_answer(简答题)';
COMMENT ON COLUMN question.difficulty IS '难度: easy, medium, hard';
COMMENT ON COLUMN question.stem IS '题干';
COMMENT ON COLUMN question.options IS '选项(选择题), JSON数组格式: [{"label":"A","content":"选项内容"}, ...]';
COMMENT ON COLUMN question.answer IS '答案: 单选题存选项标识如"A", 多选题存"A,B,D", 填空题存答案文本, 简答题存参考答案';
COMMENT ON COLUMN question.explanation IS '解析';
COMMENT ON COLUMN question.course_name IS '所属课程';
COMMENT ON COLUMN question.category IS '分类/章节';
COMMENT ON COLUMN question.tags IS '标签';
COMMENT ON COLUMN question.status IS '状态: published(已发布), draft(草稿), archived(已归档)';
COMMENT ON COLUMN question.created_by IS '创建者';

CREATE INDEX idx_question_type ON question(type);
CREATE INDEX idx_question_difficulty ON question(difficulty);
CREATE INDEX idx_question_course_name ON question(course_name);
CREATE INDEX idx_question_category ON question(category);
CREATE INDEX idx_question_status ON question(status);
CREATE INDEX idx_question_created_by ON question(created_by);
CREATE INDEX idx_question_created_at ON question(created_at);
