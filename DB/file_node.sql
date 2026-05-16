CREATE TABLE file_node (
    id BIGSERIAL PRIMARY KEY,
    parent_id BIGINT REFERENCES file_node(id),
    name VARCHAR(255) NOT NULL,
    node_type VARCHAR(16) NOT NULL,
    storage_bucket VARCHAR(64),
    storage_key VARCHAR(512),
    content_type VARCHAR(128),
    size_bytes BIGINT,
    checksum VARCHAR(128),
    depth INTEGER NOT NULL DEFAULT 0,
    created_by BIGINT REFERENCES sys_user(id),
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP,
    extra JSONB NOT NULL DEFAULT '{}'::jsonb,
    CONSTRAINT chk_file_node_type CHECK (node_type IN ('folder', 'file')),
    CONSTRAINT chk_file_node_storage CHECK (
        (node_type = 'file' AND storage_key IS NOT NULL AND size_bytes IS NOT NULL)
        OR (node_type = 'folder' AND storage_key IS NULL)
    )
);

CREATE INDEX idx_file_node_parent ON file_node(parent_id) WHERE deleted_at IS NULL;
CREATE INDEX idx_file_node_type ON file_node(node_type);
CREATE INDEX idx_file_node_created_by ON file_node(created_by);

-- 同一目录下名字不重复（NULL 视为根目录，统一以 0 兜底）
CREATE UNIQUE INDEX uk_file_node_name_in_parent
    ON file_node (COALESCE(parent_id, 0), name)
    WHERE deleted_at IS NULL;
