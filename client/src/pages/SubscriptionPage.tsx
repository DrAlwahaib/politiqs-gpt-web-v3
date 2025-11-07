import Layout from '../components/Layout';
import { useAuth } from '../hooks/useAuth';
import { trpc } from '../lib/trpc';

export default function SubscriptionPage() {
  const { user } = useAuth();
  const { data: plans } = trpc.subscription.getAllPlans.useQuery();

  return (
    <Layout>
      <div className="space-y-6">
        <div className="bg-white rounded-lg shadow-sm p-6">
          <h2 className="text-2xl font-bold text-gray-900 mb-2">
            خطة الاشتراك الحالية
          </h2>
          <p className="text-gray-600 mb-4">
            الخطة: <span className="font-bold">{user?.subscriptionPlan?.name}</span>
          </p>
          <p className="text-gray-600">
            السعر: <span className="font-bold">{user?.subscriptionPlan?.price} دج</span>
          </p>
        </div>

        <div className="bg-white rounded-lg shadow-sm p-6">
          <h3 className="text-xl font-bold text-gray-900 mb-4">
            خطط الاشتراك المتاحة
          </h3>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
            {plans?.map((plan) => (
              <div
                key={plan.id}
                className={`border-2 rounded-lg p-6 ${
                  plan.id === user?.subscriptionPlanId
                    ? 'border-indigo-500 bg-indigo-50'
                    : 'border-gray-200'
                }`}
              >
                <h4 className="text-lg font-bold text-gray-900 mb-2">
                  {plan.name}
                </h4>
                <div className="text-3xl font-bold text-indigo-600 mb-4">
                  {plan.price} <span className="text-sm">دج</span>
                </div>
                <p className="text-sm text-gray-600 mb-4">{plan.description}</p>
                <ul className="text-sm text-gray-700 space-y-2">
                  <li>
                    ✓ التحليل السياسي:{' '}
                    {plan.politicalAnalysisReportLimit === -1
                      ? 'غير محدود'
                      : plan.politicalAnalysisReportLimit}
                  </li>
                  <li>
                    {plan.indicatorsAccess ? '✓' : '✗'} المؤشرات
                  </li>
                  <li>
                    {plan.eventAnalysisAccess ? '✓' : '✗'} تحليل الأحداث
                  </li>
                  <li>
                    {plan.eventsRepositoryAccess ? '✓' : '✗'} مستودع الأحداث
                  </li>
                </ul>
                {plan.id !== user?.subscriptionPlanId && (
                  <button className="w-full mt-4 bg-indigo-600 text-white py-2 rounded-lg hover:bg-indigo-700 transition">
                    ترقية
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </Layout>
  );
}
