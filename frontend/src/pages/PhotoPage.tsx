import { useQuery } from '@tanstack/react-query';
import { Link, useLocation, useParams } from 'react-router';
import { api, downloadUrl } from '../api';
import { ArrowIcon, CategoryBadge, Coins, RankBadge, StatusTag } from '../components/PhotoBits';
import { Reveal } from '../components/Reveal';
import { formatDate, votesLabel } from '../lib/labels';
import { useCart, useMe } from '../lib/session';
import type { Photo } from '../types';

function Action({ photo }: { photo: Photo }) {
  const { data: me } = useMe();
  const cart = useCart();
  const location = useLocation();

  if (!me)
    return (
      <Link to={`/sign-in?next=${encodeURIComponent(location.pathname)}`} className="btn btn-primary btn-lg w-full justify-between" data-testid="photo-login-link">
        Sign in to vote
        <ArrowIcon />
      </Link>
    );
  if (photo.is_mine)
    return <p className="rounded-2xl bg-sunk px-5 py-4 font-semibold">This is your shot. Every vote adds 1 ShareCoin to your balance.</p>;
  if (photo.purchased)
    return (
      <div className="grid gap-2">
        <p className="rounded-2xl bg-sea-soft px-5 py-3 text-sm font-semibold text-sea-ink">You voted for this photo.</p>
        <a href={downloadUrl(photo.id)} className="btn btn-dark btn-lg w-full justify-between" data-testid="photo-download-link">
          Download
          <ArrowIcon glyph="↓" />
        </a>
      </div>
    );
  if (cart.ids.includes(photo.id))
    return (
      <Link to="/basket" className="btn btn-soft btn-lg w-full justify-between" data-testid="photo-in-cart-link">
        In your vote basket. Go to the basket
        <ArrowIcon glyph="→" />
      </Link>
    );
  return (
    <button type="button" className="btn btn-primary btn-lg w-full justify-between" onClick={() => cart.add(photo.id)} data-testid="photo-add-to-cart-button">
      Add to vote basket
      <ArrowIcon glyph="+" />
    </button>
  );
}

export function PhotoPage() {
  const { id = '' } = useParams();
  const { data: p, isPending, isError } = useQuery({ queryKey: ['photo', id], queryFn: () => api.photo(id) });

  if (isPending) return <p className="text-ink-soft">Loading photo...</p>;
  if (isError)
    return (
      <p className="panel p-6">
        This photo was not found.{' '}
        <Link to="/" className="font-semibold underline">
          Back to Explore
        </Link>
      </p>
    );

  const buyers = p.buyers ?? [];
  return (
    <div className="grid items-start gap-6 lg:grid-cols-12">
      <Reveal className="lg:col-span-7">
        <div className="overflow-hidden rounded-[2rem] bg-sunk">
          <img src={p.image_url} alt={p.title} className="max-h-[80vh] w-full object-contain" />
        </div>
      </Reveal>

      <Reveal delay={100} className="panel flex flex-col gap-6 p-8 lg:sticky lg:top-24 lg:col-span-5">
        <Link to="/" className="eyebrow-tag hover:text-ink">
          ← Explore
        </Link>
        <div className="flex flex-wrap items-center gap-2">
          <CategoryBadge id={p.category} label={p.category_label} />
          <StatusTag photo={p} />
        </div>
        <div>
          <h1 className="text-4xl leading-tight font-semibold">{p.title}</h1>
          {p.description && <p className="mt-3 text-ink-soft">{p.description}</p>}
        </div>

        {p.rank && (
          <Link to="/leaderboard" className="flex items-center gap-3 rounded-2xl bg-sunk px-4 py-3 transition-colors duration-300 hover:bg-[#dde6e9]" data-testid="photo-rank">
            <RankBadge rank={p.rank} />
            <span className="text-sm font-semibold">#{p.rank} on the leaderboard</span>
          </Link>
        )}

        <dl className="grid grid-cols-2 gap-3 text-sm">
          <div className="rounded-2xl bg-sunk px-4 py-3">
            <dt className="eyebrow">Votes</dt>
            <dd className="mt-1 text-lg font-semibold">{votesLabel(buyers.length)}</dd>
          </div>
          <div className="rounded-2xl bg-sunk px-4 py-3">
            <dt className="eyebrow">ShareCoin earned</dt>
            <dd className="mt-1 text-lg" data-testid="photo-coins-earned">
              <Coins n={p.coins_earned} />
            </dd>
          </div>
          <div className="rounded-2xl bg-sunk px-4 py-3">
            <dt className="eyebrow">A vote costs</dt>
            <dd className="mt-1 text-lg">
              <Coins n={p.price} />
            </dd>
          </div>
          <div className="rounded-2xl bg-sunk px-4 py-3">
            <dt className="eyebrow">Shared by</dt>
            <dd className="mt-1 truncate font-mono">{p.seller}</dd>
          </div>
        </dl>

        <Action photo={p} />

        <div>
          <h2 className="text-sm font-semibold tracking-[0.12em] text-ink-soft uppercase">Voters</h2>
          {buyers.length === 0 ? (
            <p className="mt-2 text-sm text-ink-soft">No one has voted for this photo yet. Be the first.</p>
          ) : (
            <ul className="mt-3 grid gap-2 text-sm" data-testid="photo-buyers-list">
              {buyers.map((b, i) => (
                <li key={i} className="flex items-center justify-between gap-4 rounded-xl bg-sunk px-4 py-2">
                  <span className="font-mono">{b.email}</span>
                  <span className="text-xs text-ink-soft">{formatDate(b.created_at)}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </Reveal>
    </div>
  );
}
