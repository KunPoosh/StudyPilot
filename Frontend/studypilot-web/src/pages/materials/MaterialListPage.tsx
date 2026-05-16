import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import { Plus, Pencil, Trash2, ChevronLeft, ChevronRight, CalendarDays, Loader2, BookOpen, ListChecks, Lightbulb, FolderOpen } from 'lucide-react';
import { PageContainer } from '@/components/common/PageContainer';
import { LoadingSpinner } from '@/components/common/LoadingSpinner';
import { EmptyState } from '@/components/common/EmptyState';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription,
} from '@/components/ui/dialog';
import { useAuthStore } from '@/store/auth-store';
import { getMaterialsPage, createMaterial, updateMaterial, deleteMaterial } from '@/api/material';
import type { CourseMaterial } from '@/types/material';
import QuestionBankPanel from './QuestionBankPanel';
import KnowledgePointPanel from './KnowledgePointPanel';
import RepoPanel from './RepoPanel';

const materialSchema = z.object({
  title: z.string().min(1, '标题不能为空'),
  content: z.string().min(1, '内容不能为空'),
  summary: z.string().optional(),
  courseName: z.string().optional(),
  category: z.string().optional(),
  sourceType: z.string().optional(),
  sourceUrl: z.string().optional(),
  tags: z.string().optional(),
});

type MaterialFormData = z.infer<typeof materialSchema>;

function formatDate(dateStr?: string) {
  if (!dateStr) return '';
  return new Date(dateStr).toLocaleDateString('zh-CN', { year: 'numeric', month: 'short', day: 'numeric' });
}

