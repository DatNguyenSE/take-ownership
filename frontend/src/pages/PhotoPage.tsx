import { useQuery } from '@tanstack/react-query';
import { Link, useLocation, useParams } from 'react-router';
import { api, downloadUrl } from '../api';
import { ArrowIcon, CategoryBadge, Coins, StatusTag } from '../components/PhotoBits';
import { Reveal } from '../components/Reveal';
import { formatDate, soldLabel } from '../lib/labels';
import { useCart, useMe } from '../lib/session';
import type { Photo } from '../types';

function Action({ photo }: { photo: Photo }) {
  const { data: me } = useMe();
  const cart = useCart();
  const location = useLocation();

  if (!me)
    return (
      <Link to={`/dang-nhap?next=${encodeURIComponent(location.pathname)}`} className="btn btn-primary btn-lg w-full justify-between" data-testid="photo-login-link">
        Đăng nhập để mua
        <ArrowIcon />
      </Link>
    );
  if (photo.is_mine)
    return <p className="rounded-2xl bg-sunk px-5 py-4 font-semibold">Đây là ảnh của bạn. Mỗi lượt mua cộng 1 ShareCoin cho bạn.</p>;
  if (photo.purchased)
    return (
      <a href={downloadUrl(photo.id)} className="btn btn-dark btn-lg w-full justify-between" data-testid="photo-download-link">
        Tải về
        <ArrowIcon glyph="↓" />
      </a>
    );
  if (cart.ids.includes(photo.id))
    return (
      <Link to="/gio-hang" className="btn btn-soft btn-lg w-full justify-between" data-testid="photo-in-cart-link">
        Đã có trong giỏ, xem giỏ hàng
        <ArrowIcon glyph="→" />
      </Link>
    );
  return (
    <button type="button" className="btn btn-primary btn-lg w-full justify-between" onClick={() => cart.add(photo.id)} data-testid="photo-add-to-cart-button">
      Thêm vào giỏ
      <ArrowIcon glyph="+" />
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
    <div className="grid items-start gap-6 lg:grid-cols-12">
      <Reveal className="shell lg:col-span-7">
        <div className="core">
          <img src={p.image_url} alt={p.title} className="max-h-[78vh] w-full bg-sunk object-cover" />
        </div>
      </Reveal>

      <Reveal delay={100} className="panel flex flex-col gap-6 p-8 lg:sticky lg:top-28 lg:col-span-5">
        <Link to="/" className="eyebrow-tag hover:text-ink">
          ← Cửa hàng
        </Link>
        <div className="flex flex-wrap items-center gap-2">
          <CategoryBadge id={p.category} label={p.category_label} />
          <StatusTag photo={p} />
        </div>
        <div>
          <h1 className="text-4xl leading-tight font-semibold">{p.title}</h1>
          {p.description && <p className="mt-3 text-ink-soft">{p.description}</p>}
        </div>

        <dl className="grid grid-cols-2 gap-3 text-sm">
          <div className="rounded-2xl bg-sunk px-4 py-3">
            <dt className="eyebrow">Giá</dt>
            <dd className="mt-1 text-lg">
              <Coins n={p.price} />
            </dd>
          </div>
          <div className="rounded-2xl bg-sunk px-4 py-3">
            <dt className="eyebrow">ShareCoin đã nhận</dt>
            <dd className="mt-1 text-lg" data-testid="photo-coins-earned">
              <Coins n={p.coins_earned} />
            </dd>
          </div>
          <div className="rounded-2xl bg-sunk px-4 py-3">
            <dt className="eyebrow">Người bán</dt>
            <dd className="mt-1 truncate font-mono">{p.seller}</dd>
          </div>
          <div className="rounded-2xl bg-sunk px-4 py-3">
            <dt className="eyebrow">Lượt mua</dt>
            <dd className="mt-1 font-semibold">{soldLabel(buyers.length)}</dd>
          </div>
        </dl>

        <Action photo={p} />

        <div>
          <h2 className="text-sm font-semibold tracking-[0.12em] text-ink-soft uppercase">Người mua</h2>
          {buyers.length === 0 ? (
            <p className="mt-2 text-sm text-ink-soft">Chưa có ai mua ảnh này.</p>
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
