import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import {
  Plus, Trash2, ChevronLeft, ChevronRight, CalendarDays, Loader2, ListChecks,
} from 'lucide-react';
import { LoadingSpinner } from '@/components/common/LoadingSpinner';
import { EmptyState } from '@/components/common/EmptyState';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription,
} from '@/components/ui/dialog';
import { useAuthStore } from '@/store/auth-store';
import { getAssignmentsPage, deleteAssignment } from '@/api/assignment';
import type { Assignment } from '@/types/assignment';
import { ASSIGNMENT_STATUS_MAP } from '@/types/assignment';
import type { AssignmentStatus } from '@/types/assignment';
import AssignmentCreateDialog from './AssignmentCreateDialog';

function formatDate(dateStr?: string) {
  if (!dateStr) return '';
  return new Date(dateStr).toLocaleDateString('zh-CN', { year: 'numeric', month: 'short', day: 'numeric' });
}

function formatDateTime(dateStr?: string) {
  if (!dateStr) return '';
  return new Date(dateStr).toLocaleString('zh-CN', {
    year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit',
  });
}

export default function AssignmentPanel() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const isAdmin = useAuthStore((s) => s.user?.role === 'admin');
  const [page, setPage] = useState(0);
  const [createOpen, setCreateOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Assignment | null>(null);

  const { data, isLoading } = useQuery({
    queryKey: ['assignments', page],
    queryFn: () => getAssignmentsPage({ page, size: 10, sortBy: 'createdAt', sortDir: 'desc' }),
  });

  const removeMutation = useMutation({
    mutationFn: (id: number) => deleteAssignment(id),
    onSuccess: () => {
      toast.success('作业已删除');
      setDeleteTarget(null);
      queryClient.invalidateQueries({ queryKey: ['assignments'] });
    },
  });

  return (
    <>
      {isAdmin && (
        <div className="mb-6 flex items-center justify-end">
          <Button onClick={() => setCreateOpen(true)}>
            <Plus className="mr-2 size-4" /> 新建作业
          </Button>
        </div>
      )}

      {isLoading ? (
        <LoadingSpinner text="加载中..." />
      ) : !data?.records?.length ? (
        <EmptyState description="暂无作业，点击上方按钮创建" />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {data.records.map((a) => (
            <Card
              key={a.id}
              className="group cursor-pointer transition-shadow hover:shadow-md"
              onClick={() => navigate(`/assignments/${a.id}`)}
            >
              <CardContent className="py-5">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0 flex-1">
                    <h3 className="text-base font-semibold truncate">{a.title}</h3>
                    {a.description && (
                      <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">{a.description}</p>
                    )}
                    <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                      {a.status && (
                        <Badge variant={a.status === 'published' ? 'secondary' : 'outline'}>
                          {ASSIGNMENT_STATUS_MAP[a.status as AssignmentStatus] ?? a.status}
                        </Badge>
                      )}
                      {a.questionIds && a.questionIds.length > 0 && (
                        <Badge variant="outline" className="gap-1">
                          <ListChecks className="size-3" /> {a.questionIds.length} 题
                        </Badge>
                      )}
                      {a.deadline && (
                        <span className="flex items-center gap-1 ml-auto">
                          <CalendarDays className="size-3" /> 截止 {formatDateTime(a.deadline)}
                        </span>
                      )}
                      {!a.deadline && a.createdAt && (
                        <span className="flex items-center gap-1 ml-auto">
                          <CalendarDays className="size-3" /> {formatDate(a.createdAt)}
                        </span>
                      )}
                    </div>
                  </div>
                  {isAdmin && (
                    <div
                      className="shrink-0 opacity-0 transition-opacity group-hover:opacity-100"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <Button variant="ghost" size="icon" onClick={() => setDeleteTarget(a)}>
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

      {data && data.totalPages > 1 && (
        <div className="mt-6 flex items-center justify-center gap-4">
          <Button variant="outline" size="sm" disabled={page <= 0} onClick={() => setPage(p => p - 1)}>
            <ChevronLeft className="mr-1 size-4" /> 上一页
          </Button>
          <span className="text-sm text-muted-foreground">{page + 1} / {data.totalPages}</span>
          <Button variant="outline" size="sm" disabled={page + 1 >= data.totalPages} onClick={() => setPage(p => p + 1)}>
            下一页 <ChevronRight className="ml-1 size-4" />
          </Button>
        </div>
      )}

      {/* 创建作业弹窗 */}
      <AssignmentCreateDialog
        open={createOpen}
        onOpenChange={setCreateOpen}
      />

      {/* 删除确认弹窗 */}
      <Dialog open={!!deleteTarget} onOpenChange={() => setDeleteTarget(null)}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>确认删除</DialogTitle>
            <DialogDescription>
              确定要删除作业「{deleteTarget?.title}」吗？此操作不可撤销。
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
    </>
  );
}
