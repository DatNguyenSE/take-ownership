import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router';
import { api } from '../../api';
import { CategoryBadge, Coins } from '../../components/PhotoBits';
import { UploadForm } from '../../components/UploadForm';

export function AdminPhotos() {
  const { data, isPending, isError } = useQuery({ queryKey: ['admin', 'photos'], queryFn: api.admin.photos });

  return (
    <>
      <section className="panel p-6">
        <h1 className="text-2xl font-bold">Photos</h1>
        {isPending ? (
          <p className="mt-4 text-ink-soft">Loading...</p>
        ) : isError ? (
          <p className="mt-4">Could not load photos.</p>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="table-base">
              <thead>
                <tr>
                  <th>Photo</th>
                  <th>Title</th>
                  <th>Category</th>
                  <th>Owner</th>
                  <th>Votes</th>
                  <th>ShareCoin</th>
                  <th>Status</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {data.map((p) => (
                  <tr key={p.id}>
                    <td>
                      <img src={p.image_url} alt="" className="h-12 w-16 rounded-lg object-cover" />
                    </td>
                    <td className="font-semibold">{p.title}</td>
                    <td>
                      <CategoryBadge id={p.category} label={p.category_label} />
                    </td>
                    <td className="font-mono text-xs">{p.seller}</td>
                    <td className="font-mono">{p.coins_earned}</td>
                    <td>
                      <Coins n={p.coins_earned} />
                    </td>
                    <td>{p.hidden ? 'Hidden' : 'Shown'}</td>
                    <td>
                      <Link to={`/admin/photo/${p.id}`} className="btn btn-soft btn-sm" data-testid={`admin-photo-edit-${p.id}`}>
                        Edit
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
      <section className="panel p-6">
        <h2 className="text-xl font-semibold">Add a photo</h2>
        <p className="mt-1 text-sm text-ink-soft">Photos added here are owned by the admin account.</p>
        <div className="mt-4">
          <UploadForm send={api.admin.upload} />
        </div>
      </section>
    </>
  );
}
