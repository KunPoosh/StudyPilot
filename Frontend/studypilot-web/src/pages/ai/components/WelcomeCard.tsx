import { Sparkles } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { useAuthStore } from '@/store/auth-store';

interface Props {
  onPick: (text: string) => void;
}

const SUGGESTIONS = [
  '帮我用通俗语言解释一下软件工程中的"瀑布模型"和"敏捷开发"区别',
  '请给我列一个软件测试的入门学习路线',
  '面向对象设计原则 SOLID 分别是什么？',
  '用一个简单例子说明黑盒测试与白盒测试的差异',
];

export function WelcomeCard({ onPick }: Props) {
  const user = useAuthStore((s) => s.user);
  const name = user?.nickname || user?.username || '同学';

  return (
    <div className="flex flex-1 items-center justify-center px-4 py-10">
      <div className="w-full max-w-2xl">
        <div className="mb-6 flex flex-col items-center gap-2 text-center">
          <div className="flex size-12 items-center justify-center rounded-full bg-primary/10 text-primary">
            <Sparkles className="size-6" />
          </div>
          <h2 className="text-2xl font-semibold">你好，{name}</h2>
          <p className="text-sm text-muted-foreground">
            我是 StudyPilot 的 AI 学习助手，有什么想了解的？
          </p>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {SUGGESTIONS.map((s) => (
            <Card
              key={s}
              role="button"
              tabIndex={0}
              onClick={() => onPick(s)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') onPick(s);
              }}
              className="cursor-pointer transition-shadow hover:shadow-md"
            >
              <CardContent className="px-4 py-3 text-sm text-foreground/90">
                {s}
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
