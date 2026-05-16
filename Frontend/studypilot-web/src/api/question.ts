import http from './axios';
import type { PageQuery, PageResult } from '@/types/api';
import type {
  Question,
  QuestionCreateDTO,
  QuestionUpdateDTO,
} from '@/types/question';

export interface QuestionPageFilter {
  type?: string;
  difficulty?: string;
  courseName?: string;
  status?: string;
}

export function getQuestionsPage(query: PageQuery, filters?: QuestionPageFilter) {
  return http.get<never, PageResult<Question>>('/questions/page', {
    params: { ...query, ...filters },
  });
}

export function getQuestionById(id: number) {
  return http.get<never, Question>(`/questions/${id}`);
}

export function createQuestion(dto: QuestionCreateDTO) {
  return http.post<never, Question>('/questions', dto);
}

export function updateQuestion(id: number, dto: QuestionUpdateDTO) {
  return http.put<never, Question>(`/questions/${id}`, dto);
}

export function deleteQuestion(id: number) {
  return http.delete<never, void>(`/questions/${id}`);
}
