import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { ArrowLeft, Eye, MessageSquare, CalendarDays, Trash2, Send, Loader2 } from 'lucide-react';
import { PageContainer } from '@/components/common/PageContainer';
import { LoadingSpinner } from '@/components/common/LoadingSpinner';
import { EmptyState } from '@/components/common/EmptyState';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription,
} from '@/components/ui/dialog';
import { useAuthStore } from '@/store/auth-store';
import { getPostById } from '@/api/community';
import { getCommentsByPostId, createComment, deleteComment } from '@/api/comment';
import type { CommunityComment } from '@/types/community';

function formatDate(dateStr?: string) {
  if (!dateStr) return '';
  return new Date(dateStr).toLocaleDateString('zh-CN', { year: 'numeric', month: 'long', day: 'numeric' });
}

function formatDateTime(dateStr?: string) {
  if (!dateStr) return '';
  return new Date(dateStr).toLocaleString('zh-CN', {
    month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit',
  });
}

export default function PostDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const user = useAuthStore((s) => s.user);
  const postId = Number(id);

  const [commentText, setCommentText] = useState('');
  const [deleteTarget, setDeleteTarget] = useState<CommunityComment | null>(null);

  const { data: post, isLoading: postLoading } = useQuery({
    queryKey: ['post', postId],
    queryFn: () => getPostById(postId),
    enabled: !!id,
  });

  const { data: comments, isLoading: commentsLoading } = useQuery({
    queryKey: ['comments', postId],
    queryFn: () => getCommentsByPostId(postId),
    enabled: !!id,
  });

  const addCommentMutation = useMutation({
    mutationFn: () =>
      createComment({ postId, userId: user!.id, content: commentText }),
    onSuccess: () => {
      toast.success('评论发布成功');
      setCommentText('');
      queryClient.invalidateQueries({ queryKey: ['comments', postId] });
      queryClient.invalidateQueries({ queryKey: ['post', postId] });
    },
  });

  const removeCommentMutation = useMutation({
    mutationFn: (cid: number) => deleteComment(cid),
    onSuccess: () => {
      toast.success('评论已删除');
      setDeleteTarget(null);
      queryClient.invalidateQueries({ queryKey: ['comments', postId] });
      queryClient.invalidateQueries({ queryKey: ['post', postId] });
    },
  });

  if (postLoading) {
    return (
      <PageContainer>
        <LoadingSpinner text="加载帖子..." />
      </PageContainer>
    );
  }

  if (!post) {
    return (
      <PageContainer>
        <div className="py-16 text-center text-muted-foreground">帖子不存在或已被删除</div>
      </PageContainer>
    );
  }

  return (
    <PageContainer>
      <Button variant="ghost" size="sm" className="mb-4" onClick={() => navigate('/community')}>
        <ArrowLeft className="mr-1 size-4" /> 返回社区
      </Button>

      {/* Post Detail */}
      <Card className="mb-8">
        <CardHeader className="bg-gradient-to-r from-primary/5 to-transparent">
          <CardTitle className="text-2xl">{post.title}</CardTitle>
          <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
            <span className="flex items-center gap-1">
              <Eye className="size-3" /> {post.viewCount ?? 0} 浏览
            </span>
            <span className="flex items-center gap-1">
              <MessageSquare className="size-3" /> {post.commentCount ?? 0} 评论
            </span>
            {post.createdAt && (
              <span className="flex items-center gap-1">
                <CalendarDays className="size-3" /> {formatDate(post.createdAt)}
              </span>
            )}
          </div>
          {post.tags && post.tags.length > 0 && (
            <div className="flex flex-wrap gap-2 pt-1">
              {post.tags.map((t) => (
                <Badge key={t} variant="outline" className="text-xs">{t}</Badge>
              ))}
            </div>
          )}
        </CardHeader>
        <Separator />
        <CardContent className="py-6">
          <div className="whitespace-pre-wrap text-sm leading-relaxed">
            {post.content}
          </div>
        </CardContent>
      </Card>

      {/* Comment Section */}
      <div>
        <h3 className="mb-4 text-lg font-semibold">
          评论 ({comments?.length ?? 0})
        </h3>

        {/* Add Comment */}
        <Card className="mb-6 bg-accent/50">
          <CardContent className="py-4">
            <Textarea
              placeholder="写下你的评论..."
              className="mb-3 min-h-[80px]"
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
            />
            <div className="flex justify-end">
              <Button
                size="sm"
                disabled={!commentText.trim() || addCommentMutation.isPending}
                onClick={() => addCommentMutation.mutate()}
              >
                {addCommentMutation.isPending ? (
                  <Loader2 className="mr-2 size-4 animate-spin" />
                ) : (
                  <Send className="mr-2 size-4" />
                )}
                发表评论
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Comments List */}
        {commentsLoading ? (
          <LoadingSpinner text="加载评论..." />
        ) : !comments?.length ? (
          <EmptyState description="暂无评论，来抢沙发吧" />
        ) : (
          <div className="space-y-3">
            {comments.map((c) => (
              <Card key={c.id}>
                <CardContent className="py-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <div className="mb-2 flex items-center gap-2 text-xs text-muted-foreground">
                        <Badge variant="secondary" className="text-[10px]">
                          用户 {c.userId}
                        </Badge>
                        {c.createdAt && (
                          <span className="flex items-center gap-1">
                            <CalendarDays className="size-3" /> {formatDateTime(c.createdAt)}
                          </span>
                        )}
                      </div>
                      <p className="whitespace-pre-wrap text-sm">{c.content}</p>
                    </div>
                    {c.userId === user?.id && (
                      <Button
                        variant="ghost"
                        size="icon"
                        className="shrink-0"
                        onClick={() => setDeleteTarget(c)}
                      >
                        <Trash2 className="size-4 text-destructive" />
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* Delete Comment Confirmation */}
      <Dialog open={!!deleteTarget} onOpenChange={() => setDeleteTarget(null)}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>确认删除评论</DialogTitle>
            <DialogDescription>确定要删除这条评论吗？此操作不可撤销。</DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteTarget(null)}>取消</Button>
            <Button
              variant="destructive"
              disabled={removeCommentMutation.isPending}
              onClick={() => deleteTarget && removeCommentMutation.mutate(deleteTarget.id)}
            >
              {removeCommentMutation.isPending && <Loader2 className="mr-2 size-4 animate-spin" />}
              删除
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </PageContainer>
  );
}
