import http from './axios';
import type { PageQuery, PageResult } from '@/types/api';
import type { Course, CourseCreateDTO } from '@/types/course';

export interface CoursePageFilter {
  status?: string;
}

export function getCoursesPage(query: PageQuery, filters?: CoursePageFilter) {
  return http.get<never, PageResult<Course>>('/courses/page', {
    params: { ...query, ...filters },
  });
}

export function getCourseById(id: number) {
  return http.get<never, Course>(`/courses/${id}`);
}

export function createCourse(dto: CourseCreateDTO) {
  return http.post<never, Course>('/courses', dto);
}

export function deleteCourse(id: number) {
  return http.delete<never, void>(`/courses/${id}`);
}
