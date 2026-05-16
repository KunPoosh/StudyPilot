import axios from 'axios';
import { toast } from 'sonner';
import type { Result } from '@/types/api';

const http = axios.create({
  baseURL: '/api',
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' },
});

http.interceptors.request.use((config) => {
  const raw = localStorage.getItem('auth-storage');
  if (raw) {
    try {
      const { state } = JSON.parse(raw);
      if (state?.token) {
        config.headers.Authorization = `Bearer ${state.token}`;
      }
    } catch {
      // ignore parse errors
    }
  }
  return config;
});

http.interceptors.response.use(
  (response) => {
    const result = response.data as Result<unknown>;

    if (result.code !== 0) {
      const msg = result.message || '请求失败';
      toast.error(msg);
      return Promise.reject(new Error(msg));
    }

    return result.data as never;
  },
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('auth-storage');
      window.location.href = '/login';
      toast.error('登录已过期，请重新登录');
    } else if (error.response?.status === 403) {
      toast.error('没有权限执行此操作');
    } else {
      toast.error(error.message || '网络异常');
    }
    return Promise.reject(error);
  },
);

export default http;
