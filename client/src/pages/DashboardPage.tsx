import Layout from '../components/Layout';
import { useAuth } from '../hooks/useAuth';
import { usePermissions } from '../hooks/usePermissions';
import { Link } from 'react-router-dom';
import { trpc } from '../lib/trpc';

export default function DashboardPage() {
  const { user } = useAuth();
  const permissions = usePermissions();
  const { data: stats } = trpc.politiqs.getAnalyticsStats.useQuery();

  return (
    <Layout>
      <div className="space-y-6">
        {/* Welcome Section */}
        <div className="bg-white rounded-lg shadow-sm p-6">
          <h2 className="text-2xl font-bold text-gray-900 mb-2">
            مرحباً، {user?.name}
          </h2>
          <p className="text-gray-600">
            خطة الاشتراك الحالية:{' '}
            <span className="font-semibold text-indigo-600">
              {user?.subscriptionPlan?.name}
            </span>
          </p>
        </div>

        {/* Statistics */}
        {stats && (
          <div className="grid md:grid-cols-3 gap-6">
            <div className="bg-white rounded-lg shadow-sm p-6">
              <div className="text-3xl font-bold text-indigo-600 mb-2">
                {stats.totalAnalyses}
              </div>
              <div className="text-gray-600">إجمالي التحليلات</div>
            </div>
            <div className="bg-white rounded-lg shadow-sm p-6">
              <div className="text-3xl font-bold text-green-600 mb-2">
                {stats.totalEvents}
              </div>
              <div className="text-gray-600">إجمالي الأحداث</div>
            </div>
            <div className="bg-white rounded-lg shadow-sm p-6">
              <div className="text-3xl font-bold text-purple-600 mb-2">
                {stats.totalEntities}
              </div>
              <div className="text-gray-600">إجمالي الكيانات</div>
            </div>
          </div>
        )}

        {/* Quick Actions */}
        <div className="bg-white rounded-lg shadow-sm p-6">
          <h3 className="text-xl font-bold text-gray-900 mb-4">إجراءات سريعة</h3>
          <div className="grid md:grid-cols-2 gap-4">
            {permissions.hasPoliticalAnalysisAccess && (
              <Link
                to="/political-analysis"
                className="border-2 border-indigo-200 rounded-lg p-6 hover:border-indigo-400 hover:bg-indigo-50 transition"
              >
                <div className="text-3xl mb-3">📊</div>
                <h4 className="font-bold text-lg mb-2">تحليل سياسي جديد</h4>
                <p className="text-gray-600 text-sm">
                  ابدأ تحليلاً سياسياً شاملاً لموضوع معين
                </p>
              </Link>
            )}

            {permissions.hasEventAnalysisAccess && (
              <Link
                to="/event-analysis"
                className="border-2 border-green-200 rounded-lg p-6 hover:border-green-400 hover:bg-green-50 transition"
              >
                <div className="text-3xl mb-3">📰</div>
                <h4 className="font-bold text-lg mb-2">تحليل حدث</h4>
                <p className="text-gray-600 text-sm">
                  استخرج الكيانات والسلوكيات من حدث سياسي
                </p>
              </Link>
            )}

            {permissions.hasIndicatorsAccess && (
              <Link
                to="/indicators"
                className="border-2 border-purple-200 rounded-lg p-6 hover:border-purple-400 hover:bg-purple-50 transition"
              >
                <div className="text-3xl mb-3">📈</div>
                <h4 className="font-bold text-lg mb-2">المؤشرات</h4>
                <p className="text-gray-600 text-sm">
                  تصفح المؤشرات السياسية والاقتصادية
                </p>
              </Link>
            )}

            {permissions.hasEventsRepositoryAccess && (
              <Link
                to="/events-repository"
                className="border-2 border-orange-200 rounded-lg p-6 hover:border-orange-400 hover:bg-orange-50 transition"
              >
                <div className="text-3xl mb-3">🗂️</div>
                <h4 className="font-bold text-lg mb-2">مستودع الأحداث</h4>
                <p className="text-gray-600 text-sm">
                  استعرض الأحداث السياسية المحفوظة
                </p>
              </Link>
            )}
          </div>
        </div>

        {/* Subscription Info */}
        <div className="bg-gradient-to-r from-indigo-500 to-purple-600 rounded-lg shadow-sm p-6 text-white">
          <h3 className="text-xl font-bold mb-2">معلومات الاشتراك</h3>
          <div className="space-y-2">
            <p>
              الخطة الحالية: <span className="font-bold">{user?.subscriptionPlan?.name}</span>
            </p>
            <p>
              حد التحليلات السياسية:{' '}
              <span className="font-bold">
                {permissions.politicalAnalysisReportLimit === -1
                  ? 'غير محدود'
                  : permissions.politicalAnalysisReportLimit}
              </span>
            </p>
            <p>
              التحليلات المستخدمة هذا الشهر:{' '}
              <span className="font-bold">{user?.analysesUsedThisMonth || 0}</span>
            </p>
          </div>
          <Link
            to="/subscription"
            className="inline-block mt-4 bg-white text-indigo-600 px-6 py-2 rounded-lg font-semibold hover:bg-gray-100 transition"
          >
            ترقية الاشتراك
          </Link>
        </div>
      </div>
    </Layout>
  );
}
