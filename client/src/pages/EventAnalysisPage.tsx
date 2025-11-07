import { useState } from 'react';
import Layout from '../components/Layout';
import { trpc } from '../lib/trpc';

export default function EventAnalysisPage() {
  const [inputType, setInputType] = useState<'text' | 'keywords'>('text');
  const [text, setText] = useState('');
  const [keywords, setKeywords] = useState('');
  const [category, setCategory] = useState('');
  const [count, setCount] = useState(20);
  const [result, setResult] = useState<any>(null);

  const analyzeMutation = trpc.rebuiltSystems.analyzeEvent.useMutation({
    onSuccess: (data) => {
      setResult(data);
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setResult(null);

    analyzeMutation.mutate({
      inputType,
      text: inputType === 'text' ? text : undefined,
      keywords: inputType === 'keywords' ? keywords : undefined,
      count,
      category,
    });
  };

  return (
    <Layout>
      <div className="space-y-6">
        <div className="bg-white rounded-lg shadow-sm p-6">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">
            تحليل الأحداث
          </h2>
          <p className="text-gray-600 mb-6">
            استخرج الكيانات والسلوكيات والعوامل المؤثرة من حدث سياسي
          </p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-gray-700 font-semibold mb-2">
                نوع المدخل
              </label>
              <select
                value={inputType}
                onChange={(e) => setInputType(e.target.value as any)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <option value="text">نص</option>
                <option value="keywords">كلمات مفتاحية (جمع أخبار)</option>
              </select>
            </div>

            {inputType === 'text' ? (
              <div>
                <label className="block text-gray-700 font-semibold mb-2">
                  النص
                </label>
                <textarea
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 h-40"
                  required
                  placeholder="أدخل نص الحدث..."
                />
              </div>
            ) : (
              <>
                <div>
                  <label className="block text-gray-700 font-semibold mb-2">
                    الكلمات المفتاحية
                  </label>
                  <input
                    type="text"
                    value={keywords}
                    onChange={(e) => setKeywords(e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    required
                    placeholder="مثال: الأزمة السورية"
                  />
                </div>
                <div>
                  <label className="block text-gray-700 font-semibold mb-2">
                    عدد المقالات
                  </label>
                  <input
                    type="number"
                    value={count}
                    onChange={(e) => setCount(Number(e.target.value))}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    min="1"
                    max="100"
                  />
                </div>
              </>
            )}

            <div>
              <label className="block text-gray-700 font-semibold mb-2">
                التصنيف (اختياري)
              </label>
              <input
                type="text"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                placeholder="مثال: سياسة"
              />
            </div>

            <button
              type="submit"
              disabled={analyzeMutation.isLoading}
              className="w-full bg-indigo-600 text-white py-3 rounded-lg font-semibold hover:bg-indigo-700 transition disabled:opacity-50"
            >
              {analyzeMutation.isLoading ? 'جاري التحليل...' : 'تحليل الحدث'}
            </button>
          </form>
        </div>

        {result && (
          <div className="bg-white rounded-lg shadow-sm p-6">
            <h3 className="text-xl font-bold text-gray-900 mb-4">
              نتائج التحليل
            </h3>
            <div className="grid md:grid-cols-3 gap-4 mb-6">
              <div className="bg-blue-50 p-4 rounded-lg">
                <div className="text-2xl font-bold text-blue-600">
                  {result.entitiesCount}
                </div>
                <div className="text-gray-700">كيانات</div>
              </div>
              <div className="bg-green-50 p-4 rounded-lg">
                <div className="text-2xl font-bold text-green-600">
                  {result.behaviorsCount}
                </div>
                <div className="text-gray-700">سلوكيات</div>
              </div>
              <div className="bg-purple-50 p-4 rounded-lg">
                <div className="text-2xl font-bold text-purple-600">
                  {result.factorsCount}
                </div>
                <div className="text-gray-700">عوامل</div>
              </div>
            </div>
            <p className="text-gray-600">
              معرف الحدث: {result.eventId} | معرف التحليل: {result.analysisId}
            </p>
          </div>
        )}
      </div>
    </Layout>
  );
}
