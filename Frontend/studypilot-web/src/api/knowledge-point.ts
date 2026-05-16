import http from './axios';
import type { PageQuery, PageResult } from '@/types/api';
import type {
  KnowledgePoint,
  KnowledgePointCreateDTO,
} from '@/types/knowledge-point';

export interface KnowledgePointPageFilter {
  status?: string;
  courseName?: string;
}

export function getKnowledgePointsPage(query: PageQuery, filters?: KnowledgePointPageFilter) {
  return http.get<never, PageResult<KnowledgePoint>>('/knowledge-points/page', {
    params: { ...query, ...filters },
  });
}

export function getKnowledgePointById(id: number) {
  return http.get<never, KnowledgePoint>(`/knowledge-points/${id}`);
}

export function createKnowledgePoint(dto: KnowledgePointCreateDTO) {
  return http.post<never, KnowledgePoint>('/knowledge-points', dto);
}
