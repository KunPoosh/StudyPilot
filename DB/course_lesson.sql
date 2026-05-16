CREATE TABLE course_lesson (
    id BIGSERIAL PRIMARY KEY,
    unit_id BIGINT NOT NULL REFERENCES course_unit(id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    content TEXT,
    question_ids BIGINT[] NOT NULL DEFAULT ARRAY[]::BIGINT[],
    knowledge_point_ids BIGINT[] NOT NULL DEFAULT ARRAY[]::BIGINT[],
    sort_order INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    extra JSONB NOT NULL DEFAULT '{}'::jsonb
);

COMMENT ON TABLE course_lesson IS '课时';
COMMENT ON COLUMN course_lesson.unit_id IS '所属单元ID';
COMMENT ON COLUMN course_lesson.title IS '课时标题';
COMMENT ON COLUMN course_lesson.content IS '课时正文内容';
COMMENT ON COLUMN course_lesson.question_ids IS '题目ID数组(练习用, 不记录作答)';
COMMENT ON COLUMN course_lesson.knowledge_point_ids IS '知识点ID数组';
COMMENT ON COLUMN course_lesson.sort_order IS '排序序号';

CREATE INDEX idx_course_lesson_unit_id ON course_lesson(unit_id);
CREATE INDEX idx_course_lesson_sort_order ON course_lesson(unit_id, sort_order);
