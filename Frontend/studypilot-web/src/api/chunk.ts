import http from './axios';
import type { PageQuery, PageResult } from '@/types/api';
import type {
  MaterialChunk,
  MaterialChunkCreateDTO,
  MaterialChunkUpdateDTO,
} from '@/types/chunk';

export function getChunks() {
  return http.get<never, MaterialChunk[]>('/chunks');
}

export function getChunksPage(query: PageQuery) {
  return http.get<never, PageResult<MaterialChunk>>('/chunks/page', { params: query });
}

export function getChunksByMaterialId(materialId: number) {
  return http.get<never, MaterialChunk[]>(`/chunks/material/${materialId}`);
}

export function getChunkById(id: number) {
  return http.get<never, MaterialChunk>(`/chunks/${id}`);
}

export function createChunk(dto: MaterialChunkCreateDTO) {
  return http.post<never, MaterialChunk>('/chunks', dto);
}

export function updateChunk(id: number, dto: MaterialChunkUpdateDTO) {
  return http.put<never, MaterialChunk>(`/chunks/${id}`, dto);
}

export function deleteChunk(id: number) {
  return http.delete<never, void>(`/chunks/${id}`);
}
