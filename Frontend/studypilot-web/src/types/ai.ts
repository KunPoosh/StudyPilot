export interface AiChatSession {
  id: number;
  userId?: number;
  title?: string;
  chatMode?: string;
  status?: string;
  systemPrompt?: string;
  modelName?: string;
  lastMessageAt?: string;
  createdAt?: string;
  updatedAt?: string;
  extra?: Record<string, unknown>;
}

export interface AiChatSessionCreateDTO {
  title?: string;
  chatMode?: string;
  systemPrompt?: string;
  modelName?: string;
}

export interface AiChatSessionUpdateDTO {
  title?: string;
  status?: string;
  systemPrompt?: string;
  modelName?: string;
}

export interface AiChatMessage {
  id: number;
  sessionId?: number;
  userId?: number;
  role?: string;
  content?: string;
  contentType?: string;
  messageOrder?: number;
  promptTokens?: number;
  completionTokens?: number;
  totalTokens?: number;
  latencyMs?: number;
  modelName?: string;
  ragEnabled?: boolean;
  sourceMaterialIds?: number[];
  status?: string;
  createdAt?: string;
  updatedAt?: string;
  extra?: Record<string, unknown>;
}

export interface AiChatMessageCreateDTO {
  sessionId: number;
  role: string;
  content: string;
  messageOrder: number;
  contentType?: string;
  promptTokens?: number;
  completionTokens?: number;
  totalTokens?: number;
  latencyMs?: number;
  modelName?: string;
  ragEnabled?: boolean;
  sourceMaterialIds?: number[];
}

// ── 大模型对话 ──

export interface AiChatRequest {
  sessionId?: number;
  content: string;
  /** 仅新建会话时生效，老会话沿用其原有 chat_mode */
  chatMode?: 'chat' | 'rag';
}

export interface AiChatResponse {
  sessionId: number;
  userMessageId: number;
  assistantMessageId: number;
  content: string;
  promptTokens?: number;
  completionTokens?: number;
  totalTokens?: number;
  latencyMs?: number;
  model?: string;
}

/** SSE 流事件类型 */
export type AiStreamEvent =
  | { type: 'start'; sessionId: number; userMessageId: number; sourceMaterialIds?: number[] }
  | { type: 'delta'; content: string }
  | {
      type: 'done';
      sessionId: number;
      assistantMessageId: number;
      promptTokens?: number;
      completionTokens?: number;
      totalTokens?: number;
      latencyMs?: number;
      model?: string;
      sourceMaterialIds?: number[];
    }
  | { type: 'error'; message: string };

export interface AiChatMessageUpdateDTO {
  content?: string;
  status?: string;
  promptTokens?: number;
  completionTokens?: number;
  totalTokens?: number;
  latencyMs?: number;
  sourceMaterialIds?: number[];
}
