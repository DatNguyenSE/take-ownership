import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router';
import { api } from '../api';
import { CategoryBadge, Coins } from '../components/PhotoBits';
import { UploadForm } from '../components/UploadForm';
import { formatDate, votesLabel } from '../lib/labels';

export function MyShopPage() {
  const { data, isPending, isError } = useQuery({ queryKey: ['me', 'photos'], queryFn: api.myPhotos });

  return (
    <>
      <section className="panel p-8">
        <h1 className="text-2xl font-bold">My shots</h1>
        <p className="mt-1 text-sm text-ink-soft">Photos you share show up in Explore at once. Every vote adds 1 ShareCoin to your balance.</p>
        <div className="mt-6">
          <UploadForm send={api.upload} />
        </div>
      </section>

      <section className="panel p-8">
        <div className="flex flex-wrap items-baseline justify-between gap-4">
          <h2 className="text-xl font-semibold">Your shots</h2>
          {data && (
            <p className="text-sm" data-testid="myshop-total-earned">
              Total earned: <Coins n={data.total_earned} />
            </p>
          )}
        </div>
        {isPending ? (
          <p className="mt-4 text-ink-soft">Loading...</p>
        ) : isError ? (
          <p className="mt-4">Could not load your shots.</p>
        ) : data.photos.length === 0 ? (
          <p className="mt-4 text-ink-soft">You haven't shared a photo yet.</p>
        ) : (
          <ul className="mt-4 grid gap-4">
            {data.photos.map((p) => (
              <li key={p.id} className="flex flex-wrap gap-4 rounded-2xl bg-sunk p-4">
                <img src={p.image_url} alt="" className="h-20 w-28 rounded-xl object-cover" />
                <div className="flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <Link to={`/photo/${p.id}`} className="font-semibold">
                      {p.title}
                    </Link>
                    <CategoryBadge id={p.category} label={p.category_label} />
                    {p.hidden && <span className="text-xs font-semibold text-raspberry-ink">Hidden</span>}
                  </div>
                  <p className="mt-1 text-sm text-ink-soft">
                    {votesLabel(p.coins_earned)} · <Coins n={p.coins_earned} />
                  </p>
                  {p.buyers.length > 0 && (
                    <ul className="mt-2 grid gap-1 text-sm">
                      {p.buyers.map((b, i) => (
                        <li key={i} className="flex justify-between gap-4">
                          <span className="font-mono">{b.email}</span>
                          <span className="text-ink-soft">{formatDate(b.created_at)}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}
