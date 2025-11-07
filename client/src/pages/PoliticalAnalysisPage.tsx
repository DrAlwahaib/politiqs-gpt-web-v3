import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '../components/Layout';
import { trpc } from '../lib/trpc';

export default function PoliticalAnalysisPage() {
  const navigate = useNavigate();
  const [title, setTitle] = useState('');
  const [inputType, setInputType] = useState<'text' | 'url' | 'pdf' | 'word'>('text');
  const [inputText, setInputText] = useState('');
  const [inputSource, setInputSource] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [progress, setProgress] = useState('');

  const createMutation = trpc.politicalAnalysis.create.useMutation();
  const analyzeMutation = trpc.politicalAnalysis.analyze.useMutation();

  const { data: analyses, refetch } = trpc.politicalAnalysis.getAll.useQuery();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsAnalyzing(true);
    setProgress('جاري إنشاء سجل التحليل...');

    try {
      // Step 1: Create analysis record
      const analysis = await createMutation.mutateAsync({
        title,
        inputText,
        inputType,
        inputSource: inputSource || undefined,
      });

      setProgress('جاري جمع المصادر (120-150 مصدر من 7 لغات)...');

      // Step 2: Perform analysis
      await analyzeMutation.mutateAsync({
        analysisId: analysis.id,
        inputText,
        inputType,
        inputSource: inputSource || undefined,
      });

      setProgress('تم التحليل بنجاح!');
      
      // Redirect to results page
      setTimeout(() => {
        navigate(`/analysis/${analysis.id}`);
      }, 1000);
    } catch (error: any) {
      alert('حدث خطأ: ' + error.message);
      setIsAnalyzing(false);
      setProgress('');
    }
  };

  return (
    <Layout>
      <div className="space-y-6">
        <div className="bg-white rounded-lg shadow-sm p-6">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">
            التحليل السياسي الشامل
          </h2>
          <p className="text-gray-600 mb-6">
            قم بإدخال نص أو رابط أو ملف لتحليله سياسياً. سنقوم بجمع 120-150 مصدر من 7
            لغات مختلفة وتقديم تحليل شامل ومحايد.
          </p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-gray-700 font-semibold mb-2">
                عنوان التحليل
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                required
                placeholder="مثال: الأزمة السورية"
              />
            </div>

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
                <option value="url">رابط URL</option>
                <option value="pdf">ملف PDF</option>
                <option value="word">ملف Word</option>
              </select>
            </div>

            {inputType === 'text' && (
              <div>
                <label className="block text-gray-700 font-semibold mb-2">
                  النص المراد تحليله
                </label>
                <textarea
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 h-40"
                  required
                  placeholder="أدخل النص أو الموضوع الذي تريد تحليله..."
                />
              </div>
            )}

            {inputType === 'url' && (
              <div>
                <label className="block text-gray-700 font-semibold mb-2">
                  رابط URL
                </label>
                <input
                  type="url"
                  value={inputSource}
                  onChange={(e) => {
                    setInputSource(e.target.value);
                    setInputText(e.target.value);
                  }}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  required
                  placeholder="https://example.com/article"
                  dir="ltr"
                />
              </div>
            )}

            {(inputType === 'pdf' || inputType === 'word') && (
              <div>
                <label className="block text-gray-700 font-semibold mb-2">
                  رابط الملف
                </label>
                <input
                  type="url"
                  value={inputSource}
                  onChange={(e) => {
                    setInputSource(e.target.value);
                    setInputText(e.target.value);
                  }}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  required
                  placeholder="https://example.com/document.pdf"
                  dir="ltr"
                />
              </div>
            )}

            <button
              type="submit"
              disabled={isAnalyzing || createMutation.isPending || analyzeMutation.isPending}
              className="w-full bg-indigo-600 text-white py-3 rounded-lg font-semibold hover:bg-indigo-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isAnalyzing ? 'جاري التحليل...' : 'بدء التحليل'}
            </button>
          </form>

          {isAnalyzing && (
            <div className="mt-6 bg-blue-50 border border-blue-200 rounded-lg p-4">
              <div className="flex items-center space-x-3 space-x-reverse">
                <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-indigo-600"></div>
                <div className="text-blue-700">{progress}</div>
              </div>
            </div>
          )}
        </div>

        {/* Previous Analyses */}
        <div className="bg-white rounded-lg shadow-sm p-6">
          <h3 className="text-xl font-bold text-gray-900 mb-4">
            التحليلات السابقة
          </h3>
          {analyses && analyses.length > 0 ? (
            <div className="space-y-3">
              {analyses.map((analysis) => (
                <div
                  key={analysis.id}
                  className="border border-gray-200 rounded-lg p-4 hover:border-indigo-300 transition cursor-pointer"
                  onClick={() => navigate(`/analysis/${analysis.id}`)}
                >
                  <h4 className="font-bold text-gray-900">{analysis.title}</h4>
                  <p className="text-sm text-gray-600 mt-1">
                    {new Date(analysis.createdAt).toLocaleDateString('ar-EG')}
                  </p>
                  {analysis.executiveSummary && (
                    <p className="text-sm text-gray-500 mt-2 line-clamp-2">
                      {analysis.executiveSummary}
                    </p>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-500 text-center py-8">
              لا توجد تحليلات سابقة
            </p>
          )}
        </div>
      </div>
    </Layout>
  );
}
