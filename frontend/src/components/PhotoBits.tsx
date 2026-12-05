import clsx from 'clsx';
import { Link } from 'react-router';
import { CATEGORY_STYLE, coins, soldLabel } from '../lib/labels';
import type { CategoryId, Photo } from '../types';

export function CategoryBadge({ id, label }: { id: CategoryId; label: string }) {
  return (
    <span className={clsx('inline-flex rounded-full px-3 py-1 text-xs font-semibold', CATEGORY_STYLE[id])}>
      {label}
    </span>
  );
}

export function Coins({ n, className }: { n: number; className?: string }) {
  return <span className={clsx('font-mono font-semibold tabular-nums', className)}>{coins(n)}</span>;
}

export function StatusTag({ photo }: { photo: Photo }) {
  if (photo.is_mine) return <span className="rounded-full bg-white px-3 py-1 text-xs font-semibold text-ink shadow-soft">Ảnh của bạn</span>;
  if (photo.purchased)
    return <span className="rounded-full bg-sea px-3 py-1 text-xs font-semibold text-midnight shadow-soft">Đã mua</span>;
  return null;
}

/** Trailing arrow in its own circle, for button-in-button links. */
export function ArrowIcon({ glyph = '↗' }: { glyph?: string }) {
  return (
    <span className="btn-icon" aria-hidden="true">
      {glyph}
    </span>
  );
}

/** Gallery tile: the photo at its real proportions, details on hover (always shown on touch screens). */
export function PhotoCard({ photo }: { photo: Photo }) {
  return (
    <Link
      to={`/anh/${photo.id}`}
      data-testid={`photo-card-${photo.id}`}
      className="group relative block overflow-hidden rounded-2xl bg-sunk"
    >
      <img
        src={photo.image_url}
        alt={photo.title}
        loading="lazy"
        className="block h-auto w-full transition-transform duration-[1200ms] ease-fluid group-hover:scale-[1.03]"
      />
      <div className="absolute top-3 left-3 flex gap-2">
        <StatusTag photo={photo} />
      </div>
      <div className="tile-info absolute inset-0 flex flex-col justify-end bg-deep/55 p-4 text-white">
        <div className="flex items-end justify-between gap-3">
          <div className="min-w-0">
            <p className="truncate text-lg font-semibold">{photo.title}</p>
            <p className="truncate text-sm text-mist">
              {photo.category_label} · {photo.seller}
            </p>
            <p className="mt-0.5 text-xs text-mist">{soldLabel(photo.coins_earned)}</p>
          </div>
          <span className="shrink-0 rounded-full bg-white px-3 py-1 text-xs text-midnight">
            <Coins n={photo.price} />
          </span>
        </div>
      </div>
    </Link>
  );
}
