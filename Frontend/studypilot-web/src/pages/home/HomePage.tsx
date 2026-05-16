import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { BookOpen, BotMessageSquare, Users, ArrowRight, Eye, MessageSquare, CalendarDays, GraduationCap } from 'lucide-react';
import { PageContainer } from '@/components/common/PageContainer';
import { LoadingSpinner } from '@/components/common/LoadingSpinner';
import { EmptyState } from '@/components/common/EmptyState';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { useAuthStore } from '@/store/auth-store';
import { getMaterialsPage } from '@/api/material';
import { getPostsPage } from '@/api/community';

const quickLinks = [
  { label: '学习资料', to: '/materials', icon: BookOpen, desc: '浏览课程知识库', color: 'text-primary', bg: 'bg-primary/10' },
  { label: '课程学习', to: '/courses', icon: GraduationCap, desc: '系统化课程体系', color: 'text-violet-600', bg: 'bg-violet-500/10' },
  { label: 'AI 问答', to: '/ai-chat', icon: BotMessageSquare, desc: '智能问答助手', color: 'text-emerald-600', bg: 'bg-emerald-500/10' },
  { label: '学习社区', to: '/community', icon: Users, desc: '交流学习心得', color: 'text-amber-600', bg: 'bg-amber-500/10' },
];

function formatDate(dateStr?: string) {
  if (!dateStr) return '';
  return new Date(dateStr).toLocaleDateString('zh-CN', { month: 'short', day: 'numeric' });
}

export default function HomePage() {
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);

  const { data: materialsData, isLoading: materialsLoading } = useQuery({
    queryKey: ['home-materials'],
    queryFn: () => getMaterialsPage({ page: 0, size: 5, sortBy: 'createdAt', sortDir: 'desc' }),
  });

  const { data: postsData, isLoading: postsLoading } = useQuery({
    queryKey: ['home-posts'],
    queryFn: () => getPostsPage({ page: 0, size: 5, sortBy: 'createdAt', sortDir: 'desc' }),
  });

  return (
    <PageContainer>
      {/* Welcome */}
      <div className="mb-8 rounded-xl bg-gradient-to-r from-primary/10 via-primary/5 to-transparent p-6">
        <h1 className="text-3xl font-bold tracking-tight">
          你好，{user?.nickname || user?.username || '同学'} 👋
        </h1>
        <p className="mt-1 text-muted-foreground">欢迎回到 StudyPilot 智能伴学平台</p>
      </div>

      {/* Quick Links */}
      <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {quickLinks.map((link) => (
          <Card
            key={link.to}
            className="group cursor-pointer transition-shadow hover:shadow-md"
            onClick={() => navigate(link.to)}
          >
            <CardContent className="flex items-center gap-4 py-5">
              <div className={`flex size-11 shrink-0 items-center justify-center rounded-lg ${link.bg}`}>
                <link.icon className={`size-5 ${link.color}`} />
              </div>
              <div className="flex-1">
                <p className="text-sm font-semibold">{link.label}</p>
                <p className="text-xs text-muted-foreground">{link.desc}</p>
              </div>
              <ArrowRight className="size-4 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100" />
            </CardContent>
          </Card>
        ))}
      </div>

      <Separator className="mb-8" />

      {/* Two-column: Materials + Posts */}
      <div className="grid gap-8 lg:grid-cols-2">
        {/* Latest Materials */}
        <section>
          <div className="mb-4 flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-lg font-semibold">
              <span className="inline-block h-5 w-1 rounded-full bg-primary" />
              最新学习资料
            </h2>
            <Button variant="ghost" size="sm" onClick={() => navigate('/materials')}>
              查看全部 <ArrowRight className="ml-1 size-3.5" />
            </Button>
          </div>

          {materialsLoading ? (
            <LoadingSpinner text="加载中..." />
          ) : !materialsData?.records?.length ? (
            <EmptyState description="暂无学习资料" />
          ) : (
            <div className="space-y-3">
              {materialsData.records.map((m) => (
                <Card
                  key={m.id}
                  className="cursor-pointer transition-shadow hover:shadow-md"
                  onClick={() => navigate(`/materials/${m.id}`)}
                >
                  <CardContent className="py-4">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium">{m.title}</p>
                        {m.summary && (
                          <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">{m.summary}</p>
                        )}
                      </div>
                      {m.category && <Badge variant="secondary" className="shrink-0">{m.category}</Badge>}
                    </div>
                    <div className="mt-2 flex items-center gap-2 text-xs text-muted-foreground">
                      {m.courseName && <span>{m.courseName}</span>}
                      {m.courseName && m.createdAt && <span>·</span>}
                      {m.createdAt && (
                        <span className="flex items-center gap-1">
                          <CalendarDays className="size-3" />
                          {formatDate(m.createdAt)}
                        </span>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </section>

        {/* Latest Posts */}
        <section>
          <div className="mb-4 flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-lg font-semibold">
              <span className="inline-block h-5 w-1 rounded-full bg-amber-500" />
              最新社区帖子
            </h2>
            <Button variant="ghost" size="sm" onClick={() => navigate('/community')}>
              查看全部 <ArrowRight className="ml-1 size-3.5" />
            </Button>
          </div>

          {postsLoading ? (
            <LoadingSpinner text="加载中..." />
          ) : !postsData?.records?.length ? (
            <EmptyState description="暂无社区帖子" />
          ) : (
            <div className="space-y-3">
              {postsData.records.map((p) => (
                <Card
                  key={p.id}
                  className="cursor-pointer transition-shadow hover:shadow-md"
                  onClick={() => navigate(`/community/${p.id}`)}
                >
                  <CardContent className="py-4">
                    <p className="truncate text-sm font-medium">{p.title}</p>
                    {p.summary && (
                      <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">{p.summary}</p>
                    )}
                    <div className="mt-2 flex items-center gap-3 text-xs text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <Eye className="size-3" /> {p.viewCount ?? 0}
                      </span>
                      <span className="flex items-center gap-1">
                        <MessageSquare className="size-3" /> {p.commentCount ?? 0}
                      </span>
                      {p.createdAt && (
                        <span className="flex items-center gap-1">
                          <CalendarDays className="size-3" />
                          {formatDate(p.createdAt)}
                        </span>
                      )}
                      {p.tags?.slice(0, 2).map((t) => (
                        <Badge key={t} variant="outline" className="text-[10px]">{t}</Badge>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </section>
      </div>
    </PageContainer>
  );
}
