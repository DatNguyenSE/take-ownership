import { useQuery } from '@tanstack/react-query';
import { Link, useLocation, useParams } from 'react-router';
import { api, downloadUrl } from '../api';
import { CategoryBadge, Coins, StatusTag } from '../components/PhotoBits';
import { formatDate, soldLabel } from '../lib/labels';
import { useCart, useMe } from '../lib/session';
import type { Photo } from '../types';

function Action({ photo }: { photo: Photo }) {
  const { data: me } = useMe();
  const cart = useCart();
  const location = useLocation();

  if (!me)
    return (
      <Link to={`/dang-nhap?next=${encodeURIComponent(location.pathname)}`} className="btn btn-primary btn-lg" data-testid="photo-login-link">
        Đăng nhập để mua
      </Link>
    );
  if (photo.is_mine) return <p className="font-semibold">Đây là ảnh của bạn.</p>;
  if (photo.purchased)
    return (
      <a href={downloadUrl(photo.id)} className="btn btn-dark btn-lg" data-testid="photo-download-link">
        Tải về
      </a>
    );
  if (cart.ids.includes(photo.id))
    return (
      <Link to="/gio-hang" className="btn btn-soft btn-lg" data-testid="photo-in-cart-link">
        Đã có trong giỏ, xem giỏ hàng
      </Link>
    );
  return (
    <button type="button" className="btn btn-primary btn-lg" onClick={() => cart.add(photo.id)} data-testid="photo-add-to-cart-button">
      Thêm vào giỏ
    </button>
  );
}

export function PhotoPage() {
  const { id = '' } = useParams();
  const { data: p, isPending, isError } = useQuery({ queryKey: ['photo', id], queryFn: () => api.photo(id) });

  if (isPending) return <p className="text-ink-soft">Đang tải ảnh...</p>;
  if (isError)
    return (
      <p className="panel p-6">
        Không tìm thấy ảnh này.{' '}
        <Link to="/" className="font-semibold underline">
          Về cửa hàng
        </Link>
      </p>
    );

  const buyers = p.buyers ?? [];
  return (
    <div className="grid gap-6 lg:grid-cols-[3fr_2fr]">
      <section className="panel overflow-hidden">
        <img src={p.image_url} alt={p.title} className="w-full bg-sunk object-contain" />
      </section>
      <section className="panel flex flex-col gap-4 p-8">
        <Link to="/" className="text-sm font-semibold text-cerulean-ink">
          ← Cửa hàng
        </Link>
        <div className="flex flex-wrap items-center gap-2">
          <CategoryBadge id={p.category} label={p.category_label} />
          <StatusTag photo={p} />
        </div>
        <h1 className="text-3xl font-bold">{p.title}</h1>
        {p.description && <p className="text-ink-soft">{p.description}</p>}
        <dl className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <dt className="eyebrow">Giá</dt>
            <dd>
              <Coins n={p.price} className="text-lg" />
            </dd>
          </div>
          <div>
            <dt className="eyebrow">Người bán</dt>
            <dd className="font-mono">{p.seller}</dd>
          </div>
          <div>
            <dt className="eyebrow">ShareCoin đã nhận</dt>
            <dd data-testid="photo-coins-earned">
              <Coins n={p.coins_earned} />
            </dd>
          </div>
          <div>
            <dt className="eyebrow">Lượt mua</dt>
            <dd>{soldLabel(buyers.length)}</dd>
          </div>
        </dl>
        <Action photo={p} />
        <div>
          <h2 className="font-semibold">Người mua</h2>
          {buyers.length === 0 ? (
            <p className="text-sm text-ink-soft">Chưa có ai mua ảnh này.</p>
          ) : (
            <ul className="mt-2 grid gap-1 text-sm" data-testid="photo-buyers-list">
              {buyers.map((b, i) => (
                <li key={i} className="flex justify-between gap-4">
                  <span className="font-mono">{b.email}</span>
                  <span className="text-ink-soft">{formatDate(b.created_at)}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>
    </div>
  );
}
