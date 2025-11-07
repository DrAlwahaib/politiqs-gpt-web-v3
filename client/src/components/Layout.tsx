import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { usePermissions } from '../hooks/usePermissions';
import { trpc } from '../lib/trpc';
import { APP_TITLE } from '../const';

interface LayoutProps {
  children: React.ReactNode;
}

export default function Layout({ children }: LayoutProps) {
  const { user, isAdmin } = useAuth();
  const permissions = usePermissions();
  const navigate = useNavigate();
  const location = useLocation();
  const logoutMutation = trpc.auth.logout.useMutation({
    onSuccess: () => {
      navigate('/login');
    },
  });

  const handleLogout = () => {
    logoutMutation.mutate();
  };

  const isActive = (path: string) => location.pathname === path;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="container mx-auto px-4 py-4">
          <div className="flex justify-between items-center">
            <div className="flex items-center space-x-4 space-x-reverse">
              <img src="/logo.jpg" alt="Logo" className="h-10" />
              <h1 className="text-xl font-bold text-gray-900">{APP_TITLE}</h1>
            </div>
            <div className="flex items-center space-x-4 space-x-reverse">
              <span className="text-gray-700">{user?.name}</span>
              <button
                onClick={handleLogout}
                className="text-red-600 hover:text-red-800 font-semibold"
              >
                تسجيل الخروج
              </button>
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-6">
        <div className="flex gap-6">
          {/* Sidebar */}
          <aside className="w-64 bg-white rounded-lg shadow-sm p-4 h-fit">
            <nav className="space-y-2">
              <Link
                to="/dashboard"
                className={`block px-4 py-2 rounded-lg transition ${
                  isActive('/dashboard')
                    ? 'bg-indigo-100 text-indigo-700 font-semibold'
                    : 'text-gray-700 hover:bg-gray-100'
                }`}
              >
                لوحة التحكم
              </Link>

              {permissions.hasPoliticalAnalysisAccess && (
                <Link
                  to="/political-analysis"
                  className={`block px-4 py-2 rounded-lg transition ${
                    isActive('/political-analysis')
                      ? 'bg-indigo-100 text-indigo-700 font-semibold'
                      : 'text-gray-700 hover:bg-gray-100'
                  }`}
                >
                  التحليل السياسي
                </Link>
              )}

              {permissions.hasIndicatorsAccess && (
                <Link
                  to="/indicators"
                  className={`block px-4 py-2 rounded-lg transition ${
                    isActive('/indicators')
                      ? 'bg-indigo-100 text-indigo-700 font-semibold'
                      : 'text-gray-700 hover:bg-gray-100'
                  }`}
                >
                  المؤشرات
                </Link>
              )}

              {permissions.hasEventAnalysisAccess && (
                <Link
                  to="/event-analysis"
                  className={`block px-4 py-2 rounded-lg transition ${
                    isActive('/event-analysis')
                      ? 'bg-indigo-100 text-indigo-700 font-semibold'
                      : 'text-gray-700 hover:bg-gray-100'
                  }`}
                >
                  تحليل الأحداث
                </Link>
              )}

              {permissions.hasEventsRepositoryAccess && (
                <Link
                  to="/events-repository"
                  className={`block px-4 py-2 rounded-lg transition ${
                    isActive('/events-repository')
                      ? 'bg-indigo-100 text-indigo-700 font-semibold'
                      : 'text-gray-700 hover:bg-gray-100'
                  }`}
                >
                  مستودع الأحداث
                </Link>
              )}

              <Link
                to="/subscription"
                className={`block px-4 py-2 rounded-lg transition ${
                  isActive('/subscription')
                    ? 'bg-indigo-100 text-indigo-700 font-semibold'
                    : 'text-gray-700 hover:bg-gray-100'
                }`}
              >
                الاشتراك
              </Link>

              {isAdmin && (
                <>
                  <div className="border-t my-4"></div>
                  <div className="text-xs font-semibold text-gray-500 px-4 py-2">
                    لوحة الإدارة
                  </div>
                  <Link
                    to="/admin"
                    className={`block px-4 py-2 rounded-lg transition ${
                      isActive('/admin')
                        ? 'bg-indigo-100 text-indigo-700 font-semibold'
                        : 'text-gray-700 hover:bg-gray-100'
                    }`}
                  >
                    نظرة عامة
                  </Link>
                  <Link
                    to="/admin/users"
                    className={`block px-4 py-2 rounded-lg transition ${
                      isActive('/admin/users')
                        ? 'bg-indigo-100 text-indigo-700 font-semibold'
                        : 'text-gray-700 hover:bg-gray-100'
                    }`}
                  >
                    المستخدمون
                  </Link>
                  <Link
                    to="/admin/plans"
                    className={`block px-4 py-2 rounded-lg transition ${
                      isActive('/admin/plans')
                        ? 'bg-indigo-100 text-indigo-700 font-semibold'
                        : 'text-gray-700 hover:bg-gray-100'
                    }`}
                  >
                    خطط الاشتراك
                  </Link>
                  <Link
                    to="/admin/api-keys"
                    className={`block px-4 py-2 rounded-lg transition ${
                      isActive('/admin/api-keys')
                        ? 'bg-indigo-100 text-indigo-700 font-semibold'
                        : 'text-gray-700 hover:bg-gray-100'
                    }`}
                  >
                    مفاتيح API
                  </Link>
                  <Link
                    to="/admin/data"
                    className={`block px-4 py-2 rounded-lg transition ${
                      isActive('/admin/data')
                        ? 'bg-indigo-100 text-indigo-700 font-semibold'
                        : 'text-gray-700 hover:bg-gray-100'
                    }`}
                  >
                    إدارة البيانات
                  </Link>
                </>
              )}
            </nav>
          </aside>

          {/* Main Content */}
          <main className="flex-1">{children}</main>
        </div>
      </div>
    </div>
  );
}
