import { useCallback, useEffect, useRef, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQueries, useQuery, useMutation } from '@tanstack/react-query';
import { toast } from 'sonner';
import {
  ArrowLeft, ChevronLeft, ChevronRight, Loader2, Send, CheckCircle2,
} from 'lucide-react';
import { PageContainer } from '@/components/common/PageContainer';
import { LoadingSpinner } from '@/components/common/LoadingSpinner';
import { EmptyState } from '@/components/common/EmptyState';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription,
} from '@/components/ui/dialog';
import { useAuthStore } from '@/store/auth-store';
import { getAssignmentById } from '@/api/assignment';
import { getQuestionById } from '@/api/question';
import { createSubmission } from '@/api/submission';
import type { Question } from '@/types/question';
import { QUESTION_TYPE_MAP, QUESTION_DIFFICULTY_MAP } from '@/types/question';
import type { QuestionType, QuestionDifficulty } from '@/types/question';
import type { SubmissionAnswer } from '@/types/assignment';

const DIFFICULTY_COLORS: Record<string, string> = {
  easy: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400',
  medium: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400',
  hard: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
};

export default function AssignmentTakePage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);
  const assignmentId = Number(id);

  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [multiAnswers, setMultiAnswers] = useState<Record<number, string[]>>({});
  const [confirmOpen, setConfirmOpen] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);

  const { data: assignment, isLoading: assignLoading } = useQuery({
    queryKey: ['assignment', assignmentId],
    queryFn: () => getAssignmentById(assignmentId),
    enabled: !!assignmentId,
  });

  const questionIds = assignment?.questionIds ?? [];

  const questionQueries = useQueries({
    queries: questionIds.map(qid => ({
      queryKey: ['question', qid],
      queryFn: () => getQuestionById(qid),
      enabled: questionIds.length > 0,
    })),
  });

  const questionsLoading = questionQueries.some(q => q.isLoading);
  const questions = questionQueries.map(q => q.data).filter((q): q is Question => !!q);

  const submitMutation = useMutation({
    mutationFn: () => {
      const submissionAnswers: SubmissionAnswer[] = questions.map(q => {
        let answer = '';
        if (q.type === 'multiple_choice') {
          answer = (multiAnswers[q.id] ?? []).sort().join(',');
        } else {
          answer = answers[q.id] ?? '';
        }
        const correct = answer.trim().toLowerCase() === q.answer?.trim().toLowerCase();
        return { questionId: q.id, answer, correct };
      });
      return createSubmission({
        assignmentId,
        userId: user!.id!,
        answers: submissionAnswers,
      });
    },
    onSuccess: (data) => {
      toast.success('作业已提交');
      setConfirmOpen(false);
      navigate(`/submissions/${data.id}`, { replace: true });
    },
  });

  const currentQuestion = questions[currentIndex];
  const total = questions.length;

  const goTo = useCallback((idx: number) => {
    if (idx >= 0 && idx < total) {
      setCurrentIndex(idx);
      cardRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, [total]);

  const handleSingleSelect = (questionId: number, label: string) => {
    setAnswers(prev => ({ ...prev, [questionId]: label }));
    setTimeout(() => goTo(currentIndex + 1), 350);
  };

  const handleMultiToggle = (questionId: number, label: string) => {
    setMultiAnswers(prev => {
      const current = prev[questionId] ?? [];
      const next = current.includes(label)
        ? current.filter(l => l !== label)
        : [...current, label].sort();
      return { ...prev, [questionId]: next };
    });
  };

  const handleTextChange = (questionId: number, value: string) => {
    setAnswers(prev => ({ ...prev, [questionId]: value }));
  };

  const answeredCount = questions.filter(q => {
    if (q.type === 'multiple_choice') return (multiAnswers[q.id] ?? []).length > 0;
    return !!answers[q.id];
  }).length;

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft') goTo(currentIndex - 1);
      if (e.key === 'ArrowRight') goTo(currentIndex + 1);
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [currentIndex, goTo]);

  if (assignLoading || questionsLoading) {
    return <PageContainer><LoadingSpinner text="加载题目..." /></PageContainer>;
  }
  if (!assignment || questions.length === 0) {
    return <PageContainer><EmptyState description="作业无题目或不存在" /></PageContainer>;
  }

  return (
    <PageContainer>
      <div className="mx-auto max-w-2xl" ref={cardRef}>
        {/* 顶部进度 */}
        <div className="mb-6">
          <Button variant="ghost" size="sm" className="mb-3" onClick={() => navigate(`/assignments/${assignmentId}`)}>
            <ArrowLeft className="mr-1 size-4" /> 返回作业详情
          </Button>
          <h1 className="text-xl font-bold mb-2">{assignment.title}</h1>
          <div className="flex items-center gap-3 text-sm text-muted-foreground mb-3">
            <span>第 {currentIndex + 1} / {total} 题</span>
            <span>已答 {answeredCount} / {total}</span>
          </div>
          <div className="h-2 w-full rounded-full bg-muted overflow-hidden">
            <div
              className="h-full rounded-full bg-primary transition-all duration-300"
              style={{ width: `${((currentIndex + 1) / total) * 100}%` }}
            />
          </div>
        </div>

        {/* 题目导航圆点 */}
        <div className="mb-4 flex flex-wrap gap-1.5">
          {questions.map((q, idx) => {
            const answered = q.type === 'multiple_choice'
              ? (multiAnswers[q.id] ?? []).length > 0
              : !!answers[q.id];
            return (
              <button
                key={q.id}
                className={`size-7 rounded-md text-xs font-medium border transition-colors ${
                  idx === currentIndex
                    ? 'bg-primary text-primary-foreground border-primary'
                    : answered
                      ? 'bg-green-100 text-green-700 border-green-300 dark:bg-green-900/30 dark:text-green-400 dark:border-green-700'
                      : 'bg-muted hover:bg-muted/80 border-transparent'
                }`}
                onClick={() => goTo(idx)}
              >
                {idx + 1}
              </button>
            );
          })}
        </div>

        {/* 当前题目 */}
        {currentQuestion && (
          <Card className="border-l-4 border-l-primary/30">
            <CardContent className="py-5 space-y-4">
              <div className="flex items-center gap-2">
                <span className="text-lg font-bold text-primary">{currentIndex + 1}.</span>
                <Badge variant="secondary">
                  {QUESTION_TYPE_MAP[currentQuestion.type as QuestionType]}
                </Badge>
                <Badge className={`${DIFFICULTY_COLORS[currentQuestion.difficulty] ?? ''} border-0`}>
                  {QUESTION_DIFFICULTY_MAP[currentQuestion.difficulty as QuestionDifficulty]}
                </Badge>
              </div>

              <p className="text-base font-medium leading-relaxed">{currentQuestion.stem}</p>

              {/* 单选 */}
              {currentQuestion.type === 'single_choice' && currentQuestion.options && (
                <div className="space-y-2">
                  {currentQuestion.options.map((opt) => {
                    const selected = answers[currentQuestion.id] === opt.label;
                    return (
                      <div
                        key={opt.label}
                        className={`flex items-center gap-3 rounded-lg border px-4 py-3 cursor-pointer transition-colors ${
                          selected ? 'bg-primary/10 border-primary/40' : 'hover:bg-muted/50'
                        }`}
                        onClick={() => handleSingleSelect(currentQuestion.id, opt.label)}
                      >
                        <div className={`size-5 rounded-full border-2 shrink-0 flex items-center justify-center ${
                          selected ? 'border-primary bg-primary' : 'border-muted-foreground/40'
                        }`}>
                          {selected && <div className="size-2 rounded-full bg-white" />}
                        </div>
                        <span className="font-medium shrink-0">{opt.label}.</span>
                        <span>{opt.content}</span>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* 多选 */}
              {currentQuestion.type === 'multiple_choice' && currentQuestion.options && (
                <div className="space-y-2">
                  {currentQuestion.options.map((opt) => {
                    const selected = (multiAnswers[currentQuestion.id] ?? []).includes(opt.label);
                    return (
                      <div
                        key={opt.label}
                        className={`flex items-center gap-3 rounded-lg border px-4 py-3 cursor-pointer transition-colors ${
                          selected ? 'bg-primary/10 border-primary/40' : 'hover:bg-muted/50'
                        }`}
                        onClick={() => handleMultiToggle(currentQuestion.id, opt.label)}
                      >
                        <Checkbox checked={selected} className="shrink-0" tabIndex={-1} />
                        <span className="font-medium shrink-0">{opt.label}.</span>
                        <span>{opt.content}</span>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* 填空 */}
              {currentQuestion.type === 'fill_blank' && (
                <Input
                  placeholder="请输入答案"
                  value={answers[currentQuestion.id] ?? ''}
                  onChange={(e) => handleTextChange(currentQuestion.id, e.target.value)}
                />
              )}

              {/* 简答 */}
              {currentQuestion.type === 'short_answer' && (
                <Textarea
                  placeholder="请输入你的回答"
                  className="min-h-[100px]"
                  value={answers[currentQuestion.id] ?? ''}
                  onChange={(e) => handleTextChange(currentQuestion.id, e.target.value)}
                />
              )}
            </CardContent>
          </Card>
        )}

        {/* 导航按钮 */}
        <div className="mt-6 flex items-center justify-between">
          <Button
            variant="outline"
            disabled={currentIndex <= 0}
            onClick={() => goTo(currentIndex - 1)}
          >
            <ChevronLeft className="mr-1 size-4" /> 上一题
          </Button>

          {currentIndex < total - 1 ? (
            <Button onClick={() => goTo(currentIndex + 1)}>
              下一题 <ChevronRight className="ml-1 size-4" />
            </Button>
          ) : (
            <Button onClick={() => setConfirmOpen(true)}>
              <Send className="mr-2 size-4" /> 提交作业
            </Button>
          )}
        </div>

        {/* 已答统计 */}
        <div className="mt-4 text-center text-sm text-muted-foreground">
          {answeredCount === total ? (
            <span className="flex items-center justify-center gap-1 text-green-600">
              <CheckCircle2 className="size-4" /> 所有题目已作答
            </span>
          ) : (
            <span>还有 {total - answeredCount} 题未作答</span>
          )}
        </div>
      </div>

      {/* 提交确认弹窗 */}
      <Dialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>确认提交</DialogTitle>
            <DialogDescription>
              已作答 {answeredCount}/{total} 题。
              {answeredCount < total && ` 还有 ${total - answeredCount} 题未作答。`}
              确定要提交吗？
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setConfirmOpen(false)}>继续作答</Button>
            <Button disabled={submitMutation.isPending} onClick={() => submitMutation.mutate()}>
              {submitMutation.isPending && <Loader2 className="mr-2 size-4 animate-spin" />}
              确认提交
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </PageContainer>
  );
}
