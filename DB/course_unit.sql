CREATE TABLE course_unit (
    id BIGSERIAL PRIMARY KEY,
    course_id BIGINT NOT NULL REFERENCES course(id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    sort_order INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    extra JSONB NOT NULL DEFAULT '{}'::jsonb
);

COMMENT ON TABLE course_unit IS '课程单元';
COMMENT ON COLUMN course_unit.course_id IS '所属课程ID';
COMMENT ON COLUMN course_unit.title IS '单元名称';
COMMENT ON COLUMN course_unit.description IS '单元描述';
COMMENT ON COLUMN course_unit.sort_order IS '排序序号';

CREATE INDEX idx_course_unit_course_id ON course_unit(course_id);
CREATE INDEX idx_course_unit_sort_order ON course_unit(course_id, sort_order);
