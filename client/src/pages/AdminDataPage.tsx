import Layout from '../components/Layout';
import { trpc } from '../lib/trpc';

export default function AdminDataPage() {
  const { data: analyses, refetch: refetchAnalyses } =
    trpc.admin.getAllAnalyses.useQuery();
  const { data: entities, refetch: refetchEntities } =
    trpc.admin.getAllEntities.useQuery();
  const { data: behaviors, refetch: refetchBehaviors } =
    trpc.admin.getAllBehaviors.useQuery();
  const { data: factors, refetch: refetchFactors } =
    trpc.admin.getAllFactors.useQuery();

  const deleteAnalysisMutation = trpc.admin.deleteAnalysis.useMutation({
    onSuccess: () => refetchAnalyses(),
  });

  const deleteEntityMutation = trpc.admin.deleteEntity.useMutation({
    onSuccess: () => refetchEntities(),
  });

  const deleteBehaviorMutation = trpc.admin.deleteBehavior.useMutation({
    onSuccess: () => refetchBehaviors(),
  });

  const deleteFactorMutation = trpc.admin.deleteFactor.useMutation({
    onSuccess: () => refetchFactors(),
  });

  return (
    <Layout>
      <div className="space-y-6">
        <div className="bg-white rounded-lg shadow-sm p-6">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">
            إدارة البيانات
          </h2>
        </div>

        {/* Analyses */}
        <div className="bg-white rounded-lg shadow-sm p-6">
          <h3 className="text-xl font-bold text-gray-900 mb-4">
            التحليلات ({analyses?.length || 0})
          </h3>
          <div className="space-y-2 max-h-96 overflow-y-auto">
            {analyses?.slice(0, 20).map((analysis) => (
              <div
                key={analysis.id}
                className="flex justify-between items-center border-b pb-2"
              >
                <div>
                  <div className="font-semibold">{analysis.title}</div>
                  <div className="text-sm text-gray-600">
                    معرف: {analysis.id}
                  </div>
                </div>
                <button
                  onClick={() =>
                    confirm('حذف؟') &&
                    deleteAnalysisMutation.mutate({ id: analysis.id })
                  }
                  className="text-red-600 hover:text-red-800 text-sm"
                >
                  حذف
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Entities */}
        <div className="bg-white rounded-lg shadow-sm p-6">
          <h3 className="text-xl font-bold text-gray-900 mb-4">
            الكيانات ({entities?.length || 0})
          </h3>
          <div className="space-y-2 max-h-96 overflow-y-auto">
            {entities?.slice(0, 20).map((entity) => (
              <div
                key={entity.id}
                className="flex justify-between items-center border-b pb-2"
              >
                <div>
                  <div className="font-semibold">{entity.name}</div>
                  <div className="text-sm text-gray-600">
                    نوع: {entity.type} | ثقة: {entity.confidence}%
                  </div>
                </div>
                <button
                  onClick={() =>
                    confirm('حذف؟') &&
                    deleteEntityMutation.mutate({ id: entity.id })
                  }
                  className="text-red-600 hover:text-red-800 text-sm"
                >
                  حذف
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Behaviors */}
        <div className="bg-white rounded-lg shadow-sm p-6">
          <h3 className="text-xl font-bold text-gray-900 mb-4">
            السلوكيات ({behaviors?.length || 0})
          </h3>
          <div className="space-y-2 max-h-96 overflow-y-auto">
            {behaviors?.slice(0, 20).map((behavior) => (
              <div
                key={behavior.id}
                className="flex justify-between items-center border-b pb-2"
              >
                <div>
                  <div className="font-semibold">{behavior.entityName}</div>
                  <div className="text-sm text-gray-600">
                    {behavior.description}
                  </div>
                </div>
                <button
                  onClick={() =>
                    confirm('حذف؟') &&
                    deleteBehaviorMutation.mutate({ id: behavior.id })
                  }
                  className="text-red-600 hover:text-red-800 text-sm"
                >
                  حذف
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Factors */}
        <div className="bg-white rounded-lg shadow-sm p-6">
          <h3 className="text-xl font-bold text-gray-900 mb-4">
            العوامل ({factors?.length || 0})
          </h3>
          <div className="space-y-2 max-h-96 overflow-y-auto">
            {factors?.slice(0, 20).map((factor) => (
              <div
                key={factor.id}
                className="flex justify-between items-center border-b pb-2"
              >
                <div>
                  <div className="font-semibold">{factor.entityName}</div>
                  <div className="text-sm text-gray-600">
                    {factor.description}
                  </div>
                </div>
                <button
                  onClick={() =>
                    confirm('حذف؟') &&
                    deleteFactorMutation.mutate({ id: factor.id })
                  }
                  className="text-red-600 hover:text-red-800 text-sm"
                >
                  حذف
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </Layout>
  );
}
