import http from './axios';
import type { PageQuery, PageResult } from '@/types/api';
import type {
  CourseMaterial,
  CourseMaterialCreateDTO,
  CourseMaterialUpdateDTO,
} from '@/types/material';

export function getMaterials() {
  return http.get<never, CourseMaterial[]>('/materials');
}

export function getMaterialsPage(query: PageQuery) {
  return http.get<never, PageResult<CourseMaterial>>('/materials/page', { params: query });
}

export function getMaterialById(id: number) {
  return http.get<never, CourseMaterial>(`/materials/${id}`);
}

export function createMaterial(dto: CourseMaterialCreateDTO) {
  return http.post<never, CourseMaterial>('/materials', dto);
}

export function updateMaterial(id: number, dto: CourseMaterialUpdateDTO) {
  return http.put<never, CourseMaterial>(`/materials/${id}`, dto);
}

export function deleteMaterial(id: number) {
  return http.delete<never, void>(`/materials/${id}`);
}
