import { useParams, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { ArrowLeft, CalendarDays, ExternalLink, BookOpen } from 'lucide-react';
import { PageContainer } from '@/components/common/PageContainer';
import { LoadingSpinner } from '@/components/common/LoadingSpinner';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { getMaterialById } from '@/api/material';

function formatDate(dateStr?: string) {
  if (!dateStr) return '';
  return new Date(dateStr).toLocaleDateString('zh-CN', { year: 'numeric', month: 'long', day: 'numeric' });
}

export default function MaterialDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const { data: material, isLoading } = useQuery({
    queryKey: ['material', id],
    queryFn: () => getMaterialById(Number(id)),
    enabled: !!id,
  });

  if (isLoading) {
    return (
      <PageContainer>
        <LoadingSpinner text="加载资料详情..." />
      </PageContainer>
    );
  }

  if (!material) {
    return (
      <PageContainer>
        <div className="py-16 text-center text-muted-foreground">资料不存在或已被删除</div>
      </PageContainer>
    );
  }

  return (
    <PageContainer>
      <Button variant="ghost" size="sm" className="mb-4" onClick={() => navigate('/materials')}>
        <ArrowLeft className="mr-1 size-4" /> 返回列表
      </Button>

      <Card>
        <CardHeader className="bg-gradient-to-r from-primary/5 to-transparent">
          <div className="flex flex-wrap items-center gap-2">
            {material.courseName && <Badge variant="secondary">{material.courseName}</Badge>}
            {material.category && <Badge variant="outline">{material.category}</Badge>}
            {material.sourceType && <Badge variant="outline">{material.sourceType}</Badge>}
          </div>
          <CardTitle className="text-2xl">{material.title}</CardTitle>
          {material.summary && (
            <p className="text-sm text-muted-foreground">{material.summary}</p>
          )}
          <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
            {material.createdAt && (
              <span className="flex items-center gap-1">
                <CalendarDays className="size-3" /> {formatDate(material.createdAt)}
              </span>
            )}
            {material.sourceUrl && (
              <a
                href={material.sourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1 text-primary hover:underline"
                onClick={(e) => e.stopPropagation()}
              >
                <ExternalLink className="size-3" /> 来源链接
              </a>
            )}
          </div>
        </CardHeader>

        {material.tags && material.tags.length > 0 && (
          <>
            <Separator />
            <CardContent className="py-3">
              <div className="flex flex-wrap items-center gap-2">
                <BookOpen className="size-3.5 text-muted-foreground" />
                {material.tags.map((tag) => (
                  <Badge key={tag} variant="outline" className="text-xs">{tag}</Badge>
                ))}
              </div>
            </CardContent>
          </>
        )}

        <Separator />
        <CardContent className="py-6">
          <div className="prose prose-sm max-w-none whitespace-pre-wrap text-sm leading-relaxed">
            {material.content}
          </div>
        </CardContent>
      </Card>
    </PageContainer>
  );
}