export default function MaterialListPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const user = useAuthStore((s) => s.user);
  const isAdmin = user?.role === 'admin';
  const [page, setPage] = useState(0);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<CourseMaterial | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<CourseMaterial | null>(null);

  const { data, isLoading } = useQuery({
    queryKey: ['materials', page],
    queryFn: () => getMaterialsPage({ page, size: 10, sortBy: 'createdAt', sortDir: 'desc' }),
  });

  const form = useForm<MaterialFormData>({
    resolver: zodResolver(materialSchema),
    defaultValues: { title: '', content: '', summary: '', courseName: '', category: '', sourceType: '', sourceUrl: '', tags: '' },
  });

  const openCreate = () => {
    setEditing(null);
    form.reset({ title: '', content: '', summary: '', courseName: '', category: '', sourceType: '', sourceUrl: '', tags: '' });
    setDialogOpen(true);
  };

  const openEdit = (m: CourseMaterial) => {
    setEditing(m);
    form.reset({
      title: m.title,
      content: m.content ?? '',
      summary: m.summary ?? '',
      courseName: m.courseName ?? '',
      category: m.category ?? '',
      sourceType: m.sourceType ?? '',
      sourceUrl: m.sourceUrl ?? '',
      tags: m.tags?.join(', ') ?? '',
    });
    setDialogOpen(true);
  };

  const saveMutation = useMutation({
    mutationFn: async (formData: MaterialFormData) => {
      const tags = formData.tags ? formData.tags.split(',').map((t) => t.trim()).filter(Boolean) : undefined;
      const dto = { ...formData, tags, createdBy: user?.id };
      if (editing) {
        return updateMaterial(editing.id, dto);
      }
      return createMaterial({ ...dto, title: formData.title, content: formData.content });
    },
    onSuccess: () => {
      toast.success(editing ? '资料已更新' : '资料已创建');
      setDialogOpen(false);
      queryClient.invalidateQueries({ queryKey: ['materials'] });
    },
  });

  const removeMutation = useMutation({
    mutationFn: (id: number) => deleteMaterial(id),
    onSuccess: () => {
      toast.success('资料已删除');
      setDeleteTarget(null);
      queryClient.invalidateQueries({ queryKey: ['materials'] });
    },
  });

  const onSubmit = form.handleSubmit((d) => saveMutation.mutate(d));

  return (
    <PageContainer title="学习资料" description="浏览课程知识库资源">
      <Tabs defaultValue="materials" className="w-full">
        <TabsList className="mb-6">
          <TabsTrigger value="materials">
            <BookOpen className="mr-1.5 size-4" /> 知识内容
          </TabsTrigger>
          <TabsTrigger value="questions">
            <ListChecks className="mr-1.5 size-4" /> 题库
          </TabsTrigger>
          <TabsTrigger value="knowledge">
            <Lightbulb className="mr-1.5 size-4" /> 知识点
          </TabsTrigger>
          <TabsTrigger value="repo">
            <FolderOpen className="mr-1.5 size-4" /> 资料库
          </TabsTrigger>
        </TabsList>

        {/* 知识内容页签 */}
        <TabsContent value="materials">
          {isAdmin && (
            <div className="mb-6 flex items-center justify-end">
              <Button onClick={openCreate}>
                <Plus className="mr-2 size-4" /> 新建资料
              </Button>
            </div>
          )}

          {isLoading ? (
            <LoadingSpinner text="加载中..." />
          ) : !data?.records?.length ? (
            <EmptyState description="暂无学习资料，点击上方按钮创建" />
          ) : (
            <div className="space-y-4">
              {data.records.map((m) => (
                <Card
                  key={m.id}
                  className="group cursor-pointer border-l-4 border-l-primary/30 transition-shadow hover:shadow-md"
                  onClick={() => navigate(`/materials/${m.id}`)}
                >
                  <CardContent className="py-5">
                    <div className="flex items-start justify-between gap-4">
                      <div className="min-w-0 flex-1">
                        <h3 className="text-base font-semibold">{m.title}</h3>
                        {m.summary && (
                          <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">{m.summary}</p>
                        )}
                        <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                          {m.courseName && <Badge variant="secondary">{m.courseName}</Badge>}
                          {m.category && <Badge variant="outline">{m.category}</Badge>}
                          {m.tags?.map((t) => (
                            <Badge key={t} variant="outline" className="text-[10px]">{t}</Badge>
                          ))}
                          {m.createdAt && (
                            <span className="flex items-center gap-1 ml-auto">
                              <CalendarDays className="size-3" /> {formatDate(m.createdAt)}
                            </span>
                          )}
                        </div>
                      </div>
                      {isAdmin && (
                        <div className="flex shrink-0 gap-1 opacity-0 transition-opacity group-hover:opacity-100"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <Button variant="ghost" size="icon" onClick={() => openEdit(m)}>
                            <Pencil className="size-4" />
                          </Button>
                          <Button variant="ghost" size="icon" onClick={() => setDeleteTarget(m)}>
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

          {/* Create / Edit Dialog */}
          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogContent className="sm:max-w-lg">
              <DialogHeader>
                <DialogTitle>{editing ? '编辑资料' : '新建资料'}</DialogTitle>
                <DialogDescription>
                  {editing ? '修改学习资料信息' : '填写以下信息创建新学习资料'}
                </DialogDescription>
              </DialogHeader>
              <form onSubmit={onSubmit} className="space-y-4">
                <div className="space-y-2">
                  <Label>标题 <span className="text-destructive">*</span></Label>
                  <Input placeholder="资料标题" {...form.register('title')} />
                  {form.formState.errors.title && (
                    <p className="text-xs text-destructive">{form.formState.errors.title.message}</p>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>课程名称</Label>
                    <Input placeholder="如：软件测试" {...form.register('courseName')} />
                  </div>
                  <div className="space-y-2">
                    <Label>分类</Label>
                    <Input placeholder="如：教材" {...form.register('category')} />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label>摘要</Label>
                  <Input placeholder="简短描述" {...form.register('summary')} />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>来源类型</Label>
                    <Input placeholder="如：upload / link" {...form.register('sourceType')} />
                  </div>
                  <div className="space-y-2">
                    <Label>来源 URL</Label>
                    <Input placeholder="https://..." {...form.register('sourceUrl')} />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label>标签</Label>
                  <Input placeholder="多个标签用逗号分隔" {...form.register('tags')} />
                </div>

                <div className="space-y-2">
                  <Label>内容 <span className="text-destructive">*</span></Label>
                  <Textarea placeholder="资料正文内容" className="min-h-[120px]" {...form.register('content')} />
                  {form.formState.errors.content && (
                    <p className="text-xs text-destructive">{form.formState.errors.content.message}</p>
                  )}
                </div>

                <DialogFooter>
                  <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>取消</Button>
                  <Button type="submit" disabled={saveMutation.isPending}>
                    {saveMutation.isPending && <Loader2 className="mr-2 size-4 animate-spin" />}
                    {editing ? '保存' : '创建'}
                  </Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>

          {/* Delete Confirmation Dialog */}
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
        </TabsContent>

        {/* 题库页签 */}
        <TabsContent value="questions">
          <QuestionBankPanel />
        </TabsContent>

        {/* 知识点页签 */}
        <TabsContent value="knowledge">
          <KnowledgePointPanel />
        </TabsContent>

        {/* 资料库页签 */}
        <TabsContent value="repo">
          <RepoPanel />
        </TabsContent>
      </Tabs>
    </PageContainer>
  );
}
