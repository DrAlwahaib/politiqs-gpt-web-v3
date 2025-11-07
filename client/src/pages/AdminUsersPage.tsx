import Layout from '../components/Layout';
import { trpc } from '../lib/trpc';

export default function AdminUsersPage() {
  const { data: users, refetch } = trpc.subscription.getAllUsers.useQuery();
  const deleteUserMutation = trpc.subscription.deleteUser.useMutation({
    onSuccess: () => refetch(),
  });

  const handleDelete = (userId: number) => {
    if (confirm('هل أنت متأكد من حذف هذا المستخدم؟')) {
      deleteUserMutation.mutate({ userId });
    }
  };

  return (
    <Layout>
      <div className="bg-white rounded-lg shadow-sm p-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-4">
          إدارة المستخدمين
        </h2>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b">
                <th className="text-right py-3 px-4">الاسم</th>
                <th className="text-right py-3 px-4">البريد الإلكتروني</th>
                <th className="text-right py-3 px-4">الدور</th>
                <th className="text-right py-3 px-4">الخطة</th>
                <th className="text-right py-3 px-4">الإجراءات</th>
              </tr>
            </thead>
            <tbody>
              {users?.map((user) => (
                <tr key={user.id} className="border-b hover:bg-gray-50">
                  <td className="py-3 px-4">{user.name}</td>
                  <td className="py-3 px-4" dir="ltr">
                    {user.email}
                  </td>
                  <td className="py-3 px-4">
                    <span
                      className={`px-2 py-1 rounded text-xs ${
                        user.role === 'admin'
                          ? 'bg-red-100 text-red-700'
                          : 'bg-gray-100 text-gray-700'
                      }`}
                    >
                      {user.role === 'admin' ? 'مدير' : 'مستخدم'}
                    </span>
                  </td>
                  <td className="py-3 px-4">
                    {user.subscriptionPlan?.name || 'غير محدد'}
                  </td>
                  <td className="py-3 px-4">
                    <button
                      onClick={() => handleDelete(user.id)}
                      className="text-red-600 hover:text-red-800 text-sm"
                      disabled={user.role === 'admin'}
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
