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
  if (photo.is_mine) return <span className="rounded-full bg-sunk px-3 py-1 text-xs font-semibold">Ảnh của bạn</span>;
  if (photo.purchased)
    return <span className="rounded-full bg-sea px-3 py-1 text-xs font-semibold text-midnight">Đã mua</span>;
  return null;
}

export function PhotoCard({ photo }: { photo: Photo }) {
  return (
    <Link
      to={`/anh/${photo.id}`}
      data-testid={`photo-card-${photo.id}`}
      className="panel group flex flex-col overflow-hidden transition hover:shadow-lift"
    >
      <img
        src={photo.image_url}
        alt={photo.title}
        loading="lazy"
        className="aspect-[4/3] w-full bg-sunk object-cover"
      />
      <div className="flex flex-1 flex-col gap-2 p-5">
        <div className="flex flex-wrap items-center gap-2">
          <CategoryBadge id={photo.category} label={photo.category_label} />
          <StatusTag photo={photo} />
        </div>
        <h2 className="text-lg font-semibold">{photo.title}</h2>
        <p className="text-sm text-ink-soft">
          Người bán: <span className="font-mono">{photo.seller}</span>
        </p>
        <div className="mt-auto flex items-center justify-between pt-2 text-sm">
          <Coins n={photo.price} />
          <span className="text-ink-soft">{soldLabel(photo.coins_earned)}</span>
        </div>
      </div>
    </Link>
  );
}
