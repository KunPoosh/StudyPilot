import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { Plus, Eye, MessageSquare, CalendarDays, Trash2, ChevronLeft, ChevronRight, Loader2 } from 'lucide-react';
import { PageContainer } from '@/components/common/PageContainer';
import { LoadingSpinner } from '@/components/common/LoadingSpinner';
import { EmptyState } from '@/components/common/EmptyState';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription,
} from '@/components/ui/dialog';
import { useAuthStore } from '@/store/auth-store';
import { getPostsPage, deletePost } from '@/api/community';
import type { CommunityPost } from '@/types/community';

function formatDate(dateStr?: string) {
  if (!dateStr) return '';
  return new Date(dateStr).toLocaleDateString('zh-CN', { year: 'numeric', month: 'short', day: 'numeric' });
}

export default function CommunityListPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const user = useAuthStore((s) => s.user);
  const [page, setPage] = useState(0);
  const [deleteTarget, setDeleteTarget] = useState<CommunityPost | null>(null);

  const { data, isLoading } = useQuery({
    queryKey: ['posts', page],
    queryFn: () => getPostsPage({ page, size: 10, sortBy: 'createdAt', sortDir: 'desc' }),
  });

  const removeMutation = useMutation({
    mutationFn: (id: number) => deletePost(id),
    onSuccess: () => {
      toast.success('帖子已删除');
      setDeleteTarget(null);
      queryClient.invalidateQueries({ queryKey: ['posts'] });
    },
  });

  return (
    <PageContainer title="学习社区" description="交流学习经验与心得">
      {/* Top bar */}
      <div className="mb-6 flex items-center justify-end">
        <Button onClick={() => navigate('/community/create')}>
          <Plus className="mr-2 size-4" /> 发布帖子
        </Button>
      </div>

      {/* List */}
      {isLoading ? (
        <LoadingSpinner text="加载中..." />
      ) : !data?.records?.length ? (
        <EmptyState description="暂无帖子，成为第一个发帖的人吧" />
      ) : (
        <div className="space-y-4">
          {data.records.map((p) => (
            <Card
              key={p.id}
              className="group cursor-pointer border-l-4 border-l-primary/20 transition-shadow hover:shadow-md"
              onClick={() => navigate(`/community/${p.id}`)}
            >
              <CardContent className="py-5">
                <div className="flex items-start justify-between gap-4">
                  <div className="min-w-0 flex-1">
                    <h3 className="text-base font-semibold">{p.title}</h3>
                    {(p.summary || p.content) && (
                      <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">
                        {p.summary || p.content}
                      </p>
                    )}
                    <div className="mt-3 flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <Eye className="size-3" /> {p.viewCount ?? 0}
                      </span>
                      <span className="flex items-center gap-1">
                        <MessageSquare className="size-3" /> {p.commentCount ?? 0}
                      </span>
                      {p.tags?.map((t) => (
                        <Badge key={t} variant="outline" className="text-[10px]">{t}</Badge>
                      ))}
                      {p.createdAt && (
                        <span className="ml-auto flex items-center gap-1">
                          <CalendarDays className="size-3" /> {formatDate(p.createdAt)}
                        </span>
                      )}
                    </div>
                  </div>

                  {p.userId === user?.id && (
                    <div
                      className="flex shrink-0 opacity-0 transition-opacity group-hover:opacity-100"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <Button variant="ghost" size="icon" onClick={() => setDeleteTarget(p)}>
                        <Trash2 className="size-4 text-destructive" />
                      </Button>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Pagination */}
      {data && data.totalPages > 1 && (
        <div className="mt-6 flex items-center justify-center gap-4">
          <Button variant="outline" size="sm" disabled={page <= 0} onClick={() => setPage((p) => p - 1)}>
            <ChevronLeft className="mr-1 size-4" /> 上一页
          </Button>
          <span className="text-sm text-muted-foreground">
            {page + 1} / {data.totalPages}
          </span>
          <Button variant="outline" size="sm" disabled={page + 1 >= data.totalPages} onClick={() => setPage((p) => p + 1)}>
            下一页 <ChevronRight className="ml-1 size-4" />
          </Button>
        </div>
      )}

      {/* Delete Confirmation */}
      <Dialog open={!!deleteTarget} onOpenChange={() => setDeleteTarget(null)}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>确认删除</DialogTitle>
            <DialogDescription>
              确定要删除「{deleteTarget?.title}」吗？此操作不可撤销。
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteTarget(null)}>取消</Button>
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
    </PageContainer>
  );
}
