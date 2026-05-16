CREATE TABLE course (
    id BIGSERIAL PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    cover_url VARCHAR(512),
    status VARCHAR(32) NOT NULL DEFAULT 'draft',
    created_by BIGINT REFERENCES sys_user(id),
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP,
    extra JSONB NOT NULL DEFAULT '{}'::jsonb
);

COMMENT ON TABLE course IS '课程';
COMMENT ON COLUMN course.title IS '课程名称';
COMMENT ON COLUMN course.description IS '课程介绍';
COMMENT ON COLUMN course.cover_url IS '封面图URL';
COMMENT ON COLUMN course.status IS '状态: draft(草稿), published(已发布), archived(已归档)';
COMMENT ON COLUMN course.created_by IS '创建者';

CREATE INDEX idx_course_status ON course(status);
CREATE INDEX idx_course_created_by ON course(created_by);
CREATE INDEX idx_course_created_at ON course(created_at);
