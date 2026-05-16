import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import {
  ArrowLeft, Plus, Pencil, Trash2, Loader2, ChevronDown, ChevronRight,
  BookOpen, ListChecks, Lightbulb, FileText,
} from 'lucide-react';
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
import { getCourseById } from '@/api/course';
import { getUnitsByCourseId, createUnit, updateUnit, deleteUnit } from '@/api/course-unit';
import { getLessonsByUnitId, createLesson, updateLesson, deleteLesson } from '@/api/course-lesson';
import type { CourseUnit, CourseLesson } from '@/types/course';
import UnitFormDialog from './UnitFormDialog';
import LessonFormDialog from './LessonFormDialog';
import LessonDetailDialog from './LessonDetailDialog';

function UnitSection({ unit, isAdmin, onEditUnit, onDeleteUnit }: {
  unit: CourseUnit;
  isAdmin: boolean;
  onEditUnit: (u: CourseUnit) => void;
  onDeleteUnit: (u: CourseUnit) => void;
}) {
  const queryClient = useQueryClient();
  const [expanded, setExpanded] = useState(true);
  const [lessonFormOpen, setLessonFormOpen] = useState(false);
  const [editingLesson, setEditingLesson] = useState<CourseLesson | null>(null);
  const [deleteLessonTarget, setDeleteLessonTarget] = useState<CourseLesson | null>(null);
  const [viewingLesson, setViewingLesson] = useState<CourseLesson | null>(null);

  const { data: lessons, isLoading } = useQuery({
    queryKey: ['course-lessons', unit.id],
    queryFn: () => getLessonsByUnitId(unit.id),
  });

  const createLessonMutation = useMutation({
    mutationFn: (data: { title: string; content?: string; sortOrder?: number; questionIds?: number[]; knowledgePointIds?: number[] }) =>
      createLesson({ unitId: unit.id, ...data }),
    onSuccess: () => {
      toast.success('章节已创建');
      setLessonFormOpen(false);
      queryClient.invalidateQueries({ queryKey: ['course-lessons', unit.id] });
    },
  });

  const updateLessonMutation = useMutation({
    mutationFn: (data: { title: string; content?: string; sortOrder?: number; questionIds?: number[]; knowledgePointIds?: number[] }) =>
      updateLesson(editingLesson!.id, data),
    onSuccess: () => {
      toast.success('章节已更新');
      setLessonFormOpen(false);
      setEditingLesson(null);
      queryClient.invalidateQueries({ queryKey: ['course-lessons', unit.id] });
    },
  });

  const deleteLessonMutation = useMutation({
    mutationFn: (id: number) => deleteLesson(id),
    onSuccess: () => {
      toast.success('章节已删除');
      setDeleteLessonTarget(null);
      queryClient.invalidateQueries({ queryKey: ['course-lessons', unit.id] });
    },
  });

  const openCreateLesson = () => {
    setEditingLesson(null);
    setLessonFormOpen(true);
  };

  const openEditLesson = (l: CourseLesson) => {
    setEditingLesson(l);
    setLessonFormOpen(true);
  };

  const savePending = createLessonMutation.isPending || updateLessonMutation.isPending;

  return (
    <Card className="border-l-4 border-l-primary/30">
      <CardContent className="py-0">
        {/* 单元头部 */}
        <div className="flex items-center gap-2 py-4">
          <Button variant="ghost" size="icon" className="size-7 shrink-0" onClick={() => setExpanded(!expanded)}>
            {expanded ? <ChevronDown className="size-4" /> : <ChevronRight className="size-4" />}
          </Button>
          <BookOpen className="size-4 text-primary shrink-0" />
          <div className="flex-1 min-w-0">
            <h3 className="text-sm font-semibold truncate">{unit.title}</h3>
            {unit.description && (
              <p className="text-xs text-muted-foreground truncate">{unit.description}</p>
            )}
          </div>
          {unit.sortOrder != null && (
            <Badge variant="outline" className="shrink-0 text-[10px]">序号 {unit.sortOrder}</Badge>
          )}
          {isAdmin && (
            <div className="flex shrink-0 gap-0.5">
              <Button variant="ghost" size="icon" className="size-7" onClick={() => onEditUnit(unit)}>
                <Pencil className="size-3.5" />
              </Button>
              <Button variant="ghost" size="icon" className="size-7" onClick={() => onDeleteUnit(unit)}>
                <Trash2 className="size-3.5 text-destructive" />
              </Button>
            </div>
          )}
        </div>

        {/* 章节列表 */}
        {expanded && (
          <div className="pb-4 pl-9 space-y-2">
            {isLoading ? (
              <LoadingSpinner text="加载章节..." />
            ) : !lessons?.length ? (
              <p className="text-xs text-muted-foreground py-2">暂无章节</p>
            ) : (
              lessons.map((l) => (
                <div
                  key={l.id}
                  className="group flex items-center gap-3 rounded-md border p-3 transition-colors hover:bg-muted/30"
                >
                  <div
                    className="flex flex-1 items-center gap-3 min-w-0 cursor-pointer"
                    onClick={() => setViewingLesson(l)}
                  >
                    <FileText className="size-4 text-muted-foreground shrink-0" />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">{l.title}</p>
                      <div className="flex items-center gap-2 mt-0.5">
                        {l.content && (
                          <span className="text-xs text-muted-foreground line-clamp-1">{l.content}</span>
                        )}
                      </div>
                      <div className="flex items-center gap-2 mt-1">
                        {l.questionIds && l.questionIds.length > 0 && (
                          <Badge variant="outline" className="text-[10px] gap-1">
                            <ListChecks className="size-3" /> {l.questionIds.length} 题
                          </Badge>
                        )}
                        {l.knowledgePointIds && l.knowledgePointIds.length > 0 && (
                          <Badge variant="outline" className="text-[10px] gap-1">
                            <Lightbulb className="size-3" /> {l.knowledgePointIds.length} 知识点
                          </Badge>
                        )}
                      </div>
                    </div>
                  </div>
                  {isAdmin && (
                    <div className="flex shrink-0 gap-0.5 opacity-0 transition-opacity group-hover:opacity-100">
                      <Button variant="ghost" size="icon" className="size-7" onClick={() => openEditLesson(l)}>
                        <Pencil className="size-3.5" />
                      </Button>
                      <Button variant="ghost" size="icon" className="size-7" onClick={() => setDeleteLessonTarget(l)}>
                        <Trash2 className="size-3.5 text-destructive" />
                      </Button>
                    </div>
                  )}
                </div>
              ))
            )}

            {isAdmin && (
              <Button variant="outline" size="sm" className="mt-1" onClick={openCreateLesson}>
                <Plus className="mr-1 size-3" /> 添加章节
              </Button>
            )}
          </div>
        )}
      </CardContent>

      {/* 章节表单弹窗 */}
      <LessonFormDialog
        open={lessonFormOpen}
        onOpenChange={(open) => { setLessonFormOpen(open); if (!open) setEditingLesson(null); }}
        editing={editingLesson}
        isPending={savePending}
        onSubmit={(data) => {
          if (editingLesson) {
            updateLessonMutation.mutate(data);
          } else {
            createLessonMutation.mutate(data);
          }
        }}
      />

      {/* 删除章节确认 */}
      <Dialog open={!!deleteLessonTarget} onOpenChange={() => setDeleteLessonTarget(null)}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>确认删除</DialogTitle>
            <DialogDescription>
              确定要删除章节「{deleteLessonTarget?.title}」吗？此操作不可撤销。
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteLessonTarget(null)}>取消</Button>
            <Button
              variant="destructive"
              disabled={deleteLessonMutation.isPending}
              onClick={() => deleteLessonTarget && deleteLessonMutation.mutate(deleteLessonTarget.id)}
            >
              {deleteLessonMutation.isPending && <Loader2 className="mr-2 size-4 animate-spin" />}
              删除
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 章节详情弹窗 */}
      <LessonDetailDialog
        open={!!viewingLesson}
        onOpenChange={(open) => { if (!open) setViewingLesson(null); }}
        lesson={viewingLesson}
      />
    </Card>
  );
}

