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
  if (photo.is_mine) return <span className="rounded-full bg-white px-3 py-1 text-xs font-semibold text-ink">Ảnh của bạn</span>;
  if (photo.purchased)
    return <span className="rounded-full bg-sea px-3 py-1 text-xs font-semibold text-midnight">Đã mua</span>;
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

export function PhotoCard({ photo, featured = false }: { photo: Photo; featured?: boolean }) {
  return (
    <Link
      to={`/anh/${photo.id}`}
      data-testid={`photo-card-${photo.id}`}
      className="shell group flex w-full flex-col transition-transform duration-700 ease-fluid hover:-translate-y-1"
    >
      <div className="core flex flex-1 flex-col transition-shadow duration-700 ease-fluid group-hover:shadow-lift">
        <div className={clsx('relative overflow-hidden bg-sunk', featured ? 'min-h-[22rem] flex-1' : 'aspect-[4/3]')}>
          <img
            src={photo.image_url}
            alt={photo.title}
            loading="lazy"
            className="absolute inset-0 size-full object-cover transition-transform duration-[1400ms] ease-fluid group-hover:scale-[1.05]"
          />
          <div className="absolute top-3 left-3 flex flex-wrap gap-2">
            <CategoryBadge id={photo.category} label={photo.category_label} />
            <StatusTag photo={photo} />
          </div>
          <span className="absolute top-3 right-3 rounded-full bg-white px-3 py-1 text-xs shadow-soft">
            <Coins n={photo.price} />
          </span>
        </div>
        <div className="flex items-end justify-between gap-4 p-5">
          <div className="min-w-0">
            <h2 className={clsx('font-semibold tracking-tight', featured ? 'text-2xl' : 'text-lg')}>{photo.title}</h2>
            <p className="mt-1 truncate font-mono text-xs text-ink-soft">{photo.seller}</p>
          </div>
          <div className="flex shrink-0 items-center gap-3">
            <span className="text-xs text-ink-soft">{soldLabel(photo.coins_earned)}</span>
            <ArrowIcon />
          </div>
        </div>
      </div>
    </Link>
  );
}
