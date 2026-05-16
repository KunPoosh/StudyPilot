CREATE TABLE material_chunk (
    id BIGSERIAL PRIMARY KEY,
    material_id BIGINT NOT NULL REFERENCES course_material(id) ON DELETE CASCADE,
    chunk_index INTEGER NOT NULL,
    content TEXT NOT NULL,
    token_count INTEGER,
    keywords TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
    embedding_model VARCHAR(128),
    embedding_vector_id VARCHAR(128),
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    extra JSONB NOT NULL DEFAULT '{}'::jsonb,
    CONSTRAINT uk_material_chunk UNIQUE (material_id, chunk_index)
);

CREATE INDEX idx_material_chunk_material_id ON material_chunk(material_id);