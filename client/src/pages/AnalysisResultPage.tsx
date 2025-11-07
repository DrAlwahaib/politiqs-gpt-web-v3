import { useParams } from 'react-router-dom';
import Layout from '../components/Layout';
import { trpc } from '../lib/trpc';

export default function AnalysisResultPage() {
  const { id } = useParams<{ id: string }>();
  const { data: analysis, isLoading } = trpc.politicalAnalysis.getById.useQuery(
    { id: Number(id) },
    { enabled: !!id }
  );

  if (isLoading) {
    return (
      <Layout>
        <div className="flex items-center justify-center py-20">
          <div className="text-lg">جاري التحميل...</div>
        </div>
      </Layout>
    );
  }

  if (!analysis) {
    return (
      <Layout>
        <div className="bg-white rounded-lg shadow-sm p-6 text-center">
          <p className="text-gray-600">التحليل غير موجود</p>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="space-y-6">
        {/* Header */}
        <div className="bg-white rounded-lg shadow-sm p-6">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            {analysis.title}
          </h1>
          <p className="text-gray-600">
            تم الإنشاء: {new Date(analysis.createdAt).toLocaleDateString('ar-EG')}
          </p>
        </div>

        {/* Executive Summary */}
        {analysis.executiveSummary && (
          <div className="bg-white rounded-lg shadow-sm p-6">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">
              الملخص التنفيذي
            </h2>
            <p className="text-gray-700 leading-relaxed whitespace-pre-wrap">
              {analysis.executiveSummary}
            </p>
          </div>
        )}

        {/* Data and Facts */}
        {analysis.dataAndFacts && (
          <div className="bg-white rounded-lg shadow-sm p-6">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">
              البيانات والحقائق
            </h2>
            <div className="grid md:grid-cols-3 gap-4">
              <div>
                <h3 className="font-bold text-gray-800 mb-2">الفاعلون</h3>
                <ul className="list-disc list-inside text-gray-700 space-y-1">
                  {analysis.dataAndFacts.actors?.map((actor: string, i: number) => (
                    <li key={i}>{actor}</li>
                  ))}
                </ul>
              </div>
              <div>
                <h3 className="font-bold text-gray-800 mb-2">الكيانات</h3>
                <ul className="list-disc list-inside text-gray-700 space-y-1">
                  {analysis.dataAndFacts.entities?.map((entity: string, i: number) => (
                    <li key={i}>{entity}</li>
                  ))}
                </ul>
              </div>
              <div>
                <h3 className="font-bold text-gray-800 mb-2">الوسائل</h3>
                <ul className="list-disc list-inside text-gray-700 space-y-1">
                  {analysis.dataAndFacts.means?.map((mean: string, i: number) => (
                    <li key={i}>{mean}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        )}

        {/* Backgrounds */}
        {analysis.backgrounds && (
          <div className="bg-white rounded-lg shadow-sm p-6">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">الخلفيات</h2>
            <div className="space-y-4">
              {Object.entries(analysis.backgrounds).map(([key, value]) => (
                <div key={key}>
                  <h3 className="font-bold text-gray-800 mb-2">
                    {key === 'political' && 'السياق السياسي'}
                    {key === 'economic' && 'السياق الاقتصادي'}
                    {key === 'social' && 'السياق الاجتماعي'}
                    {key === 'security' && 'السياق الأمني'}
                    {key === 'international' && 'السياق الدولي'}
                  </h3>
                  <p className="text-gray-700 leading-relaxed">{value as string}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Analysis */}
        {analysis.analysis && (
          <div className="bg-white rounded-lg shadow-sm p-6">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">
              التحليل العميق
            </h2>
            <div className="space-y-4">
              <div>
                <h3 className="font-bold text-gray-800 mb-2">الدوافع</h3>
                <ul className="list-disc list-inside text-gray-700 space-y-1">
                  {analysis.analysis.motives?.map((motive: string, i: number) => (
                    <li key={i}>{motive}</li>
                  ))}
                </ul>
              </div>
              <div>
                <h3 className="font-bold text-gray-800 mb-2">المصالح</h3>
                <ul className="list-disc list-inside text-gray-700 space-y-1">
                  {analysis.analysis.interests?.map((interest: string, i: number) => (
                    <li key={i}>{interest}</li>
                  ))}
                </ul>
              </div>
              <div>
                <h3 className="font-bold text-gray-800 mb-2">الحوافز</h3>
                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <h4 className="font-semibold text-gray-700 mb-1">خارجية</h4>
                    <ul className="list-disc list-inside text-gray-700 space-y-1">
                      {analysis.analysis.incentives?.external?.map(
                        (inc: string, i: number) => (
                          <li key={i}>{inc}</li>
                        )
                      )}
                    </ul>
                  </div>
                  <div>
                    <h4 className="font-semibold text-gray-700 mb-1">داخلية</h4>
                    <ul className="list-disc list-inside text-gray-700 space-y-1">
                      {analysis.analysis.incentives?.internal?.map(
                        (inc: string, i: number) => (
                          <li key={i}>{inc}</li>
                        )
                      )}
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Patterns */}
        {analysis.patterns && analysis.patterns.length > 0 && (
          <div className="bg-white rounded-lg shadow-sm p-6">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">
              الأنماط السلوكية
            </h2>
            <div className="space-y-3">
              {analysis.patterns.map((pattern: any, i: number) => (
                <div key={i} className="border-r-4 border-indigo-500 pr-4">
                  <h3 className="font-bold text-gray-800">{pattern.actor}</h3>
                  <p className="text-gray-700 mt-1">{pattern.pattern}</p>
                  <p className="text-sm text-gray-600 mt-1">
                    الأهمية: {pattern.significance}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Power Assessment */}
        {analysis.powerAssessment && analysis.powerAssessment.length > 0 && (
          <div className="bg-white rounded-lg shadow-sm p-6">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">
              تقييم القوة
            </h2>
            <div className="space-y-3">
              {analysis.powerAssessment.map((assessment: any, i: number) => (
                <div key={i} className="border-r-4 border-green-500 pr-4">
                  <h3 className="font-bold text-gray-800">{assessment.actor}</h3>
                  <p className="text-sm text-gray-600 mt-1">
                    نوع القوة: {assessment.powerType}
                  </p>
                  <p className="text-gray-700 mt-1">{assessment.assessment}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Timeline */}
        {analysis.timeline && analysis.timeline.length > 0 && (
          <div className="bg-white rounded-lg shadow-sm p-6">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">
              الجدول الزمني
            </h2>
            <div className="space-y-3">
              {analysis.timeline.map((event: any, i: number) => (
                <div key={i} className="flex gap-4">
                  <div className="text-sm font-semibold text-gray-600 w-32">
                    {event.date}
                  </div>
                  <div className="flex-1">
                    <p className="text-gray-700">{event.event}</p>
                    {event.sourceNumbers && event.sourceNumbers.length > 0 && (
                      <p className="text-xs text-gray-500 mt-1">
                        المصادر: [{event.sourceNumbers.join(', ')}]
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Scenarios */}
        {analysis.scenarios && analysis.scenarios.length > 0 && (
          <div className="bg-white rounded-lg shadow-sm p-6">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">
              السيناريوهات المستقبلية
            </h2>
            <div className="space-y-4">
              {analysis.scenarios.map((scenario: any, i: number) => (
                <div key={i} className="border border-gray-200 rounded-lg p-4">
                  <h3 className="font-bold text-gray-800 mb-2">
                    {scenario.title}
                  </h3>
                  <p className="text-gray-700 mb-2">{scenario.description}</p>
                  <p className="text-sm text-gray-600">
                    الاحتمالية: {scenario.probability}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Recommendations */}
        {analysis.recommendations && analysis.recommendations.length > 0 && (
          <div className="bg-white rounded-lg shadow-sm p-6">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">
              التوصيات الاستراتيجية
            </h2>
            <div className="space-y-3">
              {analysis.recommendations.map((rec: any, i: number) => (
                <div key={i} className="border-r-4 border-purple-500 pr-4">
                  <h3 className="font-bold text-gray-800">{rec.target}</h3>
                  <p className="text-gray-700 mt-1">{rec.recommendation}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Sources */}
        {analysis.sources && analysis.sources.length > 0 && (
          <div className="bg-white rounded-lg shadow-sm p-6">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">
              المصادر والمراجع
            </h2>
            <div className="space-y-2">
              {analysis.sources.map((source: any, i: number) => (
                <div key={i} className="text-sm">
                  <span className="font-semibold text-gray-700">
                    [{source.number}]
                  </span>{' '}
                  <a
                    href={source.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-indigo-600 hover:text-indigo-800"
                  >
                    {source.title}
                  </a>
                  {source.publishDate && (
                    <span className="text-gray-500 mr-2">
                      ({source.publishDate})
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Source Statistics */}
        {analysis.sourceStatistics && (
          <div className="bg-white rounded-lg shadow-sm p-6">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">
              إحصائيات المصادر
            </h2>
            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <h3 className="font-bold text-gray-800 mb-3">
                  التوزيع حسب اللغة
                </h3>
                <div className="space-y-2">
                  {Object.entries(analysis.sourceStatistics.languages || {}).map(
                    ([lang, count]) => (
                      <div key={lang} className="flex justify-between">
                        <span className="text-gray-700">{lang}</span>
                        <span className="font-semibold text-gray-900">{count as number}</span>
                      </div>
                    )
                  )}
                </div>
              </div>
              <div>
                <h3 className="font-bold text-gray-800 mb-3">
                  التوزيع حسب الدولة
                </h3>
                <div className="space-y-2">
                  {Object.entries(analysis.sourceStatistics.countries || {}).map(
                    ([country, count]) => (
                      <div key={country} className="flex justify-between">
                        <span className="text-gray-700">{country}</span>
                        <span className="font-semibold text-gray-900">
                          {count as number}
                        </span>
                      </div>
                    )
                  )}
                </div>
              </div>
            </div>
            <div className="mt-4 pt-4 border-t">
              <p className="text-gray-700">
                إجمالي المصادر:{' '}
                <span className="font-bold text-gray-900">
                  {analysis.sourceStatistics.totalSources}
                </span>
              </p>
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
}
