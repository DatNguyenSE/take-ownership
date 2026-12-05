import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Link, useNavigate } from 'react-router';
import { api } from '../api';
import { Coins } from '../components/PhotoBits';
import { useCart, useMe } from '../lib/session';
import { useCartPhotos } from './CartPage';

export function CheckoutPage() {
  const { data: me } = useMe();
  const cart = useCart();
  const { photos, isPending } = useCartPhotos();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const total = photos.reduce((sum, p) => sum + p.price, 0);

  const mutation = useMutation({
    mutationFn: () => api.checkout(photos.map((p) => p.id)),
    onSuccess: (order) => {
      cart.clear();
      void queryClient.invalidateQueries();
      navigate(`/votes/${order.code}`);
    },
    onError: () => {
      void queryClient.invalidateQueries();
    },
  });

  if (!me || isPending) return <p className="text-ink-soft">Loading...</p>;
  if (photos.length === 0)
    return (
      <p className="panel p-6">
        Your vote basket is empty.{' '}
        <Link to="/" className="font-semibold underline">
          Explore photos
        </Link>
      </p>
    );

  return (
    <section className="panel mx-auto w-full max-w-xl p-8">
      <h1 className="text-2xl font-bold">Cast your votes</h1>
      <ul className="mt-4 grid gap-2 text-sm">
        {photos.map((p) => (
          <li key={p.id} className="flex justify-between">
            <span>{p.title}</span>
            <Coins n={p.price} />
          </li>
        ))}
      </ul>
      <dl className="mt-6 grid gap-2 rounded-2xl bg-sunk p-5 text-sm">
        <div className="flex justify-between font-semibold">
          <dt>Total</dt>
          <dd data-testid="checkout-total">
            <Coins n={total} />
          </dd>
        </div>
        <div className="flex justify-between">
          <dt>Balance now</dt>
          <dd>
            <Coins n={me.balance} />
          </dd>
        </div>
        <div className="flex justify-between">
          <dt>Balance after voting</dt>
          <dd data-testid="checkout-balance-after">
            <Coins n={me.balance - total} />
          </dd>
        </div>
      </dl>
      {mutation.error && (
        <p className="mt-4 rounded-xl bg-raspberry-soft px-4 py-3 text-sm font-medium text-raspberry-ink" role="alert">
          {mutation.error.message}
        </p>
      )}
      <button
        type="button"
        className="btn btn-primary btn-lg mt-6 w-full"
        disabled={mutation.isPending}
        onClick={() => mutation.mutate()}
        data-testid="checkout-submit-button"
      >
        {mutation.isPending ? 'Casting votes...' : 'Cast votes'}
      </button>
    </section>
  );
}
