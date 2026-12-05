import { clsx } from 'clsx';
import { ArrowLeft, PackageCheck, RotateCcw, ShoppingBag, Truck } from 'lucide-react';
import { useState } from 'react';
import { Link, useParams } from 'react-router';

import { ProductCard } from '../components/ProductCard';
import {
  Battery,
  EmptyState,
  GRADE_STYLE,
  GradeBadge,
  Loading,
  Money,
  Notice,
  ProductImage,
  QuantityStepper,
} from '../components/ui';
import { useProduct, useProducts } from '../hooks';
import { categoryName, GRADE_LABEL, GRADE_MEANING, GRADE_SHORT } from '../lib/labels';
import { formatVnd, FREE_SHIPPING_FROM } from '../lib/money';
import { useCart } from '../state/CartContext';

export function ProductPage() {
  const { id = '' } = useParams();
  const product = useProduct(id);
  const cart = useCart();
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState<number | null>(null);
  const related = useProducts({ category: product.data?.category ?? '' });

  if (product.isLoading) return <Loading />;
  if (product.isError || !product.data) {
    return (
      <EmptyState title="Không tìm thấy sản phẩm" action={<Link to="/" className="btn btn-primary">Về cửa hàng</Link>}>
        Sản phẩm có thể đã bị gỡ khỏi cửa hàng.
      </EmptyState>
    );
  }

  const p = product.data;
  const inCart = cart.quantityOf(p.id);
  const canAdd = Math.max(0, p.stock - inCart);
  const soldOut = p.stock <= 0;
  const others = (related.data ?? []).filter((r) => r.id !== p.id).slice(0, 4);

  function addToCart() {
    const amount = Math.min(qty, canAdd);
    if (amount <= 0) return;
    cart.add(p.id, amount, p.stock);
    setAdded(amount);
    setQty(1);
  }

  return (
    <>
      <nav aria-label="Đường dẫn" className="flex items-center gap-2 text-sm text-ink-soft">
        <Link to="/" className="inline-flex items-center gap-1.5 font-medium text-ink-soft no-underline hover:text-ink">
          <ArrowLeft size={16} aria-hidden="true" /> Cửa hàng
        </Link>
        <span aria-hidden="true">/</span>
        <Link to={`/?category=${p.category}`} className="text-ink-soft no-underline hover:text-ink">
          {categoryName(p.category)}
        </Link>
        <span aria-hidden="true">/</span>
        <span className="text-ink">{p.name}</span>
      </nav>

      <article className="grid gap-8 lg:grid-cols-[1.1fr_1fr]">
        <div className="panel overflow-hidden p-3">
          <ProductImage image={p.image} alt={p.name} dim={soldOut} className="aspect-square rounded-2xl" />
        </div>

        <div className="panel grid content-start gap-6 p-8">
          <div className="grid gap-2">
            <p className="eyebrow">{categoryName(p.category)}</p>
            <h1 className="text-4xl font-semibold">{p.name}</h1>
            <Money value={p.price} className="mt-1 text-3xl font-semibold" />
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className={clsx('grid content-start gap-3 rounded-2xl p-4', GRADE_STYLE[p.grade].soft)}>
              <GradeBadge grade={p.grade} full className="justify-self-start" />
              <p className="text-sm">
                <strong>
                  Hạng {GRADE_SHORT[p.grade]}, {GRADE_LABEL[p.grade].toLowerCase()}.
                </strong>{' '}
                {GRADE_MEANING[p.grade]}
              </p>
            </div>
            <div className="grid content-start gap-3 rounded-2xl bg-sunk/70 p-4">
              <p className="text-sm font-semibold">Pin</p>
              {p.battery !== null ? (
                <Battery value={p.battery} bar />
              ) : (
                <p className="text-sm text-ink-soft">Phụ kiện, không có pin để đo.</p>
              )}
            </div>
          </div>

          <p className="max-w-prose text-ink-soft">{p.description}</p>

          <div className="grid gap-4 rounded-2xl bg-page p-5">
            <p
              className={clsx('font-semibold', soldOut ? 'text-raspberry-ink' : p.stock <= 3 ? 'text-marigold-ink' : 'text-sea-ink')}
              data-testid="stock"
            >
              {soldOut ? 'Hết hàng' : `Còn ${p.stock} chiếc`}
              {inCart > 0 && !soldOut && <span className="font-normal text-ink-soft">, bạn đã có {inCart} trong giỏ</span>}
            </p>

            {soldOut ? (
              <button type="button" className="btn btn-primary btn-lg w-full" disabled>
                Hết hàng
              </button>
            ) : (
              <div className="flex items-center gap-3">
                <QuantityStepper value={Math.min(qty, Math.max(1, canAdd))} max={Math.max(1, canAdd)} onChange={setQty} />
                <button
                  type="button"
                  className="btn btn-primary btn-lg flex-1"
                  onClick={addToCart}
                  disabled={canAdd <= 0}
                  data-testid="add-to-cart"
                >
                  <ShoppingBag size={18} aria-hidden="true" /> Thêm vào giỏ
                </button>
              </div>
            )}

            {canAdd <= 0 && !soldOut && <Notice tone="info">Bạn đã có toàn bộ số máy còn lại trong giỏ.</Notice>}
            {added !== null && (
              <Notice tone="ok">
                Đã thêm {added} chiếc vào giỏ. <Link to="/gio-hang">Xem giỏ hàng</Link>
              </Notice>
            )}
          </div>

          <ul className="grid gap-3 text-sm text-ink-soft sm:grid-cols-3">
            <li className="flex items-center gap-2">
              <Truck size={18} className="text-sea-ink" aria-hidden="true" /> Miễn phí giao từ {formatVnd(FREE_SHIPPING_FROM)}
            </li>
            <li className="flex items-center gap-2">
              <PackageCheck size={18} className="text-sea-ink" aria-hidden="true" /> Trả tiền khi nhận máy
            </li>
            <li className="flex items-center gap-2">
              <RotateCcw size={18} className="text-sea-ink" aria-hidden="true" /> Kiểm tra máy khi giao
            </li>
          </ul>
        </div>
      </article>

      {others.length > 0 && (
        <section className="grid gap-5" aria-labelledby="related">
          <h2 id="related" className="text-2xl font-semibold">
            Cùng danh mục
          </h2>
          <div className="grid grid-cols-[repeat(auto-fill,minmax(260px,1fr))] gap-6">
            {others.map((o) => (
              <ProductCard key={o.id} product={o} />
            ))}
          </div>
        </section>
      )}
    </>
  );
}
