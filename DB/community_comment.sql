CREATE TABLE community_comment (
    id BIGSERIAL PRIMARY KEY,
    post_id BIGINT NOT NULL REFERENCES community_post(id) ON DELETE CASCADE,
    user_id BIGINT NOT NULL REFERENCES sys_user(id),
    parent_id BIGINT REFERENCES community_comment(id) ON DELETE CASCADE,
    reply_to_user_id BIGINT REFERENCES sys_user(id),
    content TEXT NOT NULL,
    status VARCHAR(32) NOT NULL DEFAULT 'published',
    like_count INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP,
    extra JSONB NOT NULL DEFAULT '{}'::jsonb
);

CREATE INDEX idx_community_comment_post_id ON community_comment(post_id);
CREATE INDEX idx_community_comment_user_id ON community_comment(user_id);
CREATE INDEX idx_community_comment_parent_id ON community_comment(parent_id);
CREATE INDEX idx_community_comment_created_at ON community_comment(created_at);