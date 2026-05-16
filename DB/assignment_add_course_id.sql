-- 需在 course 表创建后执行
ALTER TABLE assignment ADD COLUMN course_id BIGINT REFERENCES course(id);
COMMENT ON COLUMN assignment.course_id IS '关联课程ID';
CREATE INDEX idx_assignment_course_id ON assignment(course_id);
