import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router';
import { api, downloadUrl } from '../api';
import { CategoryBadge } from '../components/PhotoBits';
import { formatDate } from '../lib/labels';

export function MyPhotosPage() {
  const { data, isPending, isError } = useQuery({ queryKey: ['me', 'purchases'], queryFn: api.purchases });

  return (
    <section className="panel p-8">
      <h1 className="text-2xl font-bold">My votes</h1>
      <p className="mt-1 text-sm text-ink-soft">Photos you voted for, newest first. You can download each one.</p>
      {isPending ? (
        <p className="mt-4 text-ink-soft">Loading...</p>
      ) : isError ? (
        <p className="mt-4">Could not load your votes.</p>
      ) : data.length === 0 ? (
        <p className="mt-4 text-ink-soft">
          You haven't voted yet.{' '}
          <Link to="/" className="font-semibold underline">
            Explore photos
          </Link>
        </p>
      ) : (
        <ul className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3" data-testid="my-photos-list">
          {data.map((p) => (
            <li key={p.id} className="overflow-hidden rounded-2xl bg-sunk">
              <img src={p.image_url} alt={p.title} className="aspect-[4/3] w-full object-cover" />
              <div className="grid gap-2 p-4">
                <div className="flex items-center gap-2">
                  <CategoryBadge id={p.category} label={p.category_label} />
                  <span className="font-mono text-xs text-ink-soft">{p.order_code}</span>
                </div>
                <Link to={`/photo/${p.id}`} className="font-semibold">
                  {p.title}
                </Link>
                <p className="text-xs text-ink-soft">Voted on {formatDate(p.bought_at)}</p>
                <a href={downloadUrl(p.id)} className="btn btn-dark btn-sm">
                  Download
                </a>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
