import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { Loader2, Send } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

export type ChatMode = 'chat' | 'rag';

interface Props {
  disabled?: boolean;
  onSend: (content: string) => void;
  mode: ChatMode;
  onModeChange: (mode: ChatMode) => void;
  /** 已有会话时锁定模式（沿用 session.chat_mode） */
  modeLocked?: boolean;
}

const MAX_HEIGHT = 200;

export function ChatInput({ disabled, onSend, mode, onModeChange, modeLocked }: Props) {
  const [value, setValue] = useState('');
  const ref = useRef<HTMLTextAreaElement>(null);

  // 自适应高度
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, MAX_HEIGHT)}px`;
  }, [value]);

  const handleSubmit = () => {
    const trimmed = value.trim();
    if (!trimmed || disabled) return;
    onSend(trimmed);
    setValue('');
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault();
      handleSubmit();
    }
  };

  return (
    <div className="border-t bg-background px-4 py-3">
      <div className="mx-auto mb-2 flex max-w-3xl items-center gap-2 text-xs text-muted-foreground">
        <span>模式</span>
        <Select
          value={mode}
          onValueChange={(v) => onModeChange(v as ChatMode)}
          disabled={modeLocked || disabled}
        >
          <SelectTrigger size="sm" className="h-7 w-28 text-xs">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="chat">普通对话</SelectItem>
            <SelectItem value="rag">知识库 RAG</SelectItem>
          </SelectContent>
        </Select>
        {modeLocked && (
          <span className="text-[11px] text-muted-foreground/80">已有会话不可改</span>
        )}
      </div>
      <div className="mx-auto flex max-w-3xl items-end gap-2">
        <Textarea
          ref={ref}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={handleKeyDown}
          rows={1}
          placeholder={disabled ? 'AI 正在回答中…' : '输入消息，Enter 发送，Shift+Enter 换行'}
          className="min-h-[44px] resize-none"
        />
        <Button
          type="button"
          onClick={handleSubmit}
          disabled={disabled || !value.trim()}
          size="icon"
          className="size-11 shrink-0"
        >
          {disabled ? <Loader2 className="size-4 animate-spin" /> : <Send className="size-4" />}
        </Button>
      </div>
      <p className="mx-auto mt-2 max-w-3xl text-center text-[11px] text-muted-foreground">
        AI 回复仅供参考，请自行核对关键信息
      </p>
    </div>
  );
}
