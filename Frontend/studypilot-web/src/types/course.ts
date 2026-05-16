export type CourseStatus = 'draft' | 'published' | 'archived';

export const COURSE_STATUS_MAP: Record<CourseStatus, string> = {
  draft: '草稿',
  published: '已发布',
  archived: '已归档',
};

export interface Course {
  id: number;
  title: string;
  description?: string;
  coverUrl?: string;
  status?: CourseStatus;
  createdBy?: number;
  createdAt?: string;
  updatedAt?: string;
  deletedAt?: string;
  extra?: Record<string, unknown>;
}

export interface CourseCreateDTO {
  title: string;
  description?: string;
  coverUrl?: string;
  createdBy?: number;
}

export interface CourseUpdateDTO {
  title?: string;
  description?: string;
  coverUrl?: string;
  status?: string;
}

export interface CourseUnit {
  id: number;
  courseId: number;
  title: string;
  description?: string;
  sortOrder?: number;
  createdAt?: string;
  updatedAt?: string;
  extra?: Record<string, unknown>;
}

export interface CourseUnitCreateDTO {
  courseId: number;
  title: string;
  description?: string;
  sortOrder?: number;
}

export interface CourseUnitUpdateDTO {
  title?: string;
  description?: string;
  sortOrder?: number;
}

export interface CourseLesson {
  id: number;
  unitId: number;
  title: string;
  content?: string;
  questionIds?: number[];
  knowledgePointIds?: number[];
  sortOrder?: number;
  createdAt?: string;
  updatedAt?: string;
  extra?: Record<string, unknown>;
}

export interface CourseLessonCreateDTO {
  unitId: number;
  title: string;
  content?: string;
  questionIds?: number[];
  knowledgePointIds?: number[];
  sortOrder?: number;
}

export interface CourseLessonUpdateDTO {
  title?: string;
  content?: string;
  questionIds?: number[];
  knowledgePointIds?: number[];
  sortOrder?: number;
}
