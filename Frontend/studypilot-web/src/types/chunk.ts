export interface MaterialChunk {
  id: number;
  materialId?: number;
  chunkIndex?: number;
  content?: string;
  tokenCount?: number;
  keywords?: string[];
  embeddingModel?: string;
  embeddingVectorId?: string;
  createdAt?: string;
  updatedAt?: string;
  extra?: Record<string, unknown>;
}

export interface MaterialChunkCreateDTO {
  materialId: number;
  chunkIndex: number;
  content: string;
  tokenCount?: number;
  keywords?: string[];
  embeddingModel?: string;
  embeddingVectorId?: string;
}

export interface MaterialChunkUpdateDTO {
  content?: string;
  tokenCount?: number;
  keywords?: string[];
  embeddingModel?: string;
  embeddingVectorId?: string;
}
