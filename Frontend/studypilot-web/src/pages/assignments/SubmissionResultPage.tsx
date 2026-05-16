import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useQueries } from '@tanstack/react-query';
import {
  ArrowLeft, CheckCircle2, XCircle, Trophy, Clock,
} from 'lucide-react';
import { PageContainer } from '@/components/common/PageContainer';
import { LoadingSpinner } from '@/components/common/LoadingSpinner';
import { EmptyState } from '@/components/common/EmptyState';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { getSubmissionById } from '@/api/submission';
import { getQuestionById } from '@/api/question';
import { SUBMISSION_STATUS_MAP } from '@/types/assignment';
import { QUESTION_TYPE_MAP, QUESTION_DIFFICULTY_MAP } from '@/types/question';
import type { SubmissionStatus } from '@/types/assignment';
import type { Question, QuestionType, QuestionDifficulty } from '@/types/question';

const DIFFICULTY_COLORS: Record<string, string> = {
  easy: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400',
  medium: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400',
  hard: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
};

function formatDateTime(dateStr?: string) {
  if (!dateStr) return '-';
  return new Date(dateStr).toLocaleString('zh-CN', {
    year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit',
  });
}

export default function SubmissionResultPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const submissionId = Number(id);

  const { data: submission, isLoading } = useQuery({
    queryKey: ['submission', submissionId],
    queryFn: () => getSubmissionById(submissionId),
    enabled: !!submissionId,
  });

  const answersList = submission?.answers ?? [];
  const questionIds = answersList.map(a => a.questionId);

  const questionQueries = useQueries({
    queries: questionIds.map(qid => ({
      queryKey: ['question', qid],
      queryFn: () => getQuestionById(qid),
      enabled: questionIds.length > 0,
    })),
  });

  const questionsLoading = questionQueries.some(q => q.isLoading);
  const questionsMap = new Map<number, Question>();
  questionQueries.forEach(q => {
    if (q.data) questionsMap.set(q.data.id, q.data);
  });

  const correctCount = answersList.filter(a => a.correct).length;
  const totalCount = answersList.length;

  if (isLoading || questionsLoading) {
    return <PageContainer><LoadingSpinner text="加载结果..." /></PageContainer>;
  }
  if (!submission) {
    return <PageContainer><EmptyState description="提交记录不存在" /></PageContainer>;
  }

  return (
    <PageContainer>
      <div className="mx-auto max-w-2xl">
        <Button variant="ghost" size="sm" className="mb-4" onClick={() => navigate(`/assignments/${submission.assignmentId}`)}>
          <ArrowLeft className="mr-1 size-4" /> 返回作业详情
        </Button>

        {/* 总览 */}
        <Card className="mb-6">
          <CardContent className="py-5">
            <h1 className="text-xl font-bold mb-3">作答结果</h1>
            <div className="flex flex-wrap items-center gap-4 text-sm">
              {submission.status && (
                <Badge variant="secondary">
                  {SUBMISSION_STATUS_MAP[submission.status as SubmissionStatus] ?? submission.status}
                </Badge>
              )}
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="size-4 text-green-600" />
                正确 {correctCount} / {totalCount}
              </span>
              {submission.totalScore != null && (
                <span className="flex items-center gap-1.5">
                  <Trophy className="size-4 text-amber-500" />
                  得分 {submission.totalScore}
                </span>
              )}
              {submission.submittedAt && (
                <span className="flex items-center gap-1.5 text-muted-foreground">
                  <Clock className="size-4" />
                  {formatDateTime(submission.submittedAt)}
                </span>
              )}
            </div>

            {/* 正确率进度条 */}
            <div className="mt-4">
              <div className="h-3 w-full rounded-full bg-muted overflow-hidden">
                <div
                  className="h-full rounded-full bg-green-500 transition-all duration-500"
                  style={{ width: `${totalCount > 0 ? (correctCount / totalCount) * 100 : 0}%` }}
                />
              </div>
              <p className="mt-1 text-xs text-muted-foreground text-right">
                正确率 {totalCount > 0 ? Math.round((correctCount / totalCount) * 100) : 0}%
              </p>
            </div>
          </CardContent>
        </Card>

        <Separator className="mb-6" />

        {/* 逐题详情 */}
        <div className="space-y-4">
          {answersList.map((ans, idx) => {
            const question = questionsMap.get(ans.questionId);
            if (!question) return null;

            const isCorrect = ans.correct;
            const correctAnswers = question.answer?.split(',').map(s => s.trim()) ?? [];

            return (
              <Card
                key={ans.questionId}
                className={`border-l-4 ${isCorrect ? 'border-l-green-500' : 'border-l-red-500'}`}
              >
                <CardContent className="py-4 space-y-3">
                  {/* 题目头 */}
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-bold text-primary">{idx + 1}.</span>
                    <Badge variant="secondary">
                      {QUESTION_TYPE_MAP[question.type as QuestionType]}
                    </Badge>
                    <Badge className={`${DIFFICULTY_COLORS[question.difficulty] ?? ''} border-0`}>
                      {QUESTION_DIFFICULTY_MAP[question.difficulty as QuestionDifficulty]}
                    </Badge>
                    {isCorrect ? (
                      <Badge className="bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400 border-0 ml-auto">
                        <CheckCircle2 className="mr-1 size-3" /> 正确
                      </Badge>
                    ) : (
                      <Badge className="bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400 border-0 ml-auto">
                        <XCircle className="mr-1 size-3" /> 错误
                      </Badge>
                    )}
                  </div>

                  {/* 题干 */}
                  <p className="text-sm font-medium leading-relaxed">{question.stem}</p>

                  {/* 选项 */}
                  {(question.type === 'single_choice' || question.type === 'multiple_choice') && question.options && (
                    <div className="space-y-1.5">
                      {question.options.map((opt) => {
                        const userSelected = ans.answer?.split(',').map(s => s.trim()).includes(opt.label);
                        const isCorrectOpt = correctAnswers.includes(opt.label);

                        let optClass = 'bg-muted/30';
                        if (isCorrectOpt) {
                          optClass = 'bg-green-50 text-green-700 dark:bg-green-900/20 dark:text-green-400 font-medium';
                        } else if (userSelected && !isCorrectOpt) {
                          optClass = 'bg-red-50 text-red-700 dark:bg-red-900/20 dark:text-red-400';
                        }

                        return (
                          <div key={opt.label} className={`flex items-center gap-2 rounded-md border px-3 py-2 text-sm ${optClass}`}>
                            <span className="font-medium shrink-0">{opt.label}.</span>
                            <span className="flex-1">{opt.content}</span>
                            {isCorrectOpt && <CheckCircle2 className="size-4 text-green-600 shrink-0" />}
                            {userSelected && !isCorrectOpt && <XCircle className="size-4 text-red-500 shrink-0" />}
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {/* 非选择题答案对比 */}
                  {(question.type === 'fill_blank' || question.type === 'short_answer') && (
                    <div className="space-y-1.5 text-sm">
                      <div className="rounded-md border px-3 py-2">
                        <span className="text-muted-foreground">你的答案：</span>
                        <span className={isCorrect ? 'text-green-700' : 'text-red-700'}>
                          {ans.answer || '（未作答）'}
                        </span>
                      </div>
                      <div className="rounded-md bg-green-50 dark:bg-green-900/20 px-3 py-2">
                        <span className="text-muted-foreground">正确答案：</span>
                        <span className="text-green-700 dark:text-green-400 font-medium">{question.answer}</span>
                      </div>
                    </div>
                  )}

                  {/* 解析 */}
                  {question.explanation && (
                    <div className="rounded-md bg-muted/30 p-3 text-sm">
                      <span className="font-medium text-primary">解析：</span>
                      <span className="text-muted-foreground">{question.explanation}</span>
                    </div>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>
    </PageContainer>
  );
}
