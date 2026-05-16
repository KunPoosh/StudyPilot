import http from './axios';
import type { PageQuery, PageResult } from '@/types/api';
import type { Assignment, AssignmentCreateDTO } from '@/types/assignment';

export interface AssignmentPageFilter {
  status?: string;
  courseName?: string;
  courseId?: number;
}

export function getAssignmentsPage(query: PageQuery, filters?: AssignmentPageFilter) {
  return http.get<never, PageResult<Assignment>>('/assignments/page', {
    params: { ...query, ...filters },
  });
}

export function getAssignmentById(id: number) {
  return http.get<never, Assignment>(`/assignments/${id}`);
}

export function createAssignment(dto: AssignmentCreateDTO) {
  return http.post<never, Assignment>('/assignments', dto);
}

export function deleteAssignment(id: number) {
  return http.delete<never, void>(`/assignments/${id}`);
}
