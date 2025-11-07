import Layout from '../components/Layout';
import { trpc } from '../lib/trpc';
import { useNavigate } from 'react-router-dom';

export default function EventsRepositoryPage() {
  const navigate = useNavigate();
  const { data: events, isLoading } = trpc.rebuiltSystems.getEvents.useQuery();

  return (
    <Layout>
      <div className="bg-white rounded-lg shadow-sm p-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-4">
          مستودع الأحداث
        </h2>

        {isLoading && <p className="text-gray-600">جاري التحميل...</p>}

        {events && events.length > 0 ? (
          <div className="space-y-3">
            {events.map((event) => (
              <div
                key={event.id}
                className="border border-gray-200 rounded-lg p-4 hover:border-indigo-300 transition cursor-pointer"
                onClick={() => navigate(`/event/${event.id}`)}
              >
                <h3 className="font-bold text-gray-900">{event.title}</h3>
                {event.description && (
                  <p className="text-gray-600 text-sm mt-2">{event.description}</p>
                )}
                <div className="flex gap-4 mt-3 text-xs text-gray-500">
                  <span>التصنيف: {event.category || 'غير محدد'}</span>
                  <span>
                    الحالة: {event.status === 'ACTIVE' ? 'نشط' : 'مؤرشف'}
                  </span>
                </div>
              </div>
            ))}
          </div>
        ) : (
          !isLoading && (
            <p className="text-gray-500 text-center py-8">لا توجد أحداث</p>
          )
        )}
      </div>
    </Layout>
  );
}
