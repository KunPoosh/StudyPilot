import http from './axios';
import type { FileNodeView, BreadcrumbItem, FolderCreateDTO } from '@/types/repo';

export function listRepoChildren(parentId?: number | null) {
  const params = parentId == null ? undefined : { parentId };
  return http.get<never, FileNodeView[]>('/repo/nodes', { params });
}

export function getRepoBreadcrumb(id: number) {
  return http.get<never, BreadcrumbItem[]>(`/repo/nodes/${id}/breadcrumb`);
}

export function createRepoFolder(dto: FolderCreateDTO) {
  return http.post<never, FileNodeView>('/repo/folders', dto);
}

export function uploadRepoFile(parentId: number | null | undefined, file: File) {
  const formData = new FormData();
  if (parentId != null) formData.append('parentId', String(parentId));
  formData.append('file', file);
  return http.post<never, FileNodeView>('/repo/files', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
}

export function deleteRepoNode(id: number) {
  return http.delete<never, void>(`/repo/nodes/${id}`);
}

/**
 * 下载文件：因为 axios 的响应拦截器会按 JSON Result 解包，二进制下载走原生 fetch 绕过。
 */
export async function downloadRepoFile(id: number, filename: string) {
  const raw = localStorage.getItem('auth-storage');
  let token: string | null = null;
  if (raw) {
    try {
      token = JSON.parse(raw)?.state?.token ?? null;
    } catch {
      // ignore
    }
  }
  const resp = await fetch(`/api/repo/files/${id}/download`, {
    headers: token ? { Authorization: `Bearer ${token}` } : undefined,
  });
  if (!resp.ok) {
    let msg = `下载失败 (HTTP ${resp.status})`;
    try {
      const ct = resp.headers.get('content-type') ?? '';
      if (ct.includes('json')) {
        const json = await resp.json();
        if (json?.message) msg = json.message;
      }
    } catch {
      // ignore
    }
    throw new Error(msg);
  }
  const blob = await resp.blob();
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
