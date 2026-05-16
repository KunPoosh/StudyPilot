import http from './axios';
import type { CourseLesson, CourseLessonCreateDTO, CourseLessonUpdateDTO } from '@/types/course';

export function getLessonsByUnitId(unitId: number) {
  return http.get<never, CourseLesson[]>('/course-lessons', { params: { unitId } });
}

export function createLesson(dto: CourseLessonCreateDTO) {
  return http.post<never, CourseLesson>('/course-lessons', dto);
}

export function updateLesson(id: number, dto: CourseLessonUpdateDTO) {
  return http.put<never, CourseLesson>(`/course-lessons/${id}`, dto);
}

export function deleteLesson(id: number) {
  return http.delete<never, void>(`/course-lessons/${id}`);
}