export default function CourseDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const isAdmin = useAuthStore((s) => s.user?.role === 'admin');
  const courseId = Number(id);

  const [unitFormOpen, setUnitFormOpen] = useState(false);
  const [editingUnit, setEditingUnit] = useState<CourseUnit | null>(null);
  const [deleteUnitTarget, setDeleteUnitTarget] = useState<CourseUnit | null>(null);

  const { data: course, isLoading: courseLoading } = useQuery({
    queryKey: ['course', courseId],
    queryFn: () => getCourseById(courseId),
    enabled: !!courseId,
  });

  const { data: units, isLoading: unitsLoading } = useQuery({
    queryKey: ['course-units', courseId],
    queryFn: () => getUnitsByCourseId(courseId),
    enabled: !!courseId,
  });

  const createUnitMutation = useMutation({
    mutationFn: (data: { title: string; description?: string; sortOrder?: number }) =>
      createUnit({ courseId, ...data }),
    onSuccess: () => {
      toast.success('单元已创建');
      setUnitFormOpen(false);
      queryClient.invalidateQueries({ queryKey: ['course-units', courseId] });
    },
  });

  const updateUnitMutation = useMutation({
    mutationFn: (data: { title: string; description?: string; sortOrder?: number }) =>
      updateUnit(editingUnit!.id, data),
    onSuccess: () => {
      toast.success('单元已更新');
      setUnitFormOpen(false);
      setEditingUnit(null);
      queryClient.invalidateQueries({ queryKey: ['course-units', courseId] });
    },
  });

  const deleteUnitMutation = useMutation({
    mutationFn: (uid: number) => deleteUnit(uid),
    onSuccess: () => {
      toast.success('单元已删除');
      setDeleteUnitTarget(null);
      queryClient.invalidateQueries({ queryKey: ['course-units', courseId] });
    },
  });

  const openCreateUnit = () => {
    setEditingUnit(null);
    setUnitFormOpen(true);
  };

  const openEditUnit = (u: CourseUnit) => {
    setEditingUnit(u);
    setUnitFormOpen(true);
  };

  const unitSavePending = createUnitMutation.isPending || updateUnitMutation.isPending;

  if (courseLoading) return <PageContainer><LoadingSpinner text="加载课程..." /></PageContainer>;
  if (!course) return <PageContainer><EmptyState description="课程不存在" /></PageContainer>;

  const sortedUnits = units ? [...units].sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0)) : [];

  return (
    <PageContainer>
      {/* 顶部 */}
      <div className="mb-6">
        <Button variant="ghost" size="sm" className="mb-3" onClick={() => navigate('/courses')}>
          <ArrowLeft className="mr-1 size-4" /> 返回课程列表
        </Button>
        <h1 className="text-2xl font-bold">{course.title}</h1>
        {course.description && (
          <p className="mt-1 text-muted-foreground">{course.description}</p>
        )}
      </div>

      {/* 操作栏 */}
      <div className="mb-4 flex items-center justify-between">
        <h2 className="flex items-center gap-2 text-lg font-semibold">
          <span className="inline-block h-5 w-1 rounded-full bg-primary" />
          课程单元
        </h2>
        {isAdmin && (
          <Button onClick={openCreateUnit}>
            <Plus className="mr-2 size-4" /> 新建单元
          </Button>
        )}
      </div>

      {/* 单元列表 */}
      {unitsLoading ? (
        <LoadingSpinner text="加载单元..." />
      ) : !sortedUnits.length ? (
        <EmptyState description="暂无单元，点击上方按钮创建" />
      ) : (
        <div className="space-y-4">
          {sortedUnits.map((unit) => (
            <UnitSection
              key={unit.id}
              unit={unit}
              isAdmin={isAdmin}
              onEditUnit={openEditUnit}
              onDeleteUnit={setDeleteUnitTarget}
            />
          ))}
        </div>
      )}

      {/* 单元表单弹窗 */}
      <UnitFormDialog
        open={unitFormOpen}
        onOpenChange={(open) => { setUnitFormOpen(open); if (!open) setEditingUnit(null); }}
        editing={editingUnit}
        isPending={unitSavePending}
        onSubmit={(data) => {
          if (editingUnit) {
            updateUnitMutation.mutate(data);
          } else {
            createUnitMutation.mutate(data);
          }
        }}
      />

      {/* 删除单元确认 */}
      <Dialog open={!!deleteUnitTarget} onOpenChange={() => setDeleteUnitTarget(null)}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>确认删除</DialogTitle>
            <DialogDescription>
              确定要删除单元「{deleteUnitTarget?.title}」及其所有章节吗？此操作不可撤销。
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteUnitTarget(null)}>取消</Button>
            <Button
              variant="destructive"
              disabled={deleteUnitMutation.isPending}
              onClick={() => deleteUnitTarget && deleteUnitMutation.mutate(deleteUnitTarget.id)}
            >
              {deleteUnitMutation.isPending && <Loader2 className="mr-2 size-4 animate-spin" />}
              删除
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </PageContainer>
  );
}
