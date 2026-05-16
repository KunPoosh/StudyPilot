import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import { GraduationCap, BookOpen, BotMessageSquare, Users, Loader2, Eye, EyeOff } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { login, register } from '@/api/auth';
import { useAuthStore } from '@/store/auth-store';
import bgVideo from '@/assets/videos/ai-background.mp4';

// ── Validation Schemas ──

const loginSchema = z.object({
  username: z.string().min(3, '用户名至少 3 个字符').max(64),
  password: z.string().min(6, '密码至少 6 个字符').max(128),
});

const registerSchema = z.object({
  username: z.string().min(3, '用户名至少 3 个字符').max(64),
  password: z.string().min(6, '密码至少 6 个字符').max(128),
  confirmPassword: z.string().min(6, '请确认密码'),
  nickname: z.string().max(64).optional(),
}).refine((data) => data.password === data.confirmPassword, {
  message: '两次输入的密码不一致',
  path: ['confirmPassword'],
});

type LoginFormData = z.infer<typeof loginSchema>;
type RegisterFormData = z.infer<typeof registerSchema>;

// ── Feature Cards ──

const features = [
  { icon: BookOpen, title: '课程知识库', desc: '丰富的课程资料与知识整理' },
  { icon: BotMessageSquare, title: 'AI 智能问答', desc: '大模型 + RAG 知识增强问答' },
  { icon: Users, title: '学习社区', desc: '同学交流、经验分享' },
];

// ── Component ──

