import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import { Plus, ChevronLeft, ChevronRight, Loader2, Eye, EyeOff, CalendarDays } from 'lucide-react';
import { LoadingSpinner } from '@/components/common/LoadingSpinner';
import { EmptyState } from '@/components/common/EmptyState';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select';
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription,
} from '@/components/ui/dialog';
import { useAuthStore } from '@/store/auth-store';
import { getKnowledgePointsPage, createKnowledgePoint } from '@/api/knowledge-point';
import type { KnowledgePointStatus } from '@/types/knowledge-point';
import { KP_STATUS_MAP } from '@/types/knowledge-point';

const createSchema = z.object({
  name: z.string().min(1, '知识点名称不能为空'),
  content: z.string().min(1, '知识点内容不能为空'),
  courseName: z.string().optional(),
  category: z.string().optional(),
  tags: z.string().optional(),
});

type CreateFormData = z.infer<typeof createSchema>;

function formatDate(dateStr?: string) {
  if (!dateStr) return '';
  return new Date(dateStr).toLocaleDateString('zh-CN', { year: 'numeric', month: 'short', day: 'numeric' });
}

export default function KnowledgePointPanel() {
  const queryClient = useQueryClient();
  const user = useAuthStore((s) => s.user);
  const isAdmin = user?.role === 'admin';

  const [status, setStatus] = useState('all');
  const [page, setPage] = useState(0);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [expandedIds, setExpandedIds] = useState<Set<number>>(new Set());

  const queryParams = {
    status: status !== 'all' ? status : undefined,
  };

  const { data, isLoading } = useQuery({
    queryKey: ['knowledge-points', page, queryParams],
    queryFn: () => getKnowledgePointsPage(
      { page, size: 10, sortBy: 'createdAt', sortDir: 'desc' },
      queryParams,
    ),
  });

  const form = useForm<CreateFormData>({
    resolver: zodResolver(createSchema),
    defaultValues: { name: '', content: '', courseName: '', category: '', tags: '' },
  });

  const createMutation = useMutation({
    mutationFn: async (formData: CreateFormData) => {
      const tags = formData.tags ? formData.tags.split(',').map(t => t.trim()).filter(Boolean) : undefined;
      return createKnowledgePoint({
        name: formData.name,
        content: formData.content,
        courseName: formData.courseName || undefined,
        category: formData.category || undefined,
        tags,
        createdBy: user?.id,
      });
    },
    onSuccess: () => {
      toast.success('知识点已创建');
      setDialogOpen(false);
      form.reset();
      queryClient.invalidateQueries({ queryKey: ['knowledge-points'] });
    },
    onError: () => {
      toast.error('创建失败，请重试');
    },
  });

  const toggleExpand = (id: number) => {
    setExpandedIds(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const openCreate = () => {
    form.reset({ name: '', content: '', courseName: '', category: '', tags: '' });
    setDialogOpen(true);
  };

  const onSubmit = form.handleSubmit((d) => createMutation.mutate(d));

  return (
    <div className="space-y-4">
      {/* 顶部操作栏 */}
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Select value={status} onValueChange={(v) => { setStatus(v); setPage(0); }}>
            <SelectTrigger>
              <SelectValue placeholder="状态" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">全部状态</SelectItem>
              {Object.entries(KP_STATUS_MAP).map(([k, v]) => (
                <SelectItem key={k} value={k}>{v}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {isAdmin && (
          <Button onClick={openCreate}>
            <Plus className="mr-2 size-4" /> 新增知识点
          </Button>
        )}
      </div>

      {/* 知识点列表 */}
      {isLoading ? (
        <LoadingSpinner text="加载中..." />
      ) : !data?.records?.length ? (
        <EmptyState description="暂无知识点，点击上方按钮新增" />
      ) : (
        <div className="space-y-3">
          {data.records.map((kp) => {
            const expanded = expandedIds.has(kp.id);
            return (
              <Card key={kp.id} className="border-l-4 border-l-primary/30 transition-shadow hover:shadow-md">
                <CardContent className="py-4">
                  <div className="flex items-start justify-between gap-4">
                    <div className="min-w-0 flex-1">
                      {/* 标题行 */}
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="text-base font-semibold">{kp.name}</h3>
                        {kp.status && kp.status !== 'published' && (
                          <Badge variant="outline">{KP_STATUS_MAP[kp.status as KnowledgePointStatus]}</Badge>
                        )}
                      </div>

                      {/* 内容预览 / 展开 */}
                      <p className={`text-sm text-muted-foreground leading-relaxed ${expanded ? '' : 'line-clamp-2'}`}>
                        {kp.content}
                      </p>

                      {/* 标签和元信息 */}
                      <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                        {kp.courseName && <Badge variant="secondary">{kp.courseName}</Badge>}
                        {kp.category && <Badge variant="outline">{kp.category}</Badge>}
                        {kp.tags?.map((t) => (
                          <Badge key={t} variant="outline" className="text-[10px]">{t}</Badge>
                        ))}
                        {kp.createdAt && (
                          <span className="flex items-center gap-1 ml-auto">
                            <CalendarDays className="size-3" /> {formatDate(kp.createdAt)}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* 展开/收起按钮 */}
                    <Button
                      variant="ghost"
                      size="icon"
                      className="shrink-0"
                      onClick={() => toggleExpand(kp.id)}
                      title={expanded ? '收起' : '展开'}
                    >
                      {expanded ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      {/* 分页 */}
      {data && data.totalPages > 1 && (
        <div className="flex items-center justify-center gap-4">
          <Button variant="outline" size="sm" disabled={page <= 0} onClick={() => setPage(p => p - 1)}>
            <ChevronLeft className="mr-1 size-4" /> 上一页
          </Button>
          <span className="text-sm text-muted-foreground">
            {page + 1} / {data.totalPages}
          </span>
          <Button variant="outline" size="sm" disabled={page + 1 >= data.totalPages} onClick={() => setPage(p => p + 1)}>
            下一页 <ChevronRight className="ml-1 size-4" />
          </Button>
        </div>
      )}

      {/* 新增知识点弹窗 */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>新增知识点</DialogTitle>
            <DialogDescription>填写以下信息创建新知识点</DialogDescription>
          </DialogHeader>
          <form onSubmit={onSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label>名称 <span className="text-destructive">*</span></Label>
              <Input placeholder="知识点名称，如：等价类划分" {...form.register('name')} />
              {form.formState.errors.name && (
                <p className="text-xs text-destructive">{form.formState.errors.name.message}</p>
              )}
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>所属课程</Label>
                <Input placeholder="如：软件测试" {...form.register('courseName')} />
              </div>
              <div className="space-y-2">
                <Label>分类</Label>
                <Input placeholder="如：黑盒测试" {...form.register('category')} />
              </div>
            </div>

            <div className="space-y-2">
              <Label>标签</Label>
              <Input placeholder="多个标签用逗号分隔" {...form.register('tags')} />
            </div>

            <div className="space-y-2">
              <Label>内容 <span className="text-destructive">*</span></Label>
              <Textarea
                placeholder="知识点详细内容"
                className="min-h-[120px]"
                {...form.register('content')}
              />
              {form.formState.errors.content && (
                <p className="text-xs text-destructive">{form.formState.errors.content.message}</p>
              )}
            </div>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>取消</Button>
              <Button type="submit" disabled={createMutation.isPending}>
                {createMutation.isPending && <Loader2 className="mr-2 size-4 animate-spin" />}
                创建
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
