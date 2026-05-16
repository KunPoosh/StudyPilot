import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import { Plus, Trash2, ChevronLeft, ChevronRight, CalendarDays, Loader2, BookOpen, ClipboardList } from 'lucide-react';
import { PageContainer } from '@/components/common/PageContainer';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import AssignmentPanel from '@/pages/assignments/AssignmentPanel';
import { LoadingSpinner } from '@/components/common/LoadingSpinner';
import { EmptyState } from '@/components/common/EmptyState';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription,
} from '@/components/ui/dialog';
import { useAuthStore } from '@/store/auth-store';
import { getCoursesPage, createCourse, deleteCourse } from '@/api/course';
import type { Course } from '@/types/course';
import { COURSE_STATUS_MAP } from '@/types/course';
import type { CourseStatus } from '@/types/course';

const courseSchema = z.object({
  title: z.string().min(1, '课程名称不能为空'),
  description: z.string().optional(),
});

type CourseFormData = z.infer<typeof courseSchema>;

function formatDate(dateStr?: string) {
  if (!dateStr) return '';
  return new Date(dateStr).toLocaleDateString('zh-CN', { year: 'numeric', month: 'short', day: 'numeric' });
}

export default function CourseListPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const user = useAuthStore((s) => s.user);
  const isAdmin = user?.role === 'admin';
  const [page, setPage] = useState(0);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Course | null>(null);

  const { data, isLoading } = useQuery({
    queryKey: ['courses', page],
    queryFn: () => getCoursesPage({ page, size: 10, sortBy: 'createdAt', sortDir: 'desc' }),
  });

  const form = useForm<CourseFormData>({
    resolver: zodResolver(courseSchema),
    defaultValues: { title: '', description: '' },
  });

  const createMutation = useMutation({
    mutationFn: (formData: CourseFormData) =>
      createCourse({ title: formData.title, description: formData.description || undefined, createdBy: user?.id }),
    onSuccess: () => {
      toast.success('课程已创建');
      setDialogOpen(false);
      form.reset();
      queryClient.invalidateQueries({ queryKey: ['courses'] });
    },
  });

  const removeMutation = useMutation({
    mutationFn: (id: number) => deleteCourse(id),
    onSuccess: () => {
      toast.success('课程已删除');
      setDeleteTarget(null);
      queryClient.invalidateQueries({ queryKey: ['courses'] });
    },
  });

  const onSubmit = form.handleSubmit((d) => createMutation.mutate(d));

  return (
    <PageContainer title="课程学习" description="系统化课程体系，按单元和章节组织学习内容">
      <Tabs defaultValue="courses" className="w-full">
        <TabsList className="mb-6">
          <TabsTrigger value="courses"><BookOpen className="mr-1.5 size-4" /> 课程</TabsTrigger>
          <TabsTrigger value="assignments"><ClipboardList className="mr-1.5 size-4" /> 作业</TabsTrigger>
        </TabsList>

        <TabsContent value="courses">
          {isAdmin && (
            <div className="mb-6 flex items-center justify-end">
              <Button onClick={() => { form.reset(); setDialogOpen(true); }}>
                <Plus className="mr-2 size-4" /> 新建课程
              </Button>
            </div>
          )}

          {isLoading ? (
            <LoadingSpinner text="加载中..." />
          ) : !data?.records?.length ? (
            <EmptyState description="暂无课程，点击上方按钮创建" />
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {data.records.map((c) => (
                <Card
                  key={c.id}
                  className="group cursor-pointer transition-shadow hover:shadow-md"
                  onClick={() => navigate(`/courses/${c.id}`)}
                >
                  <CardContent className="py-5">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0 flex-1">
                        <h3 className="text-base font-semibold truncate">{c.title}</h3>
                        {c.description && (
                          <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">{c.description}</p>
                        )}
                        <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                          {c.status && (
                            <Badge variant={c.status === 'published' ? 'secondary' : 'outline'}>
                              {COURSE_STATUS_MAP[c.status as CourseStatus] ?? c.status}
                            </Badge>
                          )}
                          {c.createdAt && (
                            <span className="flex items-center gap-1 ml-auto">
                              <CalendarDays className="size-3" /> {formatDate(c.createdAt)}
                            </span>
                          )}
                        </div>
                      </div>
                      {isAdmin && (
                        <div
                          className="shrink-0 opacity-0 transition-opacity group-hover:opacity-100"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <Button variant="ghost" size="icon" onClick={() => setDeleteTarget(c)}>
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
        </TabsContent>

        <TabsContent value="assignments">
          <AssignmentPanel />
        </TabsContent>
      </Tabs>

      {/* 新建课程弹窗 */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>新建课程</DialogTitle>
            <DialogDescription>填写以下信息创建新课程</DialogDescription>
          </DialogHeader>
          <form onSubmit={onSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label>课程名称 <span className="text-destructive">*</span></Label>
              <Input placeholder="如：软件测试" {...form.register('title')} />
              {form.formState.errors.title && (
                <p className="text-xs text-destructive">{form.formState.errors.title.message}</p>
              )}
            </div>
            <div className="space-y-2">
              <Label>课程介绍</Label>
              <Textarea placeholder="课程简要描述（选填）" className="min-h-[80px]" {...form.register('description')} />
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

      {/* 删除确认弹窗 */}
      <Dialog open={!!deleteTarget} onOpenChange={() => setDeleteTarget(null)}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>确认删除</DialogTitle>
            <DialogDescription>
              确定要删除课程「{deleteTarget?.title}」吗？此操作不可撤销。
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
