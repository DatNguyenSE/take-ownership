import { clsx } from 'clsx';
import { Check, Plus } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router';

import { categoryName } from '../lib/labels';
import { useCart } from '../state/CartContext';
import { useCompare } from '../state/CompareContext';
import type { Product } from '../types';
import { Battery, GradeBadge, Money, ProductImage } from './ui';

export function ProductCard({ product }: { product: Product }) {
  const compare = useCompare();
  const cart = useCart();
  const [justAdded, setJustAdded] = useState(false);
  const soldOut = product.stock <= 0;
  const checked = compare.has(product.id);
  const left = product.stock - cart.quantityOf(product.id);

  function quickAdd() {
    if (left <= 0) return;
    cart.add(product.id, 1, product.stock);
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 1200);
  }

  return (
    <article
      className="group relative flex flex-col overflow-hidden rounded-3xl bg-white shadow-soft transition duration-300 hover:-translate-y-1 hover:shadow-lift"
      data-testid="product-card"
    >
      <Link to={`/san-pham/${product.id}`} className="flex flex-1 flex-col text-inherit no-underline focus-visible:rounded-3xl">
        <div className="relative m-2 overflow-hidden rounded-2xl">
          <ProductImage
            image={product.image}
            alt={product.name}
            dim={soldOut}
            className="aspect-[4/3] [&_img]:group-hover:scale-[1.04]"
          />
          <div className="absolute inset-x-3 top-3 flex items-start justify-between gap-2">
            <GradeBadge grade={product.grade} full className="shadow-sm" />
            {soldOut && (
              <span className="rounded-full bg-raspberry px-2.5 py-1 text-xs font-semibold text-white shadow-sm">Hết hàng</span>
            )}
          </div>
        </div>

        <div className="flex flex-1 flex-col gap-1 px-5 pt-2 pb-5">
          <p className="eyebrow">{categoryName(product.category)}</p>
          <h3 className="text-lg leading-snug font-semibold">{product.name}</h3>
          <p className="line-clamp-1 text-sm text-ink-faint">{product.description}</p>
          <div className="mt-auto flex items-end justify-between gap-3 pt-4">
            <div className="grid gap-1">
              <Money value={product.price} className="text-xl font-semibold" />
              {product.battery !== null ? (
                <Battery value={product.battery} />
              ) : (
                <span className="text-sm text-ink-faint">Phụ kiện</span>
              )}
            </div>
          </div>
        </div>
      </Link>

      {!soldOut && (
        <button
          type="button"
          onClick={quickAdd}
          disabled={left <= 0}
          className={clsx(
            'absolute right-4 bottom-5 grid size-11 cursor-pointer place-items-center rounded-full shadow-soft transition',
            justAdded ? 'bg-sea text-midnight' : 'bg-midnight text-white hover:bg-midnight-2',
            'disabled:cursor-not-allowed disabled:opacity-40',
          )}
          aria-label={`Thêm ${product.name} vào giỏ`}
          title={left <= 0 ? 'Bạn đã có toàn bộ số máy còn lại' : 'Thêm vào giỏ'}
        >
          {justAdded ? <Check size={20} /> : <Plus size={20} />}
        </button>
      )}

      <label
        className={clsx(
          'absolute top-5 right-5 inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-white/95 py-1 pr-3 pl-2 text-xs font-semibold shadow-sm transition',
          checked ? 'opacity-100' : 'opacity-0 group-hover:opacity-100 focus-within:opacity-100',
          soldOut && 'top-14',
          !checked && compare.full && 'cursor-not-allowed opacity-50',
        )}
      >
        <input
          type="checkbox"
          className="m-0 accent-midnight"
          checked={checked}
          disabled={!checked && compare.full}
          onChange={() => compare.toggle(product.id)}
        />
        So sánh
      </label>
    </article>
  );
}
