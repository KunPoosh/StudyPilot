import http from './axios';
import type { SysUser, LoginDTO, LoginResponse, UserCreateDTO } from '@/types/user';

export function login(dto: LoginDTO) {
  return http.post<never, LoginResponse>('/auth/login', dto);
}

export function register(dto: UserCreateDTO) {
  return http.post<never, SysUser>('/auth/register', dto);
}
