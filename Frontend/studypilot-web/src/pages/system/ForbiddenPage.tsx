import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';

export default function ForbiddenPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4">
      <h1 className="text-6xl font-bold text-muted-foreground">403</h1>
      <p className="text-lg text-muted-foreground">没有权限访问此页面</p>
      <Button asChild variant="outline">
        <Link to="/home">返回首页</Link>
      </Button>
    </div>
  );
}
