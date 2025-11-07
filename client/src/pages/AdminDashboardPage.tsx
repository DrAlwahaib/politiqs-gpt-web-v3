import Layout from '../components/Layout';
import { trpc } from '../lib/trpc';

export default function AdminDashboardPage() {
  const { data: stats } = trpc.politiqs.getAnalyticsStats.useQuery();

  return (
    <Layout>
      <div className="space-y-6">
        <div className="bg-white rounded-lg shadow-sm p-6">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">
            لوحة تحكم الإدارة
          </h2>
        </div>

        {stats && (
          <div className="grid md:grid-cols-3 gap-6">
            <div className="bg-white rounded-lg shadow-sm p-6">
              <div className="text-3xl font-bold text-indigo-600 mb-2">
                {stats.totalUsers}
              </div>
              <div className="text-gray-600">إجمالي المستخدمين</div>
            </div>
            <div className="bg-white rounded-lg shadow-sm p-6">
              <div className="text-3xl font-bold text-green-600 mb-2">
                {stats.totalAnalyses}
              </div>
              <div className="text-gray-600">إجمالي التحليلات</div>
            </div>
            <div className="bg-white rounded-lg shadow-sm p-6">
              <div className="text-3xl font-bold text-purple-600 mb-2">
                {stats.totalEvents}
              </div>
              <div className="text-gray-600">إجمالي الأحداث</div>
            </div>
            <div className="bg-white rounded-lg shadow-sm p-6">
              <div className="text-3xl font-bold text-orange-600 mb-2">
                {stats.totalEntities}
              </div>
              <div className="text-gray-600">إجمالي الكيانات</div>
            </div>
            <div className="bg-white rounded-lg shadow-sm p-6">
              <div className="text-3xl font-bold text-red-600 mb-2">
                {stats.totalBehaviors}
              </div>
              <div className="text-gray-600">إجمالي السلوكيات</div>
            </div>
            <div className="bg-white rounded-lg shadow-sm p-6">
              <div className="text-3xl font-bold text-blue-600 mb-2">
                {stats.totalFactors}
              </div>
              <div className="text-gray-600">إجمالي العوامل</div>
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
}
