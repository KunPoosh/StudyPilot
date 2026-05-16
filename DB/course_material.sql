CREATE TABLE course_material (
    id BIGSERIAL PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    summary TEXT,
    course_name VARCHAR(128),
    category VARCHAR(64),
    source_type VARCHAR(32) NOT NULL DEFAULT 'manual',
    source_url VARCHAR(1024),
    content TEXT NOT NULL,
    tags TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
    status VARCHAR(32) NOT NULL DEFAULT 'draft',
    created_by BIGINT REFERENCES sys_user(id),
    published_at TIMESTAMP,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP,
    extra JSONB NOT NULL DEFAULT '{}'::jsonb
);

CREATE INDEX idx_course_material_course_name ON course_material(course_name);
CREATE INDEX idx_course_material_category ON course_material(category);
CREATE INDEX idx_course_material_status ON course_material(status);
CREATE INDEX idx_course_material_created_by ON course_material(created_by);

