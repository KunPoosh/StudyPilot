import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { Plus, Pencil, Trash2, ChevronLeft, ChevronRight, Loader2, ChevronDown, Eye, EyeOff } from 'lucide-react';
import { LoadingSpinner } from '@/components/common/LoadingSpinner';
import { EmptyState } from '@/components/common/EmptyState';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select';
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription,
} from '@/components/ui/dialog';
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useAuthStore } from '@/store/auth-store';
import { getQuestionsPage, createQuestion, updateQuestion, deleteQuestion } from '@/api/question';
import type { Question, QuestionType, QuestionDifficulty, QuestionStatus } from '@/types/question';
import { QUESTION_TYPE_MAP, QUESTION_DIFFICULTY_MAP, QUESTION_STATUS_MAP } from '@/types/question';
import QuestionFormDialog from './QuestionFormDialog';
import type { QuestionFormPayload } from './QuestionFormDialog';

const TYPE_TABS: { value: string; label: string }[] = [
  { value: 'all', label: '全部' },
  { value: 'single_choice', label: '单选题' },
  { value: 'multiple_choice', label: '多选题' },
  { value: 'fill_blank', label: '填空题' },
  { value: 'short_answer', label: '简答题' },
];

const DIFFICULTY_COLORS: Record<QuestionDifficulty, string> = {
  easy: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400',
  medium: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400',
  hard: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
};

