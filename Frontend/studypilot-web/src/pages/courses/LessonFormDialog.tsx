import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { useQuery } from '@tanstack/react-query';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { Loader2, ChevronDown, ChevronUp, X, ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription,
} from '@/components/ui/dialog';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { getQuestionsPage } from '@/api/question';
import { getKnowledgePointsPage } from '@/api/knowledge-point';
import type { CourseLesson } from '@/types/course';
import { QUESTION_TYPE_MAP } from '@/types/question';
import type { QuestionType } from '@/types/question';

interface LessonFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  editing: CourseLesson | null;
  isPending: boolean;
  onSubmit: (data: {
    title: string;
    content?: string;
    sortOrder?: number;
    questionIds?: number[];
    knowledgePointIds?: number[];
  }) => void;
}

const lessonSchema = z.object({
  title: z.string().min(1, '章节标题不能为空'),
  content: z.string().optional(),
  sortOrder: z.number().int().min(0).optional(),
});

type LessonFormData = z.infer<typeof lessonSchema>;

export default function LessonFormDialog({ open, onOpenChange, editing, isPending, onSubmit }: LessonFormDialogProps) {
  const form = useForm<LessonFormData>({
    resolver: zodResolver(lessonSchema),
    defaultValues: { title: '', content: '', sortOrder: 0 },
  });

  const [selectedQuestionIds, setSelectedQuestionIds] = useState<number[]>([]);
  const [selectedKpIds, setSelectedKpIds] = useState<number[]>([]);
  const [showQuestionPicker, setShowQuestionPicker] = useState(false);
  const [showKpPicker, setShowKpPicker] = useState(false);
  const [qPage, setQPage] = useState(0);
  const [qTypeFilter, setQTypeFilter] = useState<string>('all');
  const [kpPage, setKpPage] = useState(0);

  useEffect(() => {
    if (!open) return;
    if (editing) {
      form.reset({
        title: editing.title,
        content: editing.content ?? '',
        sortOrder: editing.sortOrder ?? 0,
      });
      setSelectedQuestionIds(editing.questionIds ?? []);
      setSelectedKpIds(editing.knowledgePointIds ?? []);
    } else {
      form.reset({ title: '', content: '', sortOrder: 0 });
      setSelectedQuestionIds([]);
      setSelectedKpIds([]);
    }
    setShowQuestionPicker(false);
    setShowKpPicker(false);
    setQPage(0);
    setQTypeFilter('all');
    setKpPage(0);
  }, [open, editing, form]);

  const { data: questionsData } = useQuery({
    queryKey: ['lesson-questions', qPage, qTypeFilter],
    queryFn: () => getQuestionsPage(
      { page: qPage, size: 8, sortBy: 'createdAt', sortDir: 'desc' },
      qTypeFilter !== 'all' ? { type: qTypeFilter } : undefined,
    ),
    enabled: open && showQuestionPicker,
  });

  const { data: kpData } = useQuery({
    queryKey: ['lesson-kps', kpPage],
    queryFn: () => getKnowledgePointsPage({ page: kpPage, size: 8, sortBy: 'createdAt', sortDir: 'desc' }),
    enabled: open && showKpPicker,
  });

  const toggleQuestion = (id: number) => {
    setSelectedQuestionIds(prev =>
      prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]
    );
  };

  const toggleKp = (id: number) => {
    setSelectedKpIds(prev =>
      prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]
    );
  };

  const handleSubmit = form.handleSubmit((d) => {
    onSubmit({
      title: d.title,
      content: d.content || undefined,
      sortOrder: d.sortOrder,
      questionIds: selectedQuestionIds.length > 0 ? selectedQuestionIds : undefined,
      knowledgePointIds: selectedKpIds.length > 0 ? selectedKpIds : undefined,
    });
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-2xl max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{editing ? '编辑章节' : '新建章节'}</DialogTitle>
          <DialogDescription>
            {editing ? '修改章节信息' : '填写以下信息创建新章节'}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label>章节标题 <span className="text-destructive">*</span></Label>
            <Input placeholder="如：1.1 软件测试概述" {...form.register('title')} />
            {form.formState.errors.title && (
              <p className="text-xs text-destructive">{form.formState.errors.title.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label>章节内容</Label>
            <Textarea placeholder="章节正文内容（选填）" className="min-h-[80px]" {...form.register('content')} />
          </div>

          <div className="space-y-2">
            <Label>排序序号</Label>
            <Input type="number" min={0} placeholder="0" {...form.register('sortOrder', { valueAsNumber: true })} />
          </div>

          {/* 题目选择器 */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label>关联题目</Label>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => setShowQuestionPicker(!showQuestionPicker)}
              >
                {showQuestionPicker ? <ChevronUp className="mr-1 size-3" /> : <ChevronDown className="mr-1 size-3" />}
                {showQuestionPicker ? '收起' : '选择题目'}
              </Button>
            </div>

            {selectedQuestionIds.length > 0 && (
              <div className="flex flex-wrap gap-1">
                {selectedQuestionIds.map(id => (
                  <Badge key={id} variant="secondary" className="gap-1">
                    题目 #{id}
                    <button type="button" onClick={() => toggleQuestion(id)} className="ml-0.5 hover:text-destructive">
                      <X className="size-3" />
                    </button>
                  </Badge>
                ))}
              </div>
            )}

            {showQuestionPicker && (
              <div className="rounded-md border p-3 space-y-2">
                <Tabs value={qTypeFilter} onValueChange={(v) => { setQTypeFilter(v); setQPage(0); }}>
                  <TabsList className="h-8">
                    <TabsTrigger value="all" className="text-xs px-2.5 h-6">全部</TabsTrigger>
                    <TabsTrigger value="single_choice" className="text-xs px-2.5 h-6">单选题</TabsTrigger>
                    <TabsTrigger value="multiple_choice" className="text-xs px-2.5 h-6">多选题</TabsTrigger>
                    <TabsTrigger value="fill_blank" className="text-xs px-2.5 h-6">填空题</TabsTrigger>
                    <TabsTrigger value="short_answer" className="text-xs px-2.5 h-6">简答题</TabsTrigger>
                  </TabsList>
                </Tabs>
                {!questionsData?.records?.length ? (
                  <p className="text-sm text-muted-foreground text-center py-2">暂无题目</p>
                ) : (
                  <div className="space-y-1.5">
                    {questionsData.records.map(q => (
                      <label key={q.id} className="flex items-start gap-2 cursor-pointer rounded-md p-1.5 hover:bg-muted/50">
                        <Checkbox
                          checked={selectedQuestionIds.includes(q.id)}
                          onCheckedChange={() => toggleQuestion(q.id)}
                          className="mt-0.5"
                        />
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-1.5">
                            <Badge variant="outline" className="text-[10px] shrink-0">
                              {QUESTION_TYPE_MAP[q.type as QuestionType] ?? q.type}
                            </Badge>
                            <span className="text-sm truncate">{q.stem}</span>
                          </div>
                        </div>
                      </label>
                    ))}
                  </div>
                )}
                {questionsData && questionsData.totalPages > 1 && (
                  <div className="flex items-center justify-center gap-2 pt-1">
                    <Button type="button" variant="ghost" size="sm" disabled={qPage <= 0} onClick={() => setQPage(p => p - 1)}>
                      <ChevronLeft className="size-3" />
                    </Button>
                    <span className="text-xs text-muted-foreground">{qPage + 1}/{questionsData.totalPages}</span>
                    <Button type="button" variant="ghost" size="sm" disabled={qPage + 1 >= questionsData.totalPages} onClick={() => setQPage(p => p + 1)}>
                      <ChevronRight className="size-3" />
                    </Button>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* 知识点选择器 */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label>关联知识点</Label>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => setShowKpPicker(!showKpPicker)}
              >
                {showKpPicker ? <ChevronUp className="mr-1 size-3" /> : <ChevronDown className="mr-1 size-3" />}
                {showKpPicker ? '收起' : '选择知识点'}
              </Button>
            </div>

            {selectedKpIds.length > 0 && (
              <div className="flex flex-wrap gap-1">
                {selectedKpIds.map(id => (
                  <Badge key={id} variant="secondary" className="gap-1">
                    知识点 #{id}
                    <button type="button" onClick={() => toggleKp(id)} className="ml-0.5 hover:text-destructive">
                      <X className="size-3" />
                    </button>
                  </Badge>
                ))}
              </div>
            )}

            {showKpPicker && (
              <div className="rounded-md border p-3 space-y-2">
                {!kpData?.records?.length ? (
                  <p className="text-sm text-muted-foreground text-center py-2">暂无知识点</p>
                ) : (
                  <div className="space-y-1.5">
                    {kpData.records.map(kp => (
                      <label key={kp.id} className="flex items-start gap-2 cursor-pointer rounded-md p-1.5 hover:bg-muted/50">
                        <Checkbox
                          checked={selectedKpIds.includes(kp.id)}
                          onCheckedChange={() => toggleKp(kp.id)}
                          className="mt-0.5"
                        />
                        <div className="min-w-0 flex-1">
                          <span className="text-sm">{kp.name}</span>
                          {kp.courseName && (
                            <Badge variant="outline" className="ml-1.5 text-[10px]">{kp.courseName}</Badge>
                          )}
                        </div>
                      </label>
                    ))}
                  </div>
                )}
                {kpData && kpData.totalPages > 1 && (
                  <div className="flex items-center justify-center gap-2 pt-1">
                    <Button type="button" variant="ghost" size="sm" disabled={kpPage <= 0} onClick={() => setKpPage(p => p - 1)}>
                      <ChevronLeft className="size-3" />
                    </Button>
                    <span className="text-xs text-muted-foreground">{kpPage + 1}/{kpData.totalPages}</span>
                    <Button type="button" variant="ghost" size="sm" disabled={kpPage + 1 >= kpData.totalPages} onClick={() => setKpPage(p => p + 1)}>
                      <ChevronRight className="size-3" />
                    </Button>
                  </div>
                )}
              </div>
            )}
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>取消</Button>
            <Button type="submit" disabled={isPending}>
              {isPending && <Loader2 className="mr-2 size-4 animate-spin" />}
              {editing ? '保存' : '创建'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
