import Layout from '../components/Layout';
import { trpc } from '../lib/trpc';

export default function AdminPlansPage() {
  const { data: plans, refetch } = trpc.subscription.getAllPlans.useQuery();
  const deletePlanMutation = trpc.subscription.deletePlan.useMutation({
    onSuccess: () => refetch(),
  });

  const handleDelete = (id: number) => {
    if (confirm('هل أنت متأكد من حذف هذه الخطة؟')) {
      deletePlanMutation.mutate({ id });
    }
  };

  return (
    <Layout>
      <div className="bg-white rounded-lg shadow-sm p-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-4">
          إدارة خطط الاشتراك
        </h2>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b">
                <th className="text-right py-3 px-4">الاسم</th>
                <th className="text-right py-3 px-4">السعر</th>
                <th className="text-right py-3 px-4">المدة (أيام)</th>
                <th className="text-right py-3 px-4">حد التحليلات</th>
                <th className="text-right py-3 px-4">الإجراءات</th>
              </tr>
            </thead>
            <tbody>
              {plans?.map((plan) => (
                <tr key={plan.id} className="border-b hover:bg-gray-50">
                  <td className="py-3 px-4 font-semibold">{plan.name}</td>
                  <td className="py-3 px-4">{plan.price} دج</td>
                  <td className="py-3 px-4">{plan.durationDays}</td>
                  <td className="py-3 px-4">
                    {plan.politicalAnalysisReportLimit === -1
                      ? 'غير محدود'
                      : plan.politicalAnalysisReportLimit}
                  </td>
                  <td className="py-3 px-4">
                    <button
                      onClick={() => handleDelete(plan.id)}
                      className="text-red-600 hover:text-red-800 text-sm"
                    >
                      حذف
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </Layout>
  );
}
