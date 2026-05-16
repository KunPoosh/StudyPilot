import { InboxIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

interface EmptyStateProps {
  className?: string;
  icon?: React.ReactNode;
  title?: string;
  description?: string;
}

export function EmptyState({
  className,
  icon,
  title = '暂无数据',
  description,
}: EmptyStateProps) {
  return (
    <div className={cn('flex flex-col items-center justify-center gap-3 py-16', className)}>
      {icon ?? <InboxIcon className="size-12 text-muted-foreground/50" />}
      <h3 className="text-base font-medium text-muted-foreground">{title}</h3>
      {description && <p className="text-sm text-muted-foreground/70">{description}</p>}
    </div>
  );
}
