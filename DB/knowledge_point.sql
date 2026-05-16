CREATE TABLE knowledge_point (
    id BIGSERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    content TEXT NOT NULL,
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

COMMENT ON TABLE knowledge_point IS '知识点';
COMMENT ON COLUMN knowledge_point.name IS '知识点名称';
COMMENT ON COLUMN knowledge_point.content IS '知识点内容';
COMMENT ON COLUMN knowledge_point.course_name IS '所属课程名(可选, 便于分类)';
COMMENT ON COLUMN knowledge_point.category IS '分类';
COMMENT ON COLUMN knowledge_point.tags IS '标签';
COMMENT ON COLUMN knowledge_point.status IS '状态: published(已发布), draft(草稿), archived(已归档)';
COMMENT ON COLUMN knowledge_point.created_by IS '创建者';

CREATE INDEX idx_knowledge_point_course_name ON knowledge_point(course_name);
CREATE INDEX idx_knowledge_point_category ON knowledge_point(category);
CREATE INDEX idx_knowledge_point_status ON knowledge_point(status);
CREATE INDEX idx_knowledge_point_created_by ON knowledge_point(created_by);
CREATE INDEX idx_knowledge_point_created_at ON knowledge_point(created_at);
