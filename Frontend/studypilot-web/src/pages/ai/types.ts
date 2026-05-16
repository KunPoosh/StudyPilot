export type ChatMessageStatus = 'success' | 'streaming' | 'failed';

export interface ChatUiMessage {
  /** 客户端唯一 ID（持久化前用），保证 React key 稳定 */
  localId: string;
  /** 后端消息 ID（落库后才有） */
  serverId?: number;
  role: 'user' | 'assistant' | 'system';
  content: string;
  status: ChatMessageStatus;
  /** RAG 命中的资料 ID，按引用角标顺序（[i] 对应 sourceMaterialIds[i-1]） */
  sourceMaterialIds?: number[];
}
