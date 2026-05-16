CREATE TABLE ai_chat_session (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT NOT NULL REFERENCES sys_user(id),
    title VARCHAR(255),
    chat_mode VARCHAR(32) NOT NULL DEFAULT 'chat',
    status VARCHAR(32) NOT NULL DEFAULT 'active',
    system_prompt TEXT,
    model_name VARCHAR(128),
    last_message_at TIMESTAMP,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    extra JSONB NOT NULL DEFAULT '{}'::jsonb
);

CREATE INDEX idx_ai_chat_session_user_id ON ai_chat_session(user_id);
CREATE INDEX idx_ai_chat_session_chat_mode ON ai_chat_session(chat_mode);
CREATE INDEX idx_ai_chat_session_status ON ai_chat_session(status);