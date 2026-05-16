import http from './axios';
import type { CourseUnit, CourseUnitCreateDTO, CourseUnitUpdateDTO } from '@/types/course';

export function getUnitsByCourseId(courseId: number) {
  return http.get<never, CourseUnit[]>('/course-units', { params: { courseId } });
}

export function createUnit(dto: CourseUnitCreateDTO) {
  return http.post<never, CourseUnit>('/course-units', dto);
}

export function updateUnit(id: number, dto: CourseUnitUpdateDTO) {
  return http.put<never, CourseUnit>(`/course-units/${id}`, dto);
}

export function deleteUnit(id: number) {
  return http.delete<never, void>(`/course-units/${id}`);
}
