import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { SysUser, LoginResponse } from '@/types/user';

interface AuthState {
  token: string | null;
  user: SysUser | null;
  isAuthenticated: boolean;

  setAuth: (res: LoginResponse) => void;
  updateUser: (user: SysUser) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      token: null,
      user: null,
      isAuthenticated: false,

      setAuth: (res) =>
        set({
          token: res.token,
          user: {
            id: res.userId,
            username: res.username,
            nickname: res.nickname,
            role: res.role,
          },
          isAuthenticated: true,
        }),

      updateUser: (user) =>
        set({ user }),

      logout: () =>
        set({ token: null, user: null, isAuthenticated: false }),
    }),
    { name: 'auth-storage' },
  ),
);
