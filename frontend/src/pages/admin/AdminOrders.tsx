import { useQuery } from '@tanstack/react-query';
import { api } from '../../api';
import { Coins } from '../../components/PhotoBits';
import { formatDate } from '../../lib/labels';

export function AdminOrders() {
  const { data, isPending, isError } = useQuery({ queryKey: ['admin', 'orders'], queryFn: api.admin.orders });

  return (
    <section className="panel p-6">
      <h1 className="text-2xl font-bold">Đơn hàng</h1>
      {isPending ? (
        <p className="mt-4 text-ink-soft">Đang tải...</p>
      ) : isError ? (
        <p className="mt-4">Không tải được đơn hàng.</p>
      ) : data.length === 0 ? (
        <p className="mt-4 text-ink-soft">Chưa có đơn hàng nào.</p>
      ) : (
        <div className="mt-4 overflow-x-auto">
          <table className="table-base">
            <thead>
              <tr>
                <th>Mã đơn</th>
                <th>Người mua</th>
                <th>Số ảnh</th>
                <th>Tổng</th>
                <th>Ngày tạo</th>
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
