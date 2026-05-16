import { useState } from 'react';
import { useQueries } from '@tanstack/react-query';
import {
  Eye, EyeOff, CheckCircle2, XCircle, ListChecks, Lightbulb, ChevronDown, ChevronRight, FileText,
} from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Checkbox } from '@/components/ui/checkbox';
import { Separator } from '@/components/ui/separator';
import { LoadingSpinner } from '@/components/common/LoadingSpinner';
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription,
} from '@/components/ui/dialog';
import { getQuestionById } from '@/api/question';
import { getKnowledgePointById } from '@/api/knowledge-point';
import type { CourseLesson } from '@/types/course';
import type { Question, QuestionType } from '@/types/question';
import { QUESTION_TYPE_MAP, QUESTION_DIFFICULTY_MAP } from '@/types/question';
import type { QuestionDifficulty } from '@/types/question';

interface LessonDetailDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  lesson: CourseLesson | null;
}

const DIFFICULTY_COLORS: Record<string, string> = {
  easy: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400',
  medium: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400',
  hard: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
};

function QuestionCard({ question, index }: { question: Question; index: number }) {
  const [userAnswer, setUserAnswer] = useState('');
  const [selectedOptions, setSelectedOptions] = useState<string[]>([]);
  const [showAnswer, setShowAnswer] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const isChoice = question.type === 'single_choice' || question.type === 'multiple_choice';
  const correctAnswers = question.answer?.split(',').map(s => s.trim()) ?? [];

  const handleSubmit = () => {
    setSubmitted(true);
    setShowAnswer(true);
  };

  const handleReset = () => {
    setSubmitted(false);
    setShowAnswer(false);
    setUserAnswer('');
    setSelectedOptions([]);
  };

  const toggleOption = (label: string) => {
    if (submitted) return;
    if (question.type === 'single_choice') {
      setSelectedOptions([label]);
    } else {
      setSelectedOptions(prev =>
        prev.includes(label) ? prev.filter(l => l !== label) : [...prev, label].sort()
      );
    }
  };

  const isCorrect = () => {
    if (question.type === 'single_choice') {
      return selectedOptions.length === 1 && selectedOptions[0] === question.answer;
    }
    if (question.type === 'multiple_choice') {
      return selectedOptions.length === correctAnswers.length &&
        selectedOptions.every(s => correctAnswers.includes(s));
    }
    return userAnswer.trim().toLowerCase() === question.answer?.trim().toLowerCase();
  };

  return (
    <Card className="border-l-4 border-l-primary/20">
      <CardContent className="py-4 space-y-3">
        {/* 题目头 */}
        <div className="flex items-center gap-2">
          <span className="text-sm font-bold text-primary">{index + 1}.</span>
          <Badge variant="secondary">{QUESTION_TYPE_MAP[question.type as QuestionType]}</Badge>
          <Badge className={`${DIFFICULTY_COLORS[question.difficulty] ?? ''} border-0`}>
            {QUESTION_DIFFICULTY_MAP[question.difficulty as QuestionDifficulty]}
          </Badge>
          {question.courseName && (
            <Badge variant="outline" className="text-[10px]">{question.courseName}</Badge>
          )}
        </div>

        {/* 题干 */}
        <p className="text-sm font-medium leading-relaxed">{question.stem}</p>

        {/* 选项 / 输入 */}
        {isChoice && question.options && (
          <div className="space-y-1.5">
            {question.options.map((opt) => {
              const isSelected = selectedOptions.includes(opt.label);
              const isCorrectOpt = correctAnswers.includes(opt.label);
              let optClass = 'bg-muted/50';
              if (submitted && showAnswer) {
                if (isCorrectOpt) optClass = 'bg-green-50 text-green-700 dark:bg-green-900/20 dark:text-green-400 font-medium';
                else if (isSelected && !isCorrectOpt) optClass = 'bg-red-50 text-red-700 dark:bg-red-900/20 dark:text-red-400';
              } else if (isSelected) {
                optClass = 'bg-primary/10 border-primary/30';
              }

              return (
                <div
                  key={opt.label}
                  className={`flex items-center gap-2 rounded-md border px-3 py-2 text-sm cursor-pointer transition-colors ${optClass}`}
                  onClick={() => toggleOption(opt.label)}
                >
                  {question.type === 'single_choice' ? (
                    <div className={`size-4 rounded-full border-2 shrink-0 flex items-center justify-center ${
                      isSelected ? 'border-primary bg-primary' : 'border-muted-foreground/40'
                    }`}>
                      {isSelected && <div className="size-1.5 rounded-full bg-white" />}
                    </div>
                  ) : (
                    <Checkbox checked={isSelected} className="shrink-0" tabIndex={-1} />
                  )}
                  <span className="font-medium shrink-0">{opt.label}.</span>
                  <span>{opt.content}</span>
                  {submitted && showAnswer && isCorrectOpt && (
                    <CheckCircle2 className="size-4 text-green-600 ml-auto shrink-0" />
                  )}
                  {submitted && showAnswer && isSelected && !isCorrectOpt && (
                    <XCircle className="size-4 text-red-500 ml-auto shrink-0" />
                  )}
                </div>
              );
            })}
          </div>
        )}

        {question.type === 'fill_blank' && (
          <Input
            placeholder="请输入答案"
            value={userAnswer}
            onChange={(e) => !submitted && setUserAnswer(e.target.value)}
            disabled={submitted}
          />
        )}

        {question.type === 'short_answer' && (
          <Textarea
            placeholder="请输入你的回答"
            className="min-h-[60px]"
            value={userAnswer}
            onChange={(e) => !submitted && setUserAnswer(e.target.value)}
            disabled={submitted}
          />
        )}

        {/* 操作按钮 */}
        <div className="flex items-center gap-2">
          {!submitted ? (
            <>
              <Button size="sm" onClick={handleSubmit}>
                提交答案
              </Button>
              <Button size="sm" variant="outline" onClick={() => setShowAnswer(!showAnswer)}>
                {showAnswer ? <EyeOff className="mr-1 size-3" /> : <Eye className="mr-1 size-3" />}
                {showAnswer ? '隐藏答案' : '查看答案'}
              </Button>
            </>
          ) : (
            <>
              <Badge className={isCorrect()
                ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400 border-0'
                : 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400 border-0'
              }>
                {isCorrect() ? '回答正确' : '回答错误'}
              </Badge>
              <Button size="sm" variant="outline" onClick={handleReset}>重新作答</Button>
            </>
          )}
        </div>

        {/* 答案和解析 */}
        {showAnswer && (
          <div className="rounded-md bg-muted/30 p-3 text-sm space-y-1.5">
            <div>
              <span className="font-medium text-primary">正确答案：</span>
              <span>{question.answer}</span>
            </div>
            {question.explanation && (
              <div>
                <span className="font-medium text-primary">解析：</span>
                <span className="text-muted-foreground">{question.explanation}</span>
              </div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

function KnowledgePointItem({ kpId }: { kpId: number }) {
  const [expanded, setExpanded] = useState(false);
  const { data: kp, isLoading } = useQueries({
    queries: [{
      queryKey: ['knowledge-point', kpId],
      queryFn: () => getKnowledgePointById(kpId),
    }],
  })[0];

  if (isLoading) return <div className="text-xs text-muted-foreground py-1">加载中...</div>;
  if (!kp) return <div className="text-xs text-muted-foreground py-1">知识点 #{kpId} 不存在</div>;

  return (
    <div className="rounded-md border transition-colors hover:bg-muted/30">
      <div
        className="flex items-center gap-2 px-3 py-2 cursor-pointer"
        onClick={() => setExpanded(!expanded)}
      >
        {expanded ? <ChevronDown className="size-3.5 shrink-0" /> : <ChevronRight className="size-3.5 shrink-0" />}
        <Lightbulb className="size-3.5 text-amber-500 shrink-0" />
        <span className="text-sm font-medium flex-1 truncate">{kp.name}</span>
        {kp.courseName && <Badge variant="outline" className="text-[10px] shrink-0">{kp.courseName}</Badge>}
        {kp.category && <Badge variant="outline" className="text-[10px] shrink-0">{kp.category}</Badge>}
      </div>
      {expanded && (
        <div className="px-3 pb-3 pt-0">
          <Separator className="mb-2" />
          <p className="text-sm text-muted-foreground leading-relaxed whitespace-pre-wrap">{kp.content}</p>
          {kp.tags && kp.tags.length > 0 && (
            <div className="flex flex-wrap gap-1 mt-2">
              {kp.tags.map(t => (
                <Badge key={t} variant="outline" className="text-[10px]">{t}</Badge>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default function LessonDetailDialog({ open, onOpenChange, lesson }: LessonDetailDialogProps) {
  const questionIds = lesson?.questionIds ?? [];
  const kpIds = lesson?.knowledgePointIds ?? [];

  const questionQueries = useQueries({
    queries: questionIds.map(qid => ({
      queryKey: ['question', qid],
      queryFn: () => getQuestionById(qid),
      enabled: open && questionIds.length > 0,
    })),
  });

  const questionsLoading = questionQueries.some(q => q.isLoading);
  const questions = questionQueries.map(q => q.data).filter((q): q is Question => !!q);

  if (!lesson) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-3xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <FileText className="size-5 text-primary" />
            {lesson.title}
          </DialogTitle>
          <DialogDescription>章节详情 — 查看内容、练习题目、浏览知识点</DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {/* 章节正文 */}
          {lesson.content && (
            <div className="space-y-2">
              <h3 className="flex items-center gap-2 text-sm font-semibold">
                <span className="inline-block h-4 w-1 rounded-full bg-primary" />
                章节内容
              </h3>
              <div className="rounded-md bg-muted/30 p-4 text-sm leading-relaxed whitespace-pre-wrap">
                {lesson.content}
              </div>
            </div>
          )}

          {/* 题目练习 */}
          {questionIds.length > 0 && (
            <div className="space-y-3">
              <h3 className="flex items-center gap-2 text-sm font-semibold">
                <span className="inline-block h-4 w-1 rounded-full bg-primary" />
                <ListChecks className="size-4" />
                题目练习
                <Badge variant="secondary" className="text-[10px]">{questionIds.length} 题</Badge>
              </h3>
              {questionsLoading ? (
                <LoadingSpinner text="加载题目..." />
              ) : (
                <div className="space-y-3">
                  {questions.map((q, idx) => (
                    <QuestionCard key={q.id} question={q} index={idx} />
                  ))}
                </div>
              )}
            </div>
          )}

          {/* 知识点 */}
          {kpIds.length > 0 && (
            <div className="space-y-3">
              <h3 className="flex items-center gap-2 text-sm font-semibold">
                <span className="inline-block h-4 w-1 rounded-full bg-amber-500" />
                <Lightbulb className="size-4" />
                相关知识点
                <Badge variant="secondary" className="text-[10px]">{kpIds.length} 个</Badge>
              </h3>
              <div className="space-y-2">
                {kpIds.map(kpId => (
                  <KnowledgePointItem key={kpId} kpId={kpId} />
                ))}
              </div>
            </div>
          )}

          {/* 空状态 */}
          {!lesson.content && questionIds.length === 0 && kpIds.length === 0 && (
            <p className="text-sm text-muted-foreground text-center py-8">该章节暂无详细内容</p>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
