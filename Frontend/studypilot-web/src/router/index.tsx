import { lazy, Suspense, type ReactNode } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { useAuthStore } from '@/store/auth-store';
import { LoadingSpinner } from '@/components/common/LoadingSpinner';

// ── Layouts ──
const MainLayout = lazy(() => import('@/layouts/MainLayout'));
const AdminLayout = lazy(() => import('@/layouts/AdminLayout'));

// ── Public ──
const LoginPage = lazy(() => import('@/pages/auth/LoginPage'));
const NotFoundPage = lazy(() => import('@/pages/system/NotFoundPage'));
const ForbiddenPage = lazy(() => import('@/pages/system/ForbiddenPage'));

// ── Student ──
const HomePage = lazy(() => import('@/pages/home/HomePage'));
const MaterialListPage = lazy(() => import('@/pages/materials/MaterialListPage'));
const MaterialDetailPage = lazy(() => import('@/pages/materials/MaterialDetailPage'));
const AiChatPage = lazy(() => import('@/pages/ai/AiChatPage'));
const CommunityListPage = lazy(() => import('@/pages/community/CommunityListPage'));
const PostDetailPage = lazy(() => import('@/pages/community/PostDetailPage'));
const CreatePostPage = lazy(() => import('@/pages/community/CreatePostPage'));
const ProfilePage = lazy(() => import('@/pages/profile/ProfilePage'));
const CourseListPage = lazy(() => import('@/pages/courses/CourseListPage'));
const CourseDetailPage = lazy(() => import('@/pages/courses/CourseDetailPage'));
const AssignmentDetailPage = lazy(() => import('@/pages/assignments/AssignmentDetailPage'));
const AssignmentTakePage = lazy(() => import('@/pages/assignments/AssignmentTakePage'));
const SubmissionResultPage = lazy(() => import('@/pages/assignments/SubmissionResultPage'));

// ── Admin ──
const DashboardPage = lazy(() => import('@/pages/admin/DashboardPage'));
const UserManagePage = lazy(() => import('@/pages/admin/UserManagePage'));
const MaterialManagePage = lazy(() => import('@/pages/admin/MaterialManagePage'));
const PostManagePage = lazy(() => import('@/pages/admin/PostManagePage'));

// ── Guards ──

function GuestGuard({ children }: { children: ReactNode }) {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  if (isAuthenticated) return <Navigate to="/home" replace />;
  return <>{children}</>;
}

function AuthGuard({ children }: { children: ReactNode }) {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  return <>{children}</>;
}

function AdminGuard({ children }: { children: ReactNode }) {
  const { isAuthenticated, user } = useAuthStore();
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (user?.role !== 'admin') return <Navigate to="/403" replace />;
  return <>{children}</>;
}

// ── Router ──

export function AppRouter() {
  return (
    <Suspense fallback={<LoadingSpinner text="加载中..." />}>
      <Routes>
        {/* Public */}
        <Route path="/login" element={<GuestGuard><LoginPage /></GuestGuard>} />
        <Route path="/403" element={<ForbiddenPage />} />

        {/* Student (auth required) */}
        <Route
          path="/"
          element={
            <AuthGuard>
              <MainLayout />
            </AuthGuard>
          }
        >
          <Route index element={<Navigate to="/home" replace />} />
          <Route path="home" element={<HomePage />} />
          <Route path="materials" element={<MaterialListPage />} />
          <Route path="materials/:id" element={<MaterialDetailPage />} />
          <Route path="ai-chat/*" element={<AiChatPage />} />
          <Route path="community" element={<CommunityListPage />} />
          <Route path="community/create" element={<CreatePostPage />} />
          <Route path="community/:id" element={<PostDetailPage />} />
          <Route path="courses" element={<CourseListPage />} />
          <Route path="courses/:id" element={<CourseDetailPage />} />
          <Route path="assignments/:id" element={<AssignmentDetailPage />} />
          <Route path="assignments/:id/take" element={<AssignmentTakePage />} />
          <Route path="submissions/:id" element={<SubmissionResultPage />} />
          <Route path="profile" element={<ProfilePage />} />
        </Route>

        {/* Admin (auth + admin role required) */}
        <Route
          path="/admin"
          element={
            <AdminGuard>
              <AdminLayout />
            </AdminGuard>
          }
        >
          <Route index element={<Navigate to="/admin/dashboard" replace />} />
          <Route path="dashboard" element={<DashboardPage />} />
          <Route path="users" element={<UserManagePage />} />
          <Route path="materials" element={<MaterialManagePage />} />
          <Route path="posts" element={<PostManagePage />} />
        </Route>

        {/* Fallback */}
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </Suspense>
  );
}
