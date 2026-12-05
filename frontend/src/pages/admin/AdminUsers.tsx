import { useQuery } from '@tanstack/react-query';
import { api } from '../../api';
import { Coins } from '../../components/PhotoBits';

export function AdminUsers() {
  const { data, isPending, isError } = useQuery({ queryKey: ['admin', 'users'], queryFn: api.admin.users });

  return (
    <section className="panel p-6">
      <h1 className="text-2xl font-bold">Tài khoản</h1>
      {isPending ? (
        <p className="mt-4 text-ink-soft">Đang tải...</p>
      ) : isError ? (
        <p className="mt-4">Không tải được danh sách tài khoản.</p>
      ) : (
        <div className="mt-4 overflow-x-auto">
          <table className="table-base">
            <thead>
              <tr>
                <th>Email</th>
                <th>Số dư</th>
                <th>Ảnh đã đăng</th>
                <th>Ảnh đã mua</th>
                <th>Vai trò</th>
              </tr>
            </thead>
            <tbody>
              {data.map((u) => (
                <tr key={u.email}>
                  <td className="font-mono text-xs">{u.email}</td>
                  <td>
                    <Coins n={u.balance} />
                  </td>
                  <td className="font-mono">{u.photos_posted}</td>
                  <td className="font-mono">{u.photos_bought}</td>
                  <td>{u.is_admin ? 'Admin' : 'Người dùng'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
