import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router';
import { api } from '../api';
import { TimeRange, TrackBadge } from '../components/SessionBits';

export function AdminSessions() {
  const { data, isPending, isError } = useQuery({ queryKey: ['admin', 'sessions'], queryFn: api.admin.sessions });

  return (
    <section className="panel p-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl font-bold">Quản lý phiên</h1>
        <Link to="/admin/phien/moi" className="btn btn-primary">
          Thêm phiên
        </Link>
      </div>
      {isPending ? (
        <p className="mt-4 text-ink-soft">Đang tải...</p>
      ) : isError ? (
        <p className="mt-4">Không tải được danh sách phiên.</p>
      ) : (
        <div className="mt-4 overflow-x-auto">
          <table className="table-base">
            <thead>
              <tr>
                <th>Giờ</th>
                <th>Phiên</th>
                <th>Phòng</th>
                <th>Nhóm</th>
                <th>Sức chứa</th>
                <th>Đã đăng ký</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {data.map((s) => (
                <tr key={s.id}>
                  <td>
                    <TimeRange start={s.start_time} end={s.end_time} />
                  </td>
                  <td className="font-semibold">{s.title}</td>
                  <td>{s.room}</td>
                  <td>
                    <TrackBadge track={s.track} />
                  </td>
                  <td className="font-mono">{s.capacity}</td>
                  <td className="font-mono">{s.taken}</td>
                  <td>
                    <Link to={`/admin/phien/${s.id}`} className="btn btn-soft btn-sm">
                      Sửa
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
