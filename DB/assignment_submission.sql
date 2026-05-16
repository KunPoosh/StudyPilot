CREATE TABLE assignment_submission (
    id BIGSERIAL PRIMARY KEY,
    assignment_id BIGINT NOT NULL REFERENCES assignment(id) ON DELETE CASCADE,
    user_id BIGINT NOT NULL REFERENCES sys_user(id),
    answers JSONB NOT NULL DEFAULT '[]'::jsonb,
    total_score INTEGER,
    status VARCHAR(32) NOT NULL DEFAULT 'in_progress',
    submitted_at TIMESTAMP,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    extra JSONB NOT NULL DEFAULT '{}'::jsonb
);

COMMENT ON TABLE assignment_submission IS '作业提交记录';
COMMENT ON COLUMN assignment_submission.assignment_id IS '关联作业ID';
COMMENT ON COLUMN assignment_submission.user_id IS '作答用户ID';
COMMENT ON COLUMN assignment_submission.answers IS '作答详情, JSON数组格式: [{"questionId":1,"answer":"A","score":10,"correct":true}, ...]';
COMMENT ON COLUMN assignment_submission.total_score IS '总得分(批改后填入)';
COMMENT ON COLUMN assignment_submission.status IS '状态: in_progress(作答中), submitted(已提交), graded(已批改)';
COMMENT ON COLUMN assignment_submission.submitted_at IS '提交时间';

CREATE UNIQUE INDEX uk_submission_assignment_user ON assignment_submission(assignment_id, user_id);
CREATE INDEX idx_submission_assignment_id ON assignment_submission(assignment_id);
CREATE INDEX idx_submission_user_id ON assignment_submission(user_id);
CREATE INDEX idx_submission_status ON assignment_submission(status);
CREATE INDEX idx_submission_submitted_at ON assignment_submission(submitted_at);
