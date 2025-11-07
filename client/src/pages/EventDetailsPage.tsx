import { useParams } from 'react-router-dom';
import Layout from '../components/Layout';
import { trpc } from '../lib/trpc';

export default function EventDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const { data: event } = trpc.events.getEventById.useQuery(
    { id: Number(id) },
    { enabled: !!id }
  );

  return (
    <Layout>
      <div className="bg-white rounded-lg shadow-sm p-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-4">
          {event?.title || 'تفاصيل الحدث'}
        </h2>
        {event?.description && (
          <p className="text-gray-700 mb-4">{event.description}</p>
        )}
        <div className="text-sm text-gray-600">
          <p>التصنيف: {event?.category || 'غير محدد'}</p>
          <p>الحالة: {event?.status || 'غير محدد'}</p>
        </div>
      </div>
    </Layout>
  );
}
