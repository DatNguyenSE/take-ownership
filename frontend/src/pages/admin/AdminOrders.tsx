import { useQuery } from '@tanstack/react-query';
import { api } from '../../api';
import { Coins } from '../../components/PhotoBits';
import { formatDate } from '../../lib/labels';

export function AdminOrders() {
  const { data, isPending, isError } = useQuery({ queryKey: ['admin', 'orders'], queryFn: api.admin.orders });

  return (
    <section className="panel p-6">
      <h1 className="text-2xl font-bold">Vote orders</h1>
      {isPending ? (
        <p className="mt-4 text-ink-soft">Loading...</p>
      ) : isError ? (
        <p className="mt-4">Could not load vote orders.</p>
      ) : data.length === 0 ? (
        <p className="mt-4 text-ink-soft">No votes yet.</p>
      ) : (
        <div className="mt-4 overflow-x-auto">
          <table className="table-base">
            <thead>
              <tr>
                <th>Code</th>
                <th>Voter</th>
                <th>Photos</th>
                <th>Total</th>
                <th>Date</th>
              </tr>
            </thead>
            <tbody>
              {data.map((o) => (
                <tr key={o.code}>
                  <td className="font-mono font-semibold">{o.code}</td>
                  <td className="font-mono text-xs">{o.buyer}</td>
                  <td className="font-mono">{o.photo_count}</td>
                  <td>
                    <Coins n={o.total} />
                  </td>
                  <td className="font-mono text-xs">{formatDate(o.created_at)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
