import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { Loader2, Plus, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription,
} from '@/components/ui/dialog';
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select';
import type { Question, QuestionType, QuestionOption } from '@/types/question';
import { QUESTION_TYPE_MAP, QUESTION_DIFFICULTY_MAP } from '@/types/question';

interface QuestionFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  questionType: QuestionType;
  editing: Question | null;
  isPending: boolean;
  onSubmit: (data: QuestionFormPayload) => void;
}

export interface QuestionFormPayload {
  type: string;
  stem: string;
  answer: string;
  options?: QuestionOption[];
  difficulty?: string;
  courseName?: string;
  category?: string;
  explanation?: string;
  tags?: string[];
}

const baseSchema = z.object({
  stem: z.string().min(1, '题干不能为空'),
  difficulty: z.string().optional(),
  courseName: z.string().optional(),
  category: z.string().optional(),
  explanation: z.string().optional(),
  tags: z.string().optional(),
});

const OPTION_LABELS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';

function generateLabel(index: number) {
  return OPTION_LABELS[index] ?? String(index + 1);
}

export default function QuestionFormDialog({
  open, onOpenChange, questionType, editing, isPending, onSubmit,
}: QuestionFormDialogProps) {
  const isChoice = questionType === 'single_choice' || questionType === 'multiple_choice';

  const [options, setOptions] = useState<QuestionOption[]>([
    { label: 'A', content: '' },
    { label: 'B', content: '' },
    { label: 'C', content: '' },
    { label: 'D', content: '' },
  ]);

  const [singleAnswer, setSingleAnswer] = useState('');
  const [multipleAnswers, setMultipleAnswers] = useState<string[]>([]);
  const [textAnswer, setTextAnswer] = useState('');

  const form = useForm<z.infer<typeof baseSchema>>({
    resolver: zodResolver(baseSchema),
    defaultValues: {
      stem: '', difficulty: 'easy', courseName: '', category: '', explanation: '', tags: '',
    },
  });

  useEffect(() => {
    if (!open) return;

    if (editing) {
      form.reset({
        stem: editing.stem,
        difficulty: editing.difficulty ?? 'easy',
        courseName: editing.courseName ?? '',
        category: editing.category ?? '',
        explanation: editing.explanation ?? '',
        tags: editing.tags?.join(', ') ?? '',
      });

      if (isChoice && editing.options?.length) {
        setOptions(editing.options.map((o, i) => ({ label: generateLabel(i), content: o.content })));
      } else {
        setOptions([
          { label: 'A', content: '' },
          { label: 'B', content: '' },
          { label: 'C', content: '' },
          { label: 'D', content: '' },
        ]);
      }

      if (questionType === 'single_choice') {
        setSingleAnswer(editing.answer ?? '');
        setMultipleAnswers([]);
        setTextAnswer('');
      } else if (questionType === 'multiple_choice') {
        setMultipleAnswers(editing.answer ? editing.answer.split(',').map(s => s.trim()) : []);
        setSingleAnswer('');
        setTextAnswer('');
      } else {
        setTextAnswer(editing.answer ?? '');
        setSingleAnswer('');
        setMultipleAnswers([]);
      }
    } else {
      form.reset({
        stem: '', difficulty: 'easy', courseName: '', category: '', explanation: '', tags: '',
      });
      setOptions([
        { label: 'A', content: '' },
        { label: 'B', content: '' },
        { label: 'C', content: '' },
        { label: 'D', content: '' },
      ]);
      setSingleAnswer('');
      setMultipleAnswers([]);
      setTextAnswer('');
    }
  }, [open, editing, questionType, isChoice, form]);

  const addOption = () => {
    setOptions(prev => [...prev, { label: generateLabel(prev.length), content: '' }]);
  };

  const removeOption = (index: number) => {
    if (options.length <= 2) return;
    const updated = options
      .filter((_, i) => i !== index)
      .map((o, i) => ({ ...o, label: generateLabel(i) }));
    setOptions(updated);

    const removedLabel = generateLabel(index);
    if (singleAnswer === removedLabel) setSingleAnswer('');
    setMultipleAnswers(prev => prev.filter(a => a !== removedLabel));
  };

  const updateOptionContent = (index: number, content: string) => {
    setOptions(prev => prev.map((o, i) => i === index ? { ...o, content } : o));
  };

  const toggleMultiAnswer = (label: string) => {
    setMultipleAnswers(prev =>
      prev.includes(label) ? prev.filter(a => a !== label) : [...prev, label].sort()
    );
  };

  const handleSubmit = form.handleSubmit((data) => {
    let answer = '';
    if (questionType === 'single_choice') {
      answer = singleAnswer;
    } else if (questionType === 'multiple_choice') {
      answer = multipleAnswers.join(',');
    } else {
      answer = textAnswer;
    }

    if (!answer.trim()) {
      form.setError('stem', { message: '请填写答案' });
      return;
    }

    const tags = data.tags ? data.tags.split(',').map(t => t.trim()).filter(Boolean) : undefined;

    onSubmit({
      type: questionType,
      stem: data.stem,
      answer,
      options: isChoice ? options : undefined,
      difficulty: data.difficulty || undefined,
      courseName: data.courseName || undefined,
      category: data.category || undefined,
      explanation: data.explanation || undefined,
      tags,
    });
  });

  const title = editing
    ? `编辑${QUESTION_TYPE_MAP[questionType]}`
    : `新建${QUESTION_TYPE_MAP[questionType]}`;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-2xl max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>
            {editing ? '修改题目信息' : `填写以下信息创建${QUESTION_TYPE_MAP[questionType]}`}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* 题干 */}
          <div className="space-y-2">
            <Label>题干 <span className="text-destructive">*</span></Label>
            <Textarea
              placeholder="请输入题目内容"
              className="min-h-[80px]"
              {...form.register('stem')}
            />
            {form.formState.errors.stem && (
              <p className="text-xs text-destructive">{form.formState.errors.stem.message}</p>
            )}
          </div>

          {/* 选项 - 仅选择题 */}
          {isChoice && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <Label>选项</Label>
                <Button type="button" variant="outline" size="sm" onClick={addOption}>
                  <Plus className="mr-1 size-3" /> 添加选项
                </Button>
              </div>
              {options.map((opt, idx) => (
                <div key={idx} className="flex items-center gap-2">
                  <span className="w-6 shrink-0 text-center text-sm font-medium text-muted-foreground">
                    {opt.label}
                  </span>
                  <Input
                    placeholder={`选项 ${opt.label} 的内容`}
                    value={opt.content}
                    onChange={(e) => updateOptionContent(idx, e.target.value)}
                    className="flex-1"
                  />
                  {options.length > 2 && (
                    <Button type="button" variant="ghost" size="icon" className="shrink-0" onClick={() => removeOption(idx)}>
                      <Trash2 className="size-4 text-muted-foreground" />
                    </Button>
                  )}
                </div>
              ))}
            </div>
          )}

          {/* 答案 */}
          <div className="space-y-2">
            <Label>答案 <span className="text-destructive">*</span></Label>

            {questionType === 'single_choice' && (
              <Select value={singleAnswer} onValueChange={setSingleAnswer}>
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="请选择正确答案" />
                </SelectTrigger>
                <SelectContent>
                  {options.map((opt) => (
                    <SelectItem key={opt.label} value={opt.label}>
                      {opt.label}. {opt.content || '(未填写)'}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}

            {questionType === 'multiple_choice' && (
              <div className="flex flex-wrap gap-4 rounded-md border p-3">
                {options.map((opt) => (
                  <label key={opt.label} className="flex items-center gap-2 cursor-pointer">
                    <Checkbox
                      checked={multipleAnswers.includes(opt.label)}
                      onCheckedChange={() => toggleMultiAnswer(opt.label)}
                    />
                    <span className="text-sm">
                      {opt.label}. {opt.content || '(未填写)'}
                    </span>
                  </label>
                ))}
              </div>
            )}

            {questionType === 'fill_blank' && (
              <Input
                placeholder="请输入填空答案"
                value={textAnswer}
                onChange={(e) => setTextAnswer(e.target.value)}
              />
            )}

            {questionType === 'short_answer' && (
              <Textarea
                placeholder="请输入参考答案"
                className="min-h-[80px]"
                value={textAnswer}
                onChange={(e) => setTextAnswer(e.target.value)}
              />
            )}
          </div>

          {/* 难度 + 课程 */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>难度</Label>
              <Select
                value={form.watch('difficulty') ?? 'easy'}
                onValueChange={(v) => form.setValue('difficulty', v)}
              >
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(QUESTION_DIFFICULTY_MAP).map(([k, v]) => (
                    <SelectItem key={k} value={k}>{v}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>所属课程</Label>
              <Input placeholder="如：软件测试" {...form.register('courseName')} />
            </div>
          </div>

          {/* 分类 + 标签 */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>分类/章节</Label>
              <Input placeholder="如：单元测试" {...form.register('category')} />
            </div>
            <div className="space-y-2">
              <Label>标签</Label>
              <Input placeholder="多个标签用逗号分隔" {...form.register('tags')} />
            </div>
          </div>

          {/* 解析 */}
          <div className="space-y-2">
            <Label>解析</Label>
            <Textarea
              placeholder="填写题目解析（选填）"
              className="min-h-[60px]"
              {...form.register('explanation')}
            />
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
