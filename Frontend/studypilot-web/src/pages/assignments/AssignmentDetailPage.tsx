import { useParams, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  ArrowLeft, Play, RotateCcw, ListChecks, CalendarDays, Clock, Trophy, FileText,
} from 'lucide-react';
import { PageContainer } from '@/components/common/PageContainer';
import { LoadingSpinner } from '@/components/common/LoadingSpinner';
import { EmptyState } from '@/components/common/EmptyState';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { useAuthStore } from '@/store/auth-store';
import { getAssignmentById } from '@/api/assignment';
import { getSubmissionsByAssignment } from '@/api/submission';
import { ASSIGNMENT_STATUS_MAP, SUBMISSION_STATUS_MAP } from '@/types/assignment';
import type { AssignmentStatus, SubmissionStatus } from '@/types/assignment';

function formatDateTime(dateStr?: string) {
  if (!dateStr) return '-';
  return new Date(dateStr).toLocaleString('zh-CN', {
    year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit',
  });
}

export default function AssignmentDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);
  const assignmentId = Number(id);

  const { data: assignment, isLoading } = useQuery({
    queryKey: ['assignment', assignmentId],
    queryFn: () => getAssignmentById(assignmentId),
    enabled: !!assignmentId,
  });

  const { data: submissions, isLoading: subsLoading } = useQuery({
    queryKey: ['submissions', assignmentId],
    queryFn: () => getSubmissionsByAssignment(assignmentId),
    enabled: !!assignmentId,
  });

  const mySubmissions = submissions?.filter(s => s.userId === user?.id) ?? [];
  const hasSubmitted = mySubmissions.length > 0;

  if (isLoading) return <PageContainer><LoadingSpinner text="加载作业..." /></PageContainer>;
  if (!assignment) return <PageContainer><EmptyState description="作业不存在" /></PageContainer>;

  return (
    <PageContainer>
      <Button variant="ghost" size="sm" className="mb-4" onClick={() => navigate('/courses')}>
        <ArrowLeft className="mr-1 size-4" /> 返回课程学习
      </Button>

      {/* 作业信息 */}
      <div className="mb-6">
        <div className="flex items-start gap-3">
          <div className="flex-1 min-w-0">
            <h1 className="text-2xl font-bold">{assignment.title}</h1>
            {assignment.description && (
              <p className="mt-1 text-muted-foreground">{assignment.description}</p>
            )}
          </div>
          <Button onClick={() => navigate(`/assignments/${assignmentId}/take`)}>
            {hasSubmitted ? <RotateCcw className="mr-2 size-4" /> : <Play className="mr-2 size-4" />}
            {hasSubmitted ? '再次作答' : '开始作答'}
          </Button>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-3 text-sm">
          {assignment.status && (
            <Badge variant={assignment.status === 'published' ? 'secondary' : 'outline'}>
              {ASSIGNMENT_STATUS_MAP[assignment.status as AssignmentStatus] ?? assignment.status}
            </Badge>
          )}
          {assignment.questionIds && (
            <span className="flex items-center gap-1 text-muted-foreground">
              <ListChecks className="size-3.5" /> {assignment.questionIds.length} 题
            </span>
          )}
          {assignment.totalScore != null && (
            <span className="flex items-center gap-1 text-muted-foreground">
              <Trophy className="size-3.5" /> 总分 {assignment.totalScore}
            </span>
          )}
          {assignment.deadline && (
            <span className="flex items-center gap-1 text-muted-foreground">
              <CalendarDays className="size-3.5" /> 截止 {formatDateTime(assignment.deadline)}
            </span>
          )}
        </div>
      </div>

      <Separator className="mb-6" />

      {/* 作答记录 */}
      <div>
        <h2 className="flex items-center gap-2 text-lg font-semibold mb-4">
          <span className="inline-block h-5 w-1 rounded-full bg-primary" />
          我的作答记录
        </h2>

        {subsLoading ? (
          <LoadingSpinner text="加载记录..." />
        ) : mySubmissions.length === 0 ? (
          <EmptyState description="暂无作答记录，点击上方按钮开始作答" />
        ) : (
          <div className="space-y-3">
            {mySubmissions.map((sub, idx) => (
              <Card
                key={sub.id}
                className="cursor-pointer transition-shadow hover:shadow-md"
                onClick={() => navigate(`/submissions/${sub.id}`)}
              >
                <CardContent className="py-4">
                  <div className="flex items-center gap-3">
                    <FileText className="size-5 text-primary shrink-0" />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium">第 {mySubmissions.length - idx} 次作答</p>
                      <div className="flex items-center gap-2 mt-1 text-xs text-muted-foreground">
                        {sub.status && (
                          <Badge
                            variant={sub.status === 'graded' ? 'secondary' : 'outline'}
                            className="text-[10px]"
                          >
                            {SUBMISSION_STATUS_MAP[sub.status as SubmissionStatus] ?? sub.status}
                          </Badge>
                        )}
                        {sub.totalScore != null && (
                          <span className="flex items-center gap-1">
                            <Trophy className="size-3" /> {sub.totalScore} 分
                          </span>
                        )}
                        {sub.submittedAt && (
                          <span className="flex items-center gap-1 ml-auto">
                            <Clock className="size-3" /> {formatDateTime(sub.submittedAt)}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </PageContainer>
  );
}
