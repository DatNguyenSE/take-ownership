import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router';
import { api } from '../api';
import { Coins } from '../components/PhotoBits';
import { useCart, useMe } from '../lib/session';
import type { Photo } from '../types';

/** The vote basket's photos, in the order they were added. Photos no longer on sale drop out of the list. */
export function useCartPhotos() {
  const { ids } = useCart();
  const query = useQuery({ queryKey: ['photos', '', ''], queryFn: () => api.photos() });
  const byId = new Map((query.data ?? []).map((p) => [p.id, p]));
  const photos = ids.map((id) => byId.get(id)).filter((p): p is Photo => p !== undefined);
  return { ...query, photos };
}

export function CartPage() {
  const { data: me } = useMe();
  const cart = useCart();
  const { photos, isPending } = useCartPhotos();
  const total = photos.reduce((sum, p) => sum + p.price, 0);

  if (!me)
    return (
      <p className="panel p-6">
        Sign in to use your vote basket.{' '}
        <Link to="/sign-in?next=/basket" className="font-semibold underline">
          Sign in
        </Link>
      </p>
    );
  if (isPending) return <p className="text-ink-soft">Loading your vote basket...</p>;

  return (
    <section className="panel mx-auto w-full max-w-3xl p-8">
      <h1 className="text-2xl font-bold">Vote basket</h1>
      {photos.length === 0 ? (
        <p className="mt-4 text-ink-soft">
          Your vote basket is empty.{' '}
          <Link to="/" className="font-semibold underline">
            Explore photos
          </Link>
        </p>
      ) : (
        <>
          <ul className="mt-6 grid gap-3">
            {photos.map((p) => (
              <li key={p.id} className="flex items-center gap-4 rounded-2xl bg-sunk p-3" data-testid={`cart-item-${p.id}`}>
                <img src={p.image_url} alt="" className="size-16 rounded-xl object-cover" />
                <Link to={`/photo/${p.id}`} className="flex-1 font-semibold">
                  {p.title}
                </Link>
                <Coins n={p.price} />
                <button type="button" className="btn btn-soft btn-sm" onClick={() => cart.remove(p.id)} data-testid={`cart-remove-${p.id}`}>
                  Remove
                </button>
              </li>
            ))}
          </ul>
          <dl className="mt-6 grid gap-2 text-sm">
            <div className="flex justify-between">
              <dt>Total</dt>
              <dd data-testid="cart-total">
                <Coins n={total} />
              </dd>
            </div>
            <div className="flex justify-between text-ink-soft">
              <dt>Your balance</dt>
              <dd>
                <Coins n={me.balance} />
              </dd>
            </div>
          </dl>
          <Link to="/vote" className="btn btn-primary btn-lg mt-6 w-full" data-testid="cart-checkout-link">
            Continue to cast votes
          </Link>
        </>
      )}
    </section>
  );
}
