import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import {
  Loader2, ChevronLeft, ChevronRight, ChevronUp, ChevronDown, X, ArrowUp, ArrowDown,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription,
} from '@/components/ui/dialog';
import { useAuthStore } from '@/store/auth-store';
import { getQuestionsPage } from '@/api/question';
import { createAssignment } from '@/api/assignment';
import type { Question, QuestionType } from '@/types/question';
import { QUESTION_TYPE_MAP } from '@/types/question';

interface AssignmentCreateDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const formSchema = z.object({
  title: z.string().min(1, '作业标题不能为空'),
  description: z.string().optional(),
  deadline: z.string().optional(),
});

type FormData = z.infer<typeof formSchema>;

export default function AssignmentCreateDialog({ open, onOpenChange }: AssignmentCreateDialogProps) {
  const queryClient = useQueryClient();
  const user = useAuthStore((s) => s.user);

  const form = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: { title: '', description: '', deadline: '' },
  });

  const [selectedQuestions, setSelectedQuestions] = useState<Question[]>([]);
  const [showPicker, setShowPicker] = useState(false);
  const [qPage, setQPage] = useState(0);
  const [qTypeFilter, setQTypeFilter] = useState<string>('all');

  useEffect(() => {
    if (!open) return;
    form.reset({ title: '', description: '', deadline: '' });
    setSelectedQuestions([]);
    setShowPicker(false);
    setQPage(0);
    setQTypeFilter('all');
  }, [open, form]);

  const { data: questionsData } = useQuery({
    queryKey: ['assignment-questions', qPage, qTypeFilter],
    queryFn: () => getQuestionsPage(
      { page: qPage, size: 8, sortBy: 'createdAt', sortDir: 'desc' },
      qTypeFilter !== 'all' ? { type: qTypeFilter } : undefined,
    ),
    enabled: open && showPicker,
  });

  const createMutation = useMutation({
    mutationFn: (data: FormData) =>
      createAssignment({
        title: data.title,
        description: data.description || undefined,
        deadline: data.deadline || undefined,
        questionIds: selectedQuestions.map(q => q.id),
        createdBy: user?.id,
      }),
    onSuccess: () => {
      toast.success('作业已创建');
      onOpenChange(false);
      queryClient.invalidateQueries({ queryKey: ['assignments'] });
    },
  });

  const selectedIds = new Set(selectedQuestions.map(q => q.id));

  const toggleQuestion = (q: Question) => {
    if (selectedIds.has(q.id)) {
      setSelectedQuestions(prev => prev.filter(x => x.id !== q.id));
    } else {
      setSelectedQuestions(prev => [...prev, q]);
    }
  };

  const moveQuestion = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= selectedQuestions.length) return;
    setSelectedQuestions(prev => {
      const next = [...prev];
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });
  };

  const removeQuestion = (id: number) => {
    setSelectedQuestions(prev => prev.filter(q => q.id !== id));
  };

  const handleSubmit = form.handleSubmit((d) => createMutation.mutate(d));

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-3xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>新建作业</DialogTitle>
          <DialogDescription>设置作业信息并从题库中选择题目</DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label>作业标题 <span className="text-destructive">*</span></Label>
            <Input placeholder="如：第一章测验" {...form.register('title')} />
            {form.formState.errors.title && (
              <p className="text-xs text-destructive">{form.formState.errors.title.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label>作业描述</Label>
            <Textarea placeholder="作业说明（选填）" className="min-h-[60px]" {...form.register('description')} />
          </div>

          <div className="space-y-2">
            <Label>截止时间</Label>
            <Input type="datetime-local" {...form.register('deadline')} />
          </div>

          {/* 已选题目排序区 */}
          {selectedQuestions.length > 0 && (
            <div className="space-y-2">
              <Label>已选题目 ({selectedQuestions.length} 题)</Label>
              <div className="rounded-md border divide-y max-h-[200px] overflow-y-auto">
                {selectedQuestions.map((q, idx) => (
                  <div key={q.id} className="flex items-center gap-2 px-3 py-2 text-sm">
                    <span className="text-muted-foreground font-mono text-xs w-5 shrink-0 text-right">{idx + 1}</span>
                    <Badge variant="outline" className="text-[10px] shrink-0">
                      {QUESTION_TYPE_MAP[q.type as QuestionType] ?? q.type}
                    </Badge>
                    <span className="flex-1 truncate">{q.stem}</span>
                    <div className="flex shrink-0 gap-0.5">
                      <Button
                        type="button" variant="ghost" size="icon" className="size-6"
                        disabled={idx === 0}
                        onClick={() => moveQuestion(idx, -1)}
                      >
                        <ArrowUp className="size-3" />
                      </Button>
                      <Button
                        type="button" variant="ghost" size="icon" className="size-6"
                        disabled={idx === selectedQuestions.length - 1}
                        onClick={() => moveQuestion(idx, 1)}
                      >
                        <ArrowDown className="size-3" />
                      </Button>
                      <Button
                        type="button" variant="ghost" size="icon" className="size-6"
                        onClick={() => removeQuestion(q.id)}
                      >
                        <X className="size-3 text-destructive" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 题目选择器 */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label>从题库添加题目</Label>
              <Button
                type="button" variant="ghost" size="sm"
                onClick={() => setShowPicker(!showPicker)}
              >
                {showPicker ? <ChevronUp className="mr-1 size-3" /> : <ChevronDown className="mr-1 size-3" />}
                {showPicker ? '收起' : '展开选题'}
              </Button>
            </div>

            {showPicker && (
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
                          checked={selectedIds.has(q.id)}
                          onCheckedChange={() => toggleQuestion(q)}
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

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>取消</Button>
            <Button type="submit" disabled={createMutation.isPending || selectedQuestions.length === 0}>
              {createMutation.isPending && <Loader2 className="mr-2 size-4 animate-spin" />}
              创建作业
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
