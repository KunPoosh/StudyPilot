import { useNavigate } from 'react-router-dom';
import { useMutation } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import { ArrowLeft, Loader2 } from 'lucide-react';
import { PageContainer } from '@/components/common/PageContainer';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { useAuthStore } from '@/store/auth-store';
import { createPost } from '@/api/community';

const postSchema = z.object({
  title: z.string().min(1, '标题不能为空').max(200),
  content: z.string().min(1, '内容不能为空'),
  summary: z.string().optional(),
  tags: z.string().optional(),
});

type PostFormData = z.infer<typeof postSchema>;

export default function CreatePostPage() {
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);

  const form = useForm<PostFormData>({
    resolver: zodResolver(postSchema),
    defaultValues: { title: '', content: '', summary: '', tags: '' },
  });

  const mutation = useMutation({
    mutationFn: (data: PostFormData) => {
      const tags = data.tags ? data.tags.split(',').map((t) => t.trim()).filter(Boolean) : undefined;
      return createPost({
        userId: user!.id,
        title: data.title,
        content: data.content,
        summary: data.summary || undefined,
        tags,
      });
    },
    onSuccess: () => {
      toast.success('帖子发布成功');
      navigate('/community');
    },
  });

  const onSubmit = form.handleSubmit((d) => mutation.mutate(d));

  return (
    <PageContainer>
      <Button variant="ghost" size="sm" className="mb-4" onClick={() => navigate('/community')}>
        <ArrowLeft className="mr-1 size-4" /> 返回社区
      </Button>

      <Card>
        <CardContent className="py-6">
          <div className="-mx-4 -mt-2 mb-6 rounded-t-lg bg-gradient-to-r from-primary/8 to-transparent px-4 py-4">
            <h2 className="text-xl font-semibold">发布帖子</h2>
          </div>
          <form onSubmit={onSubmit} className="space-y-5">
            <div className="space-y-2">
              <Label>标题 <span className="text-destructive">*</span></Label>
              <Input placeholder="输入帖子标题" {...form.register('title')} />
              {form.formState.errors.title && (
                <p className="text-xs text-destructive">{form.formState.errors.title.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label>摘要</Label>
              <Input placeholder="可选，简短描述帖子内容" {...form.register('summary')} />
            </div>

            <div className="space-y-2">
              <Label>标签</Label>
              <Input placeholder="多个标签用逗号分隔，如：学习,考试" {...form.register('tags')} />
            </div>

            <div className="space-y-2">
              <Label>内容 <span className="text-destructive">*</span></Label>
              <Textarea
                placeholder="写下你想分享的内容..."
                className="min-h-[200px]"
                {...form.register('content')}
              />
              {form.formState.errors.content && (
                <p className="text-xs text-destructive">{form.formState.errors.content.message}</p>
              )}
            </div>

            <div className="flex justify-end gap-3">
              <Button type="button" variant="outline" onClick={() => navigate('/community')}>
                取消
              </Button>
              <Button type="submit" disabled={mutation.isPending}>
                {mutation.isPending && <Loader2 className="mr-2 size-4 animate-spin" />}
                发布
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </PageContainer>
  );
}
