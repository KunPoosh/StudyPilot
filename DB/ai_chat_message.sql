CREATE TABLE ai_chat_message (
    id BIGSERIAL PRIMARY KEY,
    session_id BIGINT NOT NULL REFERENCES ai_chat_session(id) ON DELETE CASCADE,
    user_id BIGINT REFERENCES sys_user(id),
    role VARCHAR(32) NOT NULL,
    content TEXT NOT NULL,
    content_type VARCHAR(32) NOT NULL DEFAULT 'text',
    message_order INTEGER NOT NULL,
    prompt_tokens INTEGER,
    completion_tokens INTEGER,
    total_tokens INTEGER,
    latency_ms INTEGER,
    model_name VARCHAR(128),
    rag_enabled BOOLEAN NOT NULL DEFAULT FALSE,
    source_material_ids BIGINT[] NOT NULL DEFAULT ARRAY[]::BIGINT[],
    status VARCHAR(32) NOT NULL DEFAULT 'success',
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    extra JSONB NOT NULL DEFAULT '{}'::jsonb,
    CONSTRAINT uk_ai_chat_message_order UNIQUE (session_id, message_order)
);

CREATE INDEX idx_ai_chat_message_session_id ON ai_chat_message(session_id);
CREATE INDEX idx_ai_chat_message_user_id ON ai_chat_message(user_id);
CREATE INDEX idx_ai_chat_message_role ON ai_chat_message(role);
CREATE INDEX idx_ai_chat_message_created_at ON ai_chat_message(created_at);