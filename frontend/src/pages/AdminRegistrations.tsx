import { useQuery } from '@tanstack/react-query';
import { api } from '../api';
import { TimeRange } from '../components/SessionBits';
import { STATUS_LABEL } from '../lib/labels';

export function AdminRegistrations() {
  const { data, isPending, isError } = useQuery({
    queryKey: ['admin', 'registrations'],
    queryFn: api.admin.registrations,
  });

  return (
    <section className="panel p-6">
      <h1 className="text-2xl font-bold">Danh sách đăng ký</h1>
      {isPending ? (
        <p className="mt-4 text-ink-soft">Đang tải...</p>
      ) : isError ? (
        <p className="mt-4">Không tải được danh sách đăng ký.</p>
      ) : data.length === 0 ? (
        <p className="mt-4 text-ink-soft">Chưa có ai đăng ký.</p>
      ) : (
        <div className="mt-4 overflow-x-auto">
          <table className="table-base">
            <thead>
              <tr>
                <th>Mã</th>
                <th>Người đăng ký</th>
                <th>Phiên</th>
                <th>Trạng thái</th>
                <th>Ngày tạo</th>
              </tr>
            </thead>
            <tbody>
              {data.map((r) => (
                <tr key={r.code}>
                  <td className="font-mono font-semibold">{r.code}</td>
                  <td>
                    <div className="font-semibold">{r.name}</div>
                    <div className="font-mono text-xs text-ink-soft">{r.phone}</div>
                    <div className="text-xs text-ink-soft">{r.email}</div>
                  </td>
                  <td>
                    <div>{r.session_title}</div>
                    <TimeRange start={r.start_time} end={r.end_time} />
                  </td>
                  <td>{STATUS_LABEL[r.status]}</td>
                  <td className="font-mono text-xs">{new Date(r.created_at).toLocaleString('vi-VN')}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
