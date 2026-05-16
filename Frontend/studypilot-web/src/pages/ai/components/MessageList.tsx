import { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import ReactMarkdown from 'react-markdown';
import type { Components } from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Bot, User as UserIcon } from 'lucide-react';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { useAuthStore } from '@/store/auth-store';
import { cn } from '@/lib/utils';
import type { ChatUiMessage } from '../types';

/**
 * rehype 插件：把 AI 回答里的 RAG 引用角标 [1] [2] … 替换成指向对应学习资料的链接。
 * 仅当角标数字在 sourceMaterialIds 范围内才转链接（守卫，避免误伤代码/正文里的方括号）；
 * code / pre 内的文本跳过。
 */
function rehypeCitations(ids: number[]) {
  return () => (tree: unknown) => {
    const walk = (node: any) => {
      if (!node || !Array.isArray(node.children)) return;
      if (node.tagName === 'code' || node.tagName === 'pre') return;
      const next: unknown[] = [];
      for (const child of node.children) {
        if (child?.type === 'text' && /\[\d+\]/.test(child.value)) {
          next.push(...splitCitations(child.value, ids));
        } else {
          walk(child);
          next.push(child);
        }
      }
      node.children = next;
    };
    walk(tree);
  };
}

function splitCitations(value: string, ids: number[]): unknown[] {
  const parts: unknown[] = [];
  const re = /\[(\d+)\]/g;
  let last = 0;
  let m: RegExpExecArray | null;
  while ((m = re.exec(value)) !== null) {
    const n = Number(m[1]);
    if (n >= 1 && n <= ids.length) {
      if (m.index > last) parts.push({ type: 'text', value: value.slice(last, m.index) });
      parts.push({
        type: 'element',
        tagName: 'a',
        properties: { href: `/materials/${ids[n - 1]}`, dataCitation: 'true' },
        children: [{ type: 'text', value: `[${n}]` }],
      });
      last = m.index + m[0].length;
    }
  }
  if (last < value.length) parts.push({ type: 'text', value: value.slice(last) });
  return parts.length ? parts : [{ type: 'text', value }];
}

interface Props {
  messages: ChatUiMessage[];
  isStreaming: boolean;
}

const SCROLL_THRESHOLD = 80;

export function MessageList({ messages, isStreaming }: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const stickToBottomRef = useRef(true);
  const user = useAuthStore((s) => s.user);

  // 用户滚动时判断是否还贴底
  const handleScroll = () => {
    const el = containerRef.current;
    if (!el) return;
    const distance = el.scrollHeight - el.scrollTop - el.clientHeight;
    stickToBottomRef.current = distance <= SCROLL_THRESHOLD;
  };

  // 消息变化或流式中：仅在贴底时自动滚
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    if (stickToBottomRef.current) {
      el.scrollTop = el.scrollHeight;
    }
  }, [messages, isStreaming]);

  return (
    <div
      ref={containerRef}
      onScroll={handleScroll}
      className="flex-1 overflow-y-auto px-4 py-6"
    >
      <div className="mx-auto flex max-w-3xl flex-col gap-6">
        {messages.map((m) => (
          <MessageBubble key={m.localId} message={m} userInitial={initialOf(user)} />
        ))}
      </div>
    </div>
  );
}

function initialOf(user: ReturnType<typeof useAuthStore.getState>['user']): string {
  return (user?.nickname?.charAt(0) || user?.username?.charAt(0) || 'U').toUpperCase();
}

function MessageBubble({
  message,
  userInitial,
}: {
  message: ChatUiMessage;
  userInitial: string;
}) {
  const isUser = message.role === 'user';
  const isFailed = message.status === 'failed';
  const isStreaming = message.status === 'streaming';

  return (
    <div
      className={cn(
        'flex items-start gap-3',
        isUser ? 'flex-row-reverse' : 'flex-row',
      )}
    >
      <Avatar className={cn('size-8 shrink-0', isUser ? 'bg-primary' : 'bg-muted')}>
        <AvatarFallback
          className={cn(
            isUser
              ? 'bg-primary text-primary-foreground'
              : 'bg-muted text-foreground',
          )}
        >
          {isUser ? <UserOrInitial initial={userInitial} /> : <Bot className="size-4" />}
        </AvatarFallback>
      </Avatar>

      <div
        className={cn(
          'min-w-0 max-w-[78%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed shadow-sm',
          isUser
            ? 'rounded-br-sm bg-primary text-primary-foreground'
            : 'rounded-bl-sm bg-muted text-foreground',
          isFailed && 'border border-destructive/40 bg-destructive/10 text-destructive',
        )}
      >
        {isUser ? (
          <p className="whitespace-pre-wrap break-words">{message.content}</p>
        ) : (
          <MarkdownContent
            content={message.content}
            streaming={isStreaming}
            failed={isFailed}
            sourceMaterialIds={message.sourceMaterialIds}
          />
        )}
      </div>
    </div>
  );
}

function UserOrInitial({ initial }: { initial: string }) {
  if (initial && initial !== 'U') {
    return <span className="text-xs font-medium">{initial}</span>;
  }
  return <UserIcon className="size-4" />;
}

function MarkdownContent({
  content,
  streaming,
  failed,
  sourceMaterialIds,
}: {
  content: string;
  streaming: boolean;
  failed: boolean;
  sourceMaterialIds?: number[];
}) {
  const navigate = useNavigate();

  if (failed) {
    return (
      <p className="whitespace-pre-wrap break-words">
        {content || '（生成失败）'}
      </p>
    );
  }
  if (!content && streaming) {
    return (
      <span className="inline-flex gap-1 py-1">
        <Dot delay="0ms" />
        <Dot delay="150ms" />
        <Dot delay="300ms" />
      </span>
    );
  }

  const ids = sourceMaterialIds ?? [];

  const components: Components = {
    a({ href, children, node: _node, ...rest }) {
      void _node;
      if (href && href.startsWith('/')) {
        return (
          <a
            href={href}
            title="查看来源资料"
            onClick={(e) => {
              e.preventDefault();
              navigate(href);
            }}
            className="mx-0.5 font-medium text-primary no-underline hover:underline"
          >
            {children}
          </a>
        );
      }
      return (
        <a href={href} target="_blank" rel="noopener noreferrer" {...rest}>
          {children}
        </a>
      );
    },
  };

  return (
    <div className="markdown-body break-words">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        rehypePlugins={ids.length ? [rehypeCitations(ids)] : []}
        components={components}
      >
        {content}
      </ReactMarkdown>
      {streaming && <span className="ml-0.5 inline-block animate-pulse">▍</span>}
    </div>
  );
}

function Dot({ delay }: { delay: string }) {
  return (
    <span
      className="size-1.5 animate-bounce rounded-full bg-muted-foreground/60"
      style={{ animationDelay: delay }}
    />
  );
}
