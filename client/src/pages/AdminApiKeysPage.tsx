import { useState } from 'react';
import Layout from '../components/Layout';
import { trpc } from '../lib/trpc';

export default function AdminApiKeysPage() {
  const [keyName, setKeyName] = useState('');
  const [keyValue, setKeyValue] = useState('');
  const [description, setDescription] = useState('');

  const { data: keys, refetch } = trpc.admin.getAllApiKeys.useQuery();
  
  const upsertMutation = trpc.admin.upsertApiKey.useMutation({
    onSuccess: () => {
      refetch();
      setKeyName('');
      setKeyValue('');
      setDescription('');
    },
  });

  const deleteMutation = trpc.admin.deleteApiKey.useMutation({
    onSuccess: () => refetch(),
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    upsertMutation.mutate({ keyName, keyValue, description });
  };

  const handleDelete = (keyName: string) => {
    if (confirm('هل أنت متأكد من حذف هذا المفتاح؟')) {
      deleteMutation.mutate({ keyName });
    }
  };

  return (
    <Layout>
      <div className="space-y-6">
        <div className="bg-white rounded-lg shadow-sm p-6">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">
            إضافة/تحديث مفتاح API
          </h2>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-gray-700 font-semibold mb-2">
                اسم المفتاح
              </label>
              <input
                type="text"
                value={keyName}
                onChange={(e) => setKeyName(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                required
                placeholder="OPENAI_API_KEY"
              />
            </div>

            <div>
              <label className="block text-gray-700 font-semibold mb-2">
                قيمة المفتاح
              </label>
              <input
                type="text"
                value={keyValue}
                onChange={(e) => setKeyValue(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                required
                dir="ltr"
              />
            </div>

            <div>
              <label className="block text-gray-700 font-semibold mb-2">
                الوصف (اختياري)
              </label>
              <input
                type="text"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <button
              type="submit"
              disabled={upsertMutation.isLoading}
              className="w-full bg-indigo-600 text-white py-3 rounded-lg font-semibold hover:bg-indigo-700 transition disabled:opacity-50"
            >
              {upsertMutation.isLoading ? 'جاري الحفظ...' : 'حفظ'}
            </button>
          </form>
        </div>

        <div className="bg-white rounded-lg shadow-sm p-6">
          <h3 className="text-xl font-bold text-gray-900 mb-4">
            المفاتيح المحفوظة
          </h3>

          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b">
                  <th className="text-right py-3 px-4">الاسم</th>
                  <th className="text-right py-3 px-4">القيمة</th>
                  <th className="text-right py-3 px-4">الوصف</th>
                  <th className="text-right py-3 px-4">الإجراءات</th>
                </tr>
              </thead>
              <tbody>
                {keys?.map((key) => (
                  <tr key={key.id} className="border-b hover:bg-gray-50">
                    <td className="py-3 px-4 font-mono">{key.keyName}</td>
                    <td className="py-3 px-4 font-mono text-sm" dir="ltr">
                      {key.keyValue}
                    </td>
                    <td className="py-3 px-4 text-sm text-gray-600">
                      {key.description || '-'}
                    </td>
                    <td className="py-3 px-4">
                      <button
                        onClick={() => handleDelete(key.keyName)}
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
      </div>
    </Layout>
  );
}
