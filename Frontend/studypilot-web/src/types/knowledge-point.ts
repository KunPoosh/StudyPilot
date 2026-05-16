export type KnowledgePointStatus = 'published' | 'draft' | 'archived';

export interface KnowledgePoint {
  id: number;
  name: string;
  content: string;
  courseName?: string;
  category?: string;
  tags?: string[];
  status?: KnowledgePointStatus;
  createdBy?: number;
  createdAt?: string;
  updatedAt?: string;
  deletedAt?: string;
  extra?: Record<string, unknown>;
}

export interface KnowledgePointCreateDTO {
  name: string;
  content: string;
  courseName?: string;
  category?: string;
  tags?: string[];
  createdBy?: number;
}

export interface KnowledgePointUpdateDTO {
  name?: string;
  content?: string;
  courseName?: string;
  category?: string;
  tags?: string[];
  status?: string;
}

export const KP_STATUS_MAP: Record<KnowledgePointStatus, string> = {
  published: '已发布',
  draft: '草稿',
  archived: '已归档',
};
