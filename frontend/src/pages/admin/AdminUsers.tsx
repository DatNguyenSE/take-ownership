import { useQuery } from '@tanstack/react-query';
import { api } from '../../api';
import { Coins } from '../../components/PhotoBits';

export function AdminUsers() {
  const { data, isPending, isError } = useQuery({ queryKey: ['admin', 'users'], queryFn: api.admin.users });

  return (
    <section className="panel p-6">
      <h1 className="text-2xl font-bold">Accounts</h1>
      {isPending ? (
        <p className="mt-4 text-ink-soft">Loading...</p>
      ) : isError ? (
        <p className="mt-4">Could not load accounts.</p>
      ) : (
        <div className="mt-4 overflow-x-auto">
          <table className="table-base">
            <thead>
              <tr>
                <th>Email</th>
                <th>Balance</th>
                <th>Shots shared</th>
                <th>Votes cast</th>
                <th>Role</th>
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
                  <td>{u.is_admin ? 'Admin' : 'Member'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
