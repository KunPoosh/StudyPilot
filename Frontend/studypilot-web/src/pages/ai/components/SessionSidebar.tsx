import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { Loader2, MessageSquarePlus, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { useAuthStore } from '@/store/auth-store';
import { deleteChatSession, getChatSessionsByUserId } from '@/api/ai';
import type { AiChatSession } from '@/types/ai';
import { cn } from '@/lib/utils';

interface Props {
  activeSessionId?: number;
  onSelect: (id: number) => void;
  onNew: () => void;
}

function formatRelative(time?: string) {
  if (!time) return '';
  const t = new Date(time).getTime();
  const diff = Date.now() - t;
  const min = 60_000;
  const hour = 60 * min;
  const day = 24 * hour;
  if (diff < min) return '刚刚';
  if (diff < hour) return `${Math.floor(diff / min)}分钟前`;
  if (diff < day) return `${Math.floor(diff / hour)}小时前`;
  if (diff < 7 * day) return `${Math.floor(diff / day)}天前`;
  return new Date(time).toLocaleDateString('zh-CN');
}

export function SessionSidebar({ activeSessionId, onSelect, onNew }: Props) {
  const userId = useAuthStore((s) => s.user?.id);
  const queryClient = useQueryClient();
  const [deleteTarget, setDeleteTarget] = useState<AiChatSession | null>(null);

  const { data: sessions, isLoading } = useQuery({
    queryKey: ['ai-sessions', userId],
    queryFn: () => getChatSessionsByUserId(userId as number),
    enabled: !!userId,
  });

  const removeMutation = useMutation({
    mutationFn: (id: number) => deleteChatSession(id),
    onSuccess: (_data, id) => {
      toast.success('会话已删除');
      setDeleteTarget(null);
      queryClient.invalidateQueries({ queryKey: ['ai-sessions', userId] });
      if (id === activeSessionId) onNew();
    },
  });

  const sorted = (sessions ?? [])
    .slice()
    .sort((a, b) => {
      const at = a.lastMessageAt ?? a.updatedAt ?? a.createdAt ?? '';
      const bt = b.lastMessageAt ?? b.updatedAt ?? b.createdAt ?? '';
      return bt.localeCompare(at);
    });

  return (
    <aside className="flex h-full w-64 shrink-0 flex-col border-r bg-muted/30">
      <div className="p-3">
        <Button onClick={onNew} className="w-full" variant="outline">
          <MessageSquarePlus className="mr-2 size-4" />
          新建对话
        </Button>
      </div>

      <div className="flex-1 overflow-y-auto px-2 pb-2">
        {isLoading ? (
          <div className="flex justify-center py-8 text-muted-foreground">
            <Loader2 className="size-4 animate-spin" />
          </div>
        ) : sorted.length === 0 ? (
          <p className="px-3 py-8 text-center text-sm text-muted-foreground">
            暂无会话
          </p>
        ) : (
          <ul className="space-y-1">
            {sorted.map((s) => {
              const active = s.id === activeSessionId;
              return (
                <li key={s.id}>
                  <button
                    type="button"
                    onClick={() => onSelect(s.id)}
                    className={cn(
                      'group relative w-full rounded-md px-3 py-2 text-left text-sm transition-colors',
                      active
                        ? 'bg-primary/10 text-primary'
                        : 'text-foreground hover:bg-muted',
                    )}
                  >
                    <div className="truncate pr-6 font-medium">
                      {s.title || '未命名会话'}
                    </div>
                    <div
                      className={cn(
                        'mt-0.5 truncate text-xs',
                        active
                          ? 'text-primary/70'
                          : 'text-muted-foreground',
                      )}
                    >
                      {formatRelative(s.lastMessageAt ?? s.updatedAt ?? s.createdAt)}
                    </div>
                    <span
                      role="button"
                      tabIndex={-1}
                      className={cn(
                        'absolute right-1.5 top-1.5 inline-flex size-6 items-center justify-center rounded transition',
                        'opacity-0 hover:bg-destructive/10 hover:text-destructive group-hover:opacity-100',
                      )}
                      onClick={(e) => {
                        e.stopPropagation();
                        setDeleteTarget(s);
                      }}
                    >
                      <Trash2 className="size-3.5" />
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      <Dialog open={!!deleteTarget} onOpenChange={() => setDeleteTarget(null)}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>确认删除</DialogTitle>
            <DialogDescription>
              确定要删除「{deleteTarget?.title || '未命名会话'}」吗？此操作不可撤销。
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteTarget(null)}>
              取消
            </Button>
            <Button
              variant="destructive"
              disabled={removeMutation.isPending}
              onClick={() => deleteTarget && removeMutation.mutate(deleteTarget.id)}
            >
              {removeMutation.isPending && <Loader2 className="mr-2 size-4 animate-spin" />}
              删除
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </aside>
  );
}
