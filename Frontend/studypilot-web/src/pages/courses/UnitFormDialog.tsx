import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription,
} from '@/components/ui/dialog';
import type { CourseUnit } from '@/types/course';

interface UnitFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  editing: CourseUnit | null;
  isPending: boolean;
  onSubmit: (data: { title: string; description?: string; sortOrder?: number }) => void;
}

const unitSchema = z.object({
  title: z.string().min(1, '单元名称不能为空'),
  description: z.string().optional(),
  sortOrder: z.number().int().min(0).optional(),
});

type UnitFormData = z.infer<typeof unitSchema>;

export default function UnitFormDialog({ open, onOpenChange, editing, isPending, onSubmit }: UnitFormDialogProps) {
  const form = useForm<UnitFormData>({
    resolver: zodResolver(unitSchema),
    defaultValues: { title: '', description: '', sortOrder: 0 },
  });

  useEffect(() => {
    if (!open) return;
    if (editing) {
      form.reset({
        title: editing.title,
        description: editing.description ?? '',
        sortOrder: editing.sortOrder ?? 0,
      });
    } else {
      form.reset({ title: '', description: '', sortOrder: 0 });
    }
  }, [open, editing, form]);

  const handleSubmit = form.handleSubmit((d) => {
    onSubmit({
      title: d.title,
      description: d.description || undefined,
      sortOrder: d.sortOrder,
    });
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{editing ? '编辑单元' : '新建单元'}</DialogTitle>
          <DialogDescription>
            {editing ? '修改单元信息' : '填写以下信息创建新单元'}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label>单元名称 <span className="text-destructive">*</span></Label>
            <Input placeholder="如：第一章 软件测试基础" {...form.register('title')} />
            {form.formState.errors.title && (
              <p className="text-xs text-destructive">{form.formState.errors.title.message}</p>
            )}
          </div>
          <div className="space-y-2">
            <Label>单元描述</Label>
            <Textarea placeholder="单元简要描述（选填）" className="min-h-[60px]" {...form.register('description')} />
          </div>
          <div className="space-y-2">
            <Label>排序序号</Label>
            <Input type="number" min={0} placeholder="0" {...form.register('sortOrder', { valueAsNumber: true })} />
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>取消</Button>
            <Button type="submit" disabled={isPending}>
              {isPending && <Loader2 className="mr-2 size-4 animate-spin" />}
              {editing ? '保存' : '创建'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
