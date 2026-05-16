import http from './axios';
import type { PageQuery, PageResult } from '@/types/api';
import type {
  AiChatSession,
  AiChatSessionCreateDTO,
  AiChatSessionUpdateDTO,
  AiChatMessage,
  AiChatMessageCreateDTO,
  AiChatMessageUpdateDTO,
  AiChatRequest,
  AiChatResponse,
  AiStreamEvent,
} from '@/types/ai';

// ── 会话 ──

export function getChatSessions() {
  return http.get<never, AiChatSession[]>('/chat-sessions');
}

export function getChatSessionsPage(query: PageQuery) {
  return http.get<never, PageResult<AiChatSession>>('/chat-sessions/page', { params: query });
}

export function getChatSessionsByUserId(userId: number) {
  return http.get<never, AiChatSession[]>(`/chat-sessions/user/${userId}`);
}

export function getChatSessionById(id: number) {
  return http.get<never, AiChatSession>(`/chat-sessions/${id}`);
}

export function createChatSession(dto: AiChatSessionCreateDTO) {
  return http.post<never, AiChatSession>('/chat-sessions', dto);
}

export function updateChatSession(id: number, dto: AiChatSessionUpdateDTO) {
  return http.put<never, AiChatSession>(`/chat-sessions/${id}`, dto);
}

export function deleteChatSession(id: number) {
  return http.delete<never, void>(`/chat-sessions/${id}`);
}

// ── 消息 ──

export function getChatMessages() {
  return http.get<never, AiChatMessage[]>('/chat-messages');
}

export function getChatMessagesPage(query: PageQuery) {
  return http.get<never, PageResult<AiChatMessage>>('/chat-messages/page', { params: query });
}

export function getChatMessagesBySessionId(sessionId: number) {
  return http.get<never, AiChatMessage[]>(`/chat-messages/session/${sessionId}`);
}

export function getChatMessageById(id: number) {
  return http.get<never, AiChatMessage>(`/chat-messages/${id}`);
}

export function createChatMessage(dto: AiChatMessageCreateDTO) {
  return http.post<never, AiChatMessage>('/chat-messages', dto);
}

export function updateChatMessage(id: number, dto: AiChatMessageUpdateDTO) {
  return http.put<never, AiChatMessage>(`/chat-messages/${id}`, dto);
}

export function deleteChatMessage(id: number) {
  return http.delete<never, void>(`/chat-messages/${id}`);
}

// ── 大模型对话 ──

/** 同步对话：一次性返回完整回复 */
export function aiChat(req: AiChatRequest) {
  return http.post<never, AiChatResponse>('/ai/chat', req);
}

function readToken(): string | null {
  const raw = localStorage.getItem('auth-storage');
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw);
    return parsed?.state?.token ?? null;
  } catch {
    return null;
  }
}

/**
 * SSE 流式对话。回调形式驱动。
 * 返回 { abort } 用于中断流。
 */
export function aiChatStream(
  req: AiChatRequest,
  handlers: {
    onEvent: (event: AiStreamEvent) => void;
    onClose?: () => void;
    onError?: (err: unknown) => void;
  },
): { abort: () => void } {
  const controller = new AbortController();
  const token = readToken();

  (async () => {
    try {
      const resp = await fetch('/api/ai/chat/stream', {
        method: 'POST',
        signal: controller.signal,
        headers: {
          'Content-Type': 'application/json',
          Accept: 'text/event-stream',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify(req),
      });

      if (!resp.ok || !resp.body) {
        const text = await resp.text().catch(() => '');
        throw new Error(`HTTP ${resp.status} ${text}`);
      }

      const reader = resp.body.getReader();
      const decoder = new TextDecoder('utf-8');
      let buffer = '';

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });

        // SSE 以 \n\n 分隔事件块
        let idx;
        while ((idx = buffer.indexOf('\n\n')) >= 0) {
          const block = buffer.slice(0, idx);
          buffer = buffer.slice(idx + 2);
          const ev = parseSseBlock(block);
          if (ev) handlers.onEvent(ev);
        }
      }
      if (buffer.trim().length) {
        const ev = parseSseBlock(buffer);
        if (ev) handlers.onEvent(ev);
      }
      handlers.onClose?.();
    } catch (err) {
      if ((err as Error)?.name === 'AbortError') {
        handlers.onClose?.();
        return;
      }
      handlers.onError?.(err);
    }
  })();

  return { abort: () => controller.abort() };
}

function parseSseBlock(block: string): AiStreamEvent | null {
  let event = 'message';
  let data = '';
  for (const line of block.split('\n')) {
    if (line.startsWith('event:')) event = line.slice(6).trim();
    else if (line.startsWith('data:')) data += line.slice(5).trim();
  }
  if (!data) return null;
  try {
    const payload = JSON.parse(data);
    return { type: event, ...payload } as AiStreamEvent;
  } catch {
    return null;
  }
}
