import http from './axios';
import type { PageQuery, PageResult } from '@/types/api';
import type {
  CommunityComment,
  CommunityCommentCreateDTO,
  CommunityCommentUpdateDTO,
} from '@/types/community';

export function getComments() {
  return http.get<never, CommunityComment[]>('/comments');
}

export function getCommentsPage(query: PageQuery) {
  return http.get<never, PageResult<CommunityComment>>('/comments/page', { params: query });
}

export function getCommentsByPostId(postId: number) {
  return http.get<never, CommunityComment[]>(`/comments/post/${postId}`);
}

export function getCommentById(id: number) {
  return http.get<never, CommunityComment>(`/comments/${id}`);
}

export function createComment(dto: CommunityCommentCreateDTO) {
  return http.post<never, CommunityComment>('/comments', dto);
}

export function updateComment(id: number, dto: CommunityCommentUpdateDTO) {
  return http.put<never, CommunityComment>(`/comments/${id}`, dto);
}

export function deleteComment(id: number) {
  return http.delete<never, void>(`/comments/${id}`);
}
