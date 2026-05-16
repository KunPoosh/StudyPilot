CREATE TABLE community_post (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT NOT NULL REFERENCES sys_user(id),
    title VARCHAR(255) NOT NULL,
    content TEXT NOT NULL,
    content_type VARCHAR(32) NOT NULL DEFAULT 'markdown',
    summary TEXT,
    tags TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
    view_count INTEGER NOT NULL DEFAULT 0,
    like_count INTEGER NOT NULL DEFAULT 0,
    comment_count INTEGER NOT NULL DEFAULT 0,
    is_pinned BOOLEAN NOT NULL DEFAULT FALSE,
    status VARCHAR(32) NOT NULL DEFAULT 'published',
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP,
    extra JSONB NOT NULL DEFAULT '{}'::jsonb
);

CREATE INDEX idx_community_post_user_id ON community_post(user_id);
CREATE INDEX idx_community_post_status ON community_post(status);
CREATE INDEX idx_community_post_created_at ON community_post(created_at);
CREATE INDEX idx_community_post_is_pinned ON community_post(is_pinned);