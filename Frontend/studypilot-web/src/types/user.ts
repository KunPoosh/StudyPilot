export interface SysUser {
  id: number;
  username: string;
  nickname?: string;
  email?: string;
  phone?: string;
  avatarUrl?: string;
  role?: string;
  status?: string;
  bio?: string;
  lastLoginAt?: string;
  createdAt?: string;
  updatedAt?: string;
  deletedAt?: string;
  extra?: Record<string, unknown>;
}

export interface UserCreateDTO {
  username: string;
  password: string;
  nickname?: string;
  email?: string;
  phone?: string;
  role?: string;
}

export interface UserUpdateDTO {
  nickname?: string;
  email?: string;
  phone?: string;
  avatarUrl?: string;
  role?: string;
  status?: string;
  bio?: string;
}

export interface LoginDTO {
  username: string;
  password: string;
}

export interface LoginResponse {
  token: string;
  userId: number;
  username: string;
  nickname: string;
  role: string;
}
