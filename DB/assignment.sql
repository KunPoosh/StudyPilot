CREATE TABLE assignment (
    id BIGSERIAL PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    course_name VARCHAR(128),
    question_ids BIGINT[] NOT NULL DEFAULT ARRAY[]::BIGINT[],
    start_time TIMESTAMP,
    deadline TIMESTAMP,
    total_score INTEGER,
    status VARCHAR(32) NOT NULL DEFAULT 'draft',
    created_by BIGINT REFERENCES sys_user(id),
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP,
    extra JSONB NOT NULL DEFAULT '{}'::jsonb
);

COMMENT ON TABLE assignment IS '作业';
COMMENT ON COLUMN assignment.title IS '作业标题';
COMMENT ON COLUMN assignment.description IS '作业说明/描述';
COMMENT ON COLUMN assignment.course_name IS '所属课程';
COMMENT ON COLUMN assignment.question_ids IS '题目ID数组, 有序';
COMMENT ON COLUMN assignment.start_time IS '开始时间';
COMMENT ON COLUMN assignment.deadline IS '截止时间';
COMMENT ON COLUMN assignment.total_score IS '总分';
COMMENT ON COLUMN assignment.status IS '状态: draft(草稿), published(已发布), closed(已关闭)';
COMMENT ON COLUMN assignment.created_by IS '创建者(老师/管理员)';

CREATE INDEX idx_assignment_course_name ON assignment(course_name);
CREATE INDEX idx_assignment_status ON assignment(status);
CREATE INDEX idx_assignment_created_by ON assignment(created_by);
CREATE INDEX idx_assignment_deadline ON assignment(deadline);
CREATE INDEX idx_assignment_created_at ON assignment(created_at);
