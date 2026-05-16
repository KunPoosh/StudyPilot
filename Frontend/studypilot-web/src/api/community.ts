import http from './axios';
import type { PageQuery, PageResult } from '@/types/api';
import type {
  CommunityPost,
  CommunityPostCreateDTO,
  CommunityPostUpdateDTO,
} from '@/types/community';

export function getPosts() {
  return http.get<never, CommunityPost[]>('/posts');
}

export function getPostsPage(query: PageQuery) {
  return http.get<never, PageResult<CommunityPost>>('/posts/page', { params: query });
}

export function getPostById(id: number) {
  return http.get<never, CommunityPost>(`/posts/${id}`);
}

export function createPost(dto: CommunityPostCreateDTO) {
  return http.post<never, CommunityPost>('/posts', dto);
}

export function updatePost(id: number, dto: CommunityPostUpdateDTO) {
  return http.put<never, CommunityPost>(`/posts/${id}`, dto);
}

export function deletePost(id: number) {
  return http.delete<never, void>(`/posts/${id}`);
}
