import { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { aiChatStream, getChatMessagesBySessionId, getChatSessionById } from '@/api/ai';
import { useAuthStore } from '@/store/auth-store';
import type { AiChatMessage } from '@/types/ai';
import { SessionSidebar } from './components/SessionSidebar';
import { MessageList } from './components/MessageList';
import { ChatInput, type ChatMode } from './components/ChatInput';
import { WelcomeCard } from './components/WelcomeCard';
import type { ChatUiMessage } from './types';

function makeLocalId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function toUi(m: AiChatMessage): ChatUiMessage {
  return {
    localId: `srv-${m.id}`,
    serverId: m.id,
    role: (m.role as ChatUiMessage['role']) ?? 'assistant',
    content: m.content ?? '',
    status: (m.status === 'failed' ? 'failed' : 'success') as ChatUiMessage['status'],
    sourceMaterialIds: m.sourceMaterialIds,
  };
}

export default function AiChatPage() {
  // 用 splat 路由：'/ai-chat/*' 同时匹配无参和带 sessionId 两种 URL，
  // 这样在两者之间切换时组件不会被 React Router 卸载重挂。
  const params = useParams<{ '*': string }>();
  const splat = params['*'] ?? '';
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const userId = useAuthStore((s) => s.user?.id);

  const sessionId = /^\d+$/.test(splat) ? Number(splat) : undefined;
  const [messages, setMessages] = useState<ChatUiMessage[]>([]);
  const [isStreaming, setIsStreaming] = useState(false);
  // 新建会话时使用；已有会话时由 useQuery 拉到的 session.chatMode 覆盖
  const [chatMode, setChatMode] = useState<ChatMode>('chat');
  const streamRef = useRef<{ abort: () => void } | null>(null);
  const assistantLocalIdRef = useRef<string | null>(null);
  /**
   * 标记当前 sessionId 的本地 messages 已接管，不再被 useQuery 拉到的 history 覆盖。
   * 两种情况会被设置：
   *  - 'start' 事件中拿到新建会话 id（流式过程中本地是权威）
   *  - 切换到一个已有会话且 history 首次灌入完成
   */
  const seededRef = useRef<number | null>(null);

  // 切换会话：拉取历史
  const { data: history } = useQuery({
    queryKey: ['ai-messages', sessionId],
    queryFn: () => getChatMessagesBySessionId(sessionId as number),
    enabled: !!sessionId,
  });

  // 拉取当前会话详情，用于读取并锁定 chatMode
  const { data: sessionDetail } = useQuery({
    queryKey: ['ai-session', sessionId],
    queryFn: () => getChatSessionById(sessionId as number),
    enabled: !!sessionId,
  });

  // 已有会话：把模式同步成会话的 chat_mode；无会话：不动用户的选择
  useEffect(() => {
    if (sessionDetail?.chatMode === 'rag' || sessionDetail?.chatMode === 'chat') {
      setChatMode(sessionDetail.chatMode);
    }
  }, [sessionDetail?.chatMode]);

  // 切换会话/历史加载完成时把后端历史灌入本地可编辑消息列表。
  // 流式过程中我们会反复 mutate messages，不能纯当 derived state，所以这里允许 setState in effect。
  useEffect(() => {
    if (!sessionId) {
      if (seededRef.current !== null) {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setMessages([]);
      }
      seededRef.current = null;
      return;
    }
    // 已被本地接管（流式新建 / 已经灌过历史）则不再覆盖
    if (seededRef.current === sessionId) return;
    if (history) {
      setMessages(history.map(toUi));
      seededRef.current = sessionId;
    }
  }, [sessionId, history]);

  // 仅在组件真正卸载时中断流。
  // 注意不要把 sessionId 加到依赖里 —— 否则首次发消息时 sessionId
  // 从 undefined 切到新建的会话 id 会触发 cleanup，把刚开始的流 abort 掉。
  useEffect(() => {
    return () => {
      streamRef.current?.abort();
      streamRef.current = null;
    };
  }, []);

  const handleSelect = (id: number) => {
    if (isStreaming) return;
    if (id === sessionId) return;
    navigate(`/ai-chat/${id}`);
  };

  const handleNew = () => {
    if (isStreaming) return;
    navigate('/ai-chat');
    setMessages([]);
  };

  const handleSend = useCallback(
    (content: string) => {
      if (isStreaming) return;

      const userLocal: ChatUiMessage = {
        localId: makeLocalId(),
        role: 'user',
        content,
        status: 'success',
      };
      const assistantLocalId = makeLocalId();
      assistantLocalIdRef.current = assistantLocalId;
      const assistantLocal: ChatUiMessage = {
        localId: assistantLocalId,
        role: 'assistant',
        content: '',
        status: 'streaming',
      };

      setMessages((prev) => [...prev, userLocal, assistantLocal]);
      setIsStreaming(true);

      const isNewSession = !sessionId;

      streamRef.current = aiChatStream(
        { sessionId, content, chatMode: sessionId ? undefined : chatMode },
        {
          onEvent: (ev) => {
            if (ev.type === 'start') {
              if (ev.sessionId) {
                // 抢先把所有权标到新 sessionId 上，避免随后 useQuery
                // 拉到 DB 的部分历史把流式占位覆盖掉。
                seededRef.current = ev.sessionId;
              }
              if (isNewSession && ev.sessionId) {
                navigate(`/ai-chat/${ev.sessionId}`, { replace: true });
                queryClient.invalidateQueries({ queryKey: ['ai-sessions', userId] });
              }
              setMessages((prev) =>
                prev.map((m) =>
                  m.localId === userLocal.localId
                    ? { ...m, serverId: ev.userMessageId }
                    : m,
                ),
              );
            } else if (ev.type === 'delta') {
              setMessages((prev) =>
                prev.map((m) =>
                  m.localId === assistantLocalId
                    ? { ...m, content: m.content + ev.content }
                    : m,
                ),
              );
            } else if (ev.type === 'done') {
              setMessages((prev) =>
                prev.map((m) =>
                  m.localId === assistantLocalId
                    ? {
                        ...m,
                        serverId: ev.assistantMessageId,
                        status: 'success',
                        sourceMaterialIds: ev.sourceMaterialIds ?? m.sourceMaterialIds,
                      }
                    : m,
                ),
              );
              queryClient.invalidateQueries({ queryKey: ['ai-sessions', userId] });
            } else if (ev.type === 'error') {
              setMessages((prev) =>
                prev.map((m) =>
                  m.localId === assistantLocalId
                    ? {
                        ...m,
                        status: 'failed',
                        content: m.content || ev.message || 'AI 回复失败',
                      }
                    : m,
                ),
              );
              toast.error(ev.message || 'AI 回复失败');
            }
          },
          onClose: () => {
            setIsStreaming(false);
            streamRef.current = null;
            // 兜底：流结束但没收到 done/error（链路异常断开），把还在 streaming 的占位收尾。
            setMessages((prev) =>
              prev.map((m) =>
                m.localId === assistantLocalId && m.status === 'streaming'
                  ? {
                      ...m,
                      status: m.content ? 'success' : 'failed',
                      content: m.content || '连接中断，未收到完整回复',
                    }
                  : m,
              ),
            );
          },
          onError: (err) => {
            const msg = (err as Error)?.message || '网络异常';
            setMessages((prev) =>
              prev.map((m) =>
                m.localId === assistantLocalId
                  ? { ...m, status: 'failed', content: m.content || msg }
                  : m,
              ),
            );
            toast.error(msg);
            setIsStreaming(false);
            streamRef.current = null;
          },
        },
      );
    },
    [sessionId, isStreaming, navigate, queryClient, userId, chatMode],
  );

  const showWelcome = !sessionId && messages.length === 0 && !isStreaming;

  return (
    <div className="flex h-[calc(100vh-3.5rem)] bg-background">
      <SessionSidebar
        activeSessionId={sessionId}
        onSelect={handleSelect}
        onNew={handleNew}
      />
      <section className="flex min-w-0 flex-1 flex-col">
        {showWelcome ? (
          <WelcomeCard onPick={handleSend} />
        ) : (
          <MessageList messages={messages} isStreaming={isStreaming} />
        )}
        <ChatInput
          disabled={isStreaming}
          onSend={handleSend}
          mode={chatMode}
          onModeChange={setChatMode}
          modeLocked={!!sessionId}
        />
      </section>
    </div>
  );
}
