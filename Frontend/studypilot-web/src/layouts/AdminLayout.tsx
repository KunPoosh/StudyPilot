import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  BookOpen,
  MessageSquare,
  ArrowLeft,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

const sidebarItems = [
  { label: '控制台', to: '/admin/dashboard', icon: LayoutDashboard },
  { label: '用户管理', to: '/admin/users', icon: Users },
  { label: '资料管理', to: '/admin/materials', icon: BookOpen },
  { label: '帖子管理', to: '/admin/posts', icon: MessageSquare },
];

export default function AdminLayout() {
  const navigate = useNavigate();

  return (
    <div className="flex min-h-screen bg-background">
      {/* Sidebar */}
      <aside className="fixed inset-y-0 left-0 z-40 flex w-56 flex-col border-r bg-sidebar">
        {/* Logo Area */}
        <div className="flex h-14 items-center border-b px-4">
          <span className="text-base font-bold">StudyPilot 管理</span>
        </div>

        {/* Navigation */}
        <nav className="flex-1 space-y-1 p-3">
          {sidebarItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                cn(
                  'flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors hover:bg-sidebar-accent hover:text-sidebar-accent-foreground',
                  isActive
                    ? 'bg-sidebar-accent text-sidebar-accent-foreground'
                    : 'text-sidebar-foreground/70',
                )
              }
            >
              <item.icon className="size-4" />
              {item.label}
            </NavLink>
          ))}
        </nav>

        {/* Footer */}
        <div className="border-t p-3">
          <Button
            variant="ghost"
            size="sm"
            className="w-full justify-start"
            onClick={() => navigate('/home')}
          >
            <ArrowLeft className="mr-2 size-4" />
            返回前台
          </Button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 pl-56">
        <main className="min-h-screen">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
