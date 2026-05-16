import http from './axios';
import type {
  AssignmentSubmission,
  AssignmentSubmissionCreateDTO,
  AssignmentSubmissionUpdateDTO,
} from '@/types/assignment';

export function getSubmissionsByAssignment(assignmentId: number) {
  return http.get<never, AssignmentSubmission[]>('/submissions', {
    params: { assignmentId },
  });
}

export function getSubmissionById(id: number) {
  return http.get<never, AssignmentSubmission>(`/submissions/${id}`);
}

export function getSubmissionByUser(assignmentId: number, userId: number) {
  return http.get<never, AssignmentSubmission>('/submissions/by-user', {
    params: { assignmentId, userId },
  });
}

export function createSubmission(dto: AssignmentSubmissionCreateDTO) {
  return http.post<never, AssignmentSubmission>('/submissions', dto);
}

export function updateSubmission(id: number, dto: AssignmentSubmissionUpdateDTO) {
  return http.put<never, AssignmentSubmission>(`/submissions/${id}`, dto);
}