export default function QuestionBankPanel() {
  const queryClient = useQueryClient();
  const user = useAuthStore((s) => s.user);
  const isAdmin = user?.role === 'admin';

  const [typeFilter, setTypeFilter] = useState('all');
  const [difficulty, setDifficulty] = useState('all');
  const [status, setStatus] = useState('all');
  const [page, setPage] = useState(0);

  const [formOpen, setFormOpen] = useState(false);
  const [formType, setFormType] = useState<QuestionType>('single_choice');
  const [editingQuestion, setEditingQuestion] = useState<Question | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Question | null>(null);
  const [expandedIds, setExpandedIds] = useState<Set<number>>(new Set());

  const queryParams = {
    type: typeFilter !== 'all' ? typeFilter : undefined,
    difficulty: difficulty !== 'all' ? difficulty : undefined,
    status: status !== 'all' ? status : undefined,
  };

  const { data, isLoading } = useQuery({
    queryKey: ['questions', page, queryParams],
    queryFn: () => getQuestionsPage(
      { page, size: 10, sortBy: 'createdAt', sortDir: 'desc' },
      queryParams,
    ),
  });

  const saveMutation = useMutation({
    mutationFn: async (payload: QuestionFormPayload) => {
      if (editingQuestion) {
        return updateQuestion(editingQuestion.id, payload);
      }
      return createQuestion({ ...payload, createdBy: user?.id });
    },
    onSuccess: () => {
      toast.success(editingQuestion ? '题目已更新' : '题目已创建');
      setFormOpen(false);
      setEditingQuestion(null);
      queryClient.invalidateQueries({ queryKey: ['questions'] });
    },
    onError: () => {
      toast.error('操作失败，请重试');
    },
  });

  const removeMutation = useMutation({
    mutationFn: (id: number) => deleteQuestion(id),
    onSuccess: () => {
      toast.success('题目已删除');
      setDeleteTarget(null);
      queryClient.invalidateQueries({ queryKey: ['questions'] });
    },
  });

  const openCreate = (type: QuestionType) => {
    setEditingQuestion(null);
    setFormType(type);
    setFormOpen(true);
  };

  const openEdit = (q: Question) => {
    setEditingQuestion(q);
    setFormType(q.type);
    setFormOpen(true);
  };

  const toggleExpand = (id: number) => {
    setExpandedIds(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const onTypeTabChange = (value: string) => {
    setTypeFilter(value);
    setPage(0);
  };

  return (
    <div className="space-y-4">
      {/* 顶部操作栏 */}
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Select value={difficulty} onValueChange={(v) => { setDifficulty(v); setPage(0); }}>
            <SelectTrigger>
              <SelectValue placeholder="难度" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">全部难度</SelectItem>
              {Object.entries(QUESTION_DIFFICULTY_MAP).map(([k, v]) => (
                <SelectItem key={k} value={k}>{v}</SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select value={status} onValueChange={(v) => { setStatus(v); setPage(0); }}>
            <SelectTrigger>
              <SelectValue placeholder="状态" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">全部状态</SelectItem>
              {Object.entries(QUESTION_STATUS_MAP).map(([k, v]) => (
                <SelectItem key={k} value={k}>{v}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {isAdmin && (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button>
                <Plus className="mr-2 size-4" /> 新增题目 <ChevronDown className="ml-1 size-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => openCreate('single_choice')}>单选题</DropdownMenuItem>
              <DropdownMenuItem onClick={() => openCreate('multiple_choice')}>多选题</DropdownMenuItem>
              <DropdownMenuItem onClick={() => openCreate('fill_blank')}>填空题</DropdownMenuItem>
              <DropdownMenuItem onClick={() => openCreate('short_answer')}>简答题</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        )}
      </div>

      {/* 类型子页签 */}
      <Tabs value={typeFilter} onValueChange={onTypeTabChange}>
        <TabsList variant="line">
          {TYPE_TABS.map((tab) => (
            <TabsTrigger key={tab.value} value={tab.value}>{tab.label}</TabsTrigger>
          ))}
        </TabsList>

        {/* 所有 tab 共享同一个列表渲染 */}
        {TYPE_TABS.map((tab) => (
          <TabsContent key={tab.value} value={tab.value}>
            {isLoading ? (
              <LoadingSpinner text="加载中..." />
            ) : !data?.records?.length ? (
              <EmptyState description="暂无题目，点击上方按钮新增" />
            ) : (
              <div className="space-y-3">
                {data.records.map((q, idx) => {
                  const expanded = expandedIds.has(q.id);
                  return (
                    <Card key={q.id} className="border-l-4 border-l-primary/30 transition-shadow hover:shadow-md">
                      <CardContent className="py-4">
                        <div className="flex items-start justify-between gap-4">
                          <div className="min-w-0 flex-1">
                            {/* 题目头 */}
                            <div className="flex items-center gap-2 mb-2">
                              <span className="text-sm font-medium text-muted-foreground">
                                {(page * 10) + idx + 1}.
                              </span>
                              <Badge variant="secondary">{QUESTION_TYPE_MAP[q.type]}</Badge>
                              <Badge className={`${DIFFICULTY_COLORS[q.difficulty]} border-0`}>
                                {QUESTION_DIFFICULTY_MAP[q.difficulty]}
                              </Badge>
                              {q.status && q.status !== 'published' && (
                                <Badge variant="outline">{QUESTION_STATUS_MAP[q.status as QuestionStatus]}</Badge>
                              )}
                              {q.courseName && (
                                <Badge variant="outline" className="text-[10px]">{q.courseName}</Badge>
                              )}
                            </div>

                            {/* 题干 */}
                            <p className="text-sm font-medium leading-relaxed">{q.stem}</p>

                            {/* 选项 */}
                            {q.options && q.options.length > 0 && (
                              <div className="mt-2 grid grid-cols-1 gap-1 sm:grid-cols-2">
                                {q.options.map((opt) => {
                                  const isCorrect = q.answer?.split(',').map(s => s.trim()).includes(opt.label);
                                  return (
                                    <div
                                      key={opt.label}
                                      className={`rounded-md px-3 py-1.5 text-sm ${
                                        expanded && isCorrect
                                          ? 'bg-green-50 text-green-700 font-medium dark:bg-green-900/20 dark:text-green-400'
                                          : 'bg-muted/50'
                                      }`}
                                    >
                                      <span className="font-medium">{opt.label}.</span> {opt.content}
                                    </div>
                                  );
                                })}
                              </div>
                            )}

                            {/* 展开的答案和解析 */}
                            {expanded && (
                              <div className="mt-3 space-y-2 rounded-md bg-muted/30 p-3 text-sm">
                                <div>
                                  <span className="font-medium text-primary">答案：</span>
                                  <span>{q.answer}</span>
                                </div>
                                {q.explanation && (
                                  <div>
                                    <span className="font-medium text-primary">解析：</span>
                                    <span className="text-muted-foreground">{q.explanation}</span>
                                  </div>
                                )}
                              </div>
                            )}

                            {/* 标签行 */}
                            <div className="mt-2 flex flex-wrap items-center gap-2">
                              {q.tags?.map((t) => (
                                <Badge key={t} variant="outline" className="text-[10px]">{t}</Badge>
                              ))}
                            </div>
                          </div>

                          {/* 操作按钮 */}
                          <div className="flex shrink-0 flex-col gap-1">
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => toggleExpand(q.id)}
                              title={expanded ? '收起答案' : '查看答案'}
                            >
                              {expanded ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                            </Button>
                            {isAdmin && (
                              <>
                                <Button variant="ghost" size="icon" onClick={() => openEdit(q)}>
                                  <Pencil className="size-4" />
                                </Button>
                                <Button variant="ghost" size="icon" onClick={() => setDeleteTarget(q)}>
                                  <Trash2 className="size-4 text-destructive" />
                                </Button>
                              </>
                            )}
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            )}
          </TabsContent>
        ))}
      </Tabs>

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

      {/* 新建/编辑弹窗 */}
      <QuestionFormDialog
        open={formOpen}
        onOpenChange={(open) => {
          setFormOpen(open);
          if (!open) setEditingQuestion(null);
        }}
        questionType={formType}
        editing={editingQuestion}
        isPending={saveMutation.isPending}
        onSubmit={(payload) => saveMutation.mutate(payload)}
      />

      {/* 删除确认弹窗 */}
      <Dialog open={!!deleteTarget} onOpenChange={() => setDeleteTarget(null)}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>确认删除</DialogTitle>
            <DialogDescription>
              确定要删除该题目吗？此操作不可撤销。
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
    </div>
  );
}
