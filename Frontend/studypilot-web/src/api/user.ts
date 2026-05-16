import http from './axios';
import type { PageQuery, PageResult } from '@/types/api';
import type { SysUser, UserCreateDTO, UserUpdateDTO } from '@/types/user';

export function getUsers() {
  return http.get<never, SysUser[]>('/users');
}

export function getUsersPage(query: PageQuery) {
  return http.get<never, PageResult<SysUser>>('/users/page', { params: query });
}

export function getUserById(id: number) {
  return http.get<never, SysUser>(`/users/${id}`);
}

export function createUser(dto: UserCreateDTO) {
  return http.post<never, SysUser>('/users', dto);
}

export function updateUser(id: number, dto: UserUpdateDTO) {
  return http.put<never, SysUser>(`/users/${id}`, dto);
}

export function deleteUser(id: number) {
  return http.delete<never, void>(`/users/${id}`);
}