export default function LoginPage() {
  const navigate = useNavigate();
  const setAuth = useAuthStore((s) => s.setAuth);
  const [activeTab, setActiveTab] = useState('login');
  const [showPassword, setShowPassword] = useState(false);
  const [showRegPassword, setShowRegPassword] = useState(false);

  const loginForm = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    defaultValues: { username: '', password: '' },
  });

  const registerForm = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
    defaultValues: { username: '', password: '', confirmPassword: '', nickname: '' },
  });

  const onLogin = async (data: LoginFormData) => {
    try {
      const res = await login(data);
      setAuth(res);
      toast.success('登录成功');
      navigate(res.role === 'admin' ? '/admin/dashboard' : '/home', { replace: true });
    } catch {
      // error already handled by axios interceptor
    }
  };

  const onRegister = async (data: RegisterFormData) => {
    try {
      await register({
        username: data.username,
        password: data.password,
        nickname: data.nickname || undefined,
      });
      toast.success('注册成功，请登录');
      loginForm.setValue('username', data.username);
      loginForm.setValue('password', '');
      registerForm.reset();
      setActiveTab('login');
    } catch {
      // error already handled by axios interceptor
    }
  };

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden">
      {/* Video Background */}
      <video
        autoPlay
        loop
        muted
        playsInline
        className="pointer-events-none absolute inset-0 z-0 h-full w-full object-cover"
        src={bgVideo}
      />

      {/* Dark Overlay */}
      <div className="absolute inset-0 z-10 bg-black/55" />

      {/* Content */}
      <div className="relative z-20 flex w-full max-w-5xl flex-col items-center gap-6 px-4 py-8">
        {/* Project Title Banner (登记名称) */}
        <div className="w-full px-4 py-4 text-center">
          <p className="text-xs font-medium uppercase tracking-[0.35em] text-white/45">
            StudyPilot
          </p>
          <h1 className="mt-3 inline-block rounded-2xl px-5 py-2 text-2xl font-bold leading-snug text-white/70 drop-shadow-lg backdrop-blur-[3px] sm:text-3xl lg:text-[2.5rem]">
            基于大模型的软件测试课程智能伴学平台
          </h1>
        </div>

        {/* Login Card */}
        <div className="flex w-full overflow-hidden rounded-2xl border border-white/15 shadow-2xl shadow-black/40 backdrop-blur-sm lg:min-h-[560px]">
        {/* Left Brand Panel */}
        <div className="hidden w-[420px] shrink-0 flex-col justify-between border-r border-white/10 bg-white/5 p-10 backdrop-blur-md lg:flex">
          <div>
            <div className="flex items-center gap-3">
              <GraduationCap className="size-8 text-white" />
              <span className="text-2xl font-bold tracking-tight text-white">StudyPilot</span>
            </div>
          </div>

          <div className="space-y-5">
            {features.map((f) => (
              <div key={f.title} className="flex items-start gap-4">
                <div className="flex size-10 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-white/10">
                  <f.icon className="size-5 text-white/90" />
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-white">{f.title}</h3>
                  <p className="text-xs text-white/60">{f.desc}</p>
                </div>
              </div>
            ))}
          </div>

          <p className="text-xs text-white/40">
            StudyPilot &copy; 2026
          </p>
        </div>

        {/* Right Form Panel */}
        <div className="flex flex-1 flex-col bg-black/40 backdrop-blur-xl">
          {/* Mobile Logo */}
          <div className="px-8 pt-10 pb-2 lg:hidden">
            <div className="flex items-center gap-2">
              <GraduationCap className="size-6 text-white" />
              <span className="text-xl font-bold text-white">StudyPilot</span>
            </div>
          </div>

          <div className="flex flex-1 flex-col justify-center px-8 py-8 sm:px-12">
            <div className="mb-6">
              <h2 className="text-2xl font-semibold text-white">欢迎使用</h2>
              <p className="mt-1 text-sm text-white/60">登录或注册以开始你的学习之旅</p>
            </div>

            <Tabs value={activeTab} onValueChange={setActiveTab}>
              <TabsList className="mb-6 w-full border border-white/10 bg-white/10">
                <TabsTrigger
                  value="login"
                  className="flex-1 text-white/60 data-[state=active]:bg-white/15 data-[state=active]:text-white data-[state=active]:shadow-none"
                >
                  登录
                </TabsTrigger>
                <TabsTrigger
                  value="register"
                  className="flex-1 text-white/60 data-[state=active]:bg-white/15 data-[state=active]:text-white data-[state=active]:shadow-none"
                >
                  注册
                </TabsTrigger>
              </TabsList>

              {/* ── Login Tab ── */}
              <TabsContent value="login">
                <form onSubmit={loginForm.handleSubmit(onLogin)} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="login-username" className="text-sm text-white/80">用户名</Label>
                    <Input
                      id="login-username"
                      placeholder="请输入用户名"
                      autoComplete="username"
                      className="border-white/15 bg-white/10 text-white placeholder:text-white/40 focus-visible:border-white/30 focus-visible:ring-white/20"
                      {...loginForm.register('username')}
                    />
                    {loginForm.formState.errors.username && (
                      <p className="text-xs text-red-400">{loginForm.formState.errors.username.message}</p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="login-password" className="text-sm text-white/80">密码</Label>
                    <div className="relative">
                      <Input
                        id="login-password"
                        type={showPassword ? 'text' : 'password'}
                        placeholder="请输入密码"
                        autoComplete="current-password"
                        className="pr-10 border-white/15 bg-white/10 text-white placeholder:text-white/40 focus-visible:border-white/30 focus-visible:ring-white/20"
                        {...loginForm.register('password')}
                      />
                      <button
                        type="button"
                        tabIndex={-1}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-white/50 hover:text-white/80"
                        onClick={() => setShowPassword((v) => !v)}
                      >
                        {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                      </button>
                    </div>
                    {loginForm.formState.errors.password && (
                      <p className="text-xs text-red-400">{loginForm.formState.errors.password.message}</p>
                    )}
                  </div>

                  <Button
                    type="submit"
                    className="w-full border border-white/10 bg-white/15 text-white backdrop-blur-sm hover:bg-white/25"
                    disabled={loginForm.formState.isSubmitting}
                  >
                    {loginForm.formState.isSubmitting && <Loader2 className="mr-2 size-4 animate-spin" />}
                    登录
                  </Button>
                </form>
              </TabsContent>

              {/* ── Register Tab ── */}
              <TabsContent value="register">
                <form onSubmit={registerForm.handleSubmit(onRegister)} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="reg-username" className="text-sm text-white/80">用户名 <span className="text-red-400">*</span></Label>
                    <Input
                      id="reg-username"
                      placeholder="3-64 个字符"
                      autoComplete="username"
                      className="border-white/15 bg-white/10 text-white placeholder:text-white/40 focus-visible:border-white/30 focus-visible:ring-white/20"
                      {...registerForm.register('username')}
                    />
                    {registerForm.formState.errors.username && (
                      <p className="text-xs text-red-400">{registerForm.formState.errors.username.message}</p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="reg-nickname" className="text-sm text-white/80">昵称</Label>
                    <Input
                      id="reg-nickname"
                      placeholder="可选，给自己取个名字"
                      className="border-white/15 bg-white/10 text-white placeholder:text-white/40 focus-visible:border-white/30 focus-visible:ring-white/20"
                      {...registerForm.register('nickname')}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="reg-password" className="text-sm text-white/80">密码 <span className="text-red-400">*</span></Label>
                    <div className="relative">
                      <Input
                        id="reg-password"
                        type={showRegPassword ? 'text' : 'password'}
                        placeholder="至少 6 个字符"
                        autoComplete="new-password"
                        className="pr-10 border-white/15 bg-white/10 text-white placeholder:text-white/40 focus-visible:border-white/30 focus-visible:ring-white/20"
                        {...registerForm.register('password')}
                      />
                      <button
                        type="button"
                        tabIndex={-1}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-white/50 hover:text-white/80"
                        onClick={() => setShowRegPassword((v) => !v)}
                      >
                        {showRegPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                      </button>
                    </div>
                    {registerForm.formState.errors.password && (
                      <p className="text-xs text-red-400">{registerForm.formState.errors.password.message}</p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="reg-confirm" className="text-sm text-white/80">确认密码 <span className="text-red-400">*</span></Label>
                    <Input
                      id="reg-confirm"
                      type="password"
                      placeholder="再次输入密码"
                      autoComplete="new-password"
                      className="border-white/15 bg-white/10 text-white placeholder:text-white/40 focus-visible:border-white/30 focus-visible:ring-white/20"
                      {...registerForm.register('confirmPassword')}
                    />
                    {registerForm.formState.errors.confirmPassword && (
                      <p className="text-xs text-red-400">{registerForm.formState.errors.confirmPassword.message}</p>
                    )}
                  </div>

                  <Button
                    type="submit"
                    className="w-full border border-white/10 bg-white/15 text-white backdrop-blur-sm hover:bg-white/25"
                    disabled={registerForm.formState.isSubmitting}
                  >
                    {registerForm.formState.isSubmitting && <Loader2 className="mr-2 size-4 animate-spin" />}
                    注册
                  </Button>
                </form>
              </TabsContent>
            </Tabs>
          </div>
        </div>
        </div>
      </div>
    </div>
  );
}
