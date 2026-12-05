import { ArrowRight, ShoppingBag, Trash2, Truck } from 'lucide-react';
import type { ReactNode } from 'react';
import { Link, useNavigate } from 'react-router';

import { EmptyState, GradeBadge, Loading, Money, Notice, PageTitle, ProductImage, QuantityStepper } from '../components/ui';
import { useQuote } from '../hooks';
import { useCart } from '../state/CartContext';
import type { Quote } from '../types';

export function Summary({ quote, children }: { quote: Quote; children?: ReactNode }) {
  const missing = quote.free_shipping_from - quote.subtotal;
  const progress = Math.min(100, (quote.subtotal / quote.free_shipping_from) * 100);
  return (
    <aside className="panel sticky top-24 grid gap-5 p-6" aria-label="Tóm tắt đơn hàng">
      <h2 className="text-lg font-semibold">Tóm tắt</h2>

      <div className="grid gap-2 rounded-2xl bg-page p-4">
        <p className="flex items-center gap-2 text-sm font-medium">
          <Truck size={16} className="text-sea-ink" aria-hidden="true" />
          {quote.shipping === 0 ? (
            'Đơn của bạn được giao miễn phí'
          ) : (
            <span>
              Mua thêm <Money value={missing} /> để được giao miễn phí
            </span>
          )}
        </p>
        <span className="block h-2 overflow-hidden rounded-full bg-sunk" aria-hidden="true">
          <span className="block h-full rounded-full bg-sea transition-all duration-500" style={{ width: `${progress}%` }} />
        </span>
      </div>

      <dl className="grid gap-3">
        <div className="flex justify-between gap-3">
          <dt className="text-ink-soft">Tạm tính</dt>
          <dd className="font-semibold">
            <Money value={quote.subtotal} />
          </dd>
        </div>
        <div className="flex justify-between gap-3">
          <dt className="text-ink-soft">Phí giao hàng</dt>
          <dd className="font-semibold" data-testid="shipping">
            {quote.shipping === 0 ? <span className="text-sea-ink">Miễn phí</span> : <Money value={quote.shipping} />}
          </dd>
        </div>
        <div className="mt-1 flex items-baseline justify-between gap-3 pt-4 shadow-[inset_0_1px_0_var(--color-line)]">
          <dt className="font-semibold">Tổng cộng</dt>
          <dd className="text-2xl font-semibold" data-testid="total">
            <Money value={quote.total} />
          </dd>
        </div>
      </dl>
      {children}
    </aside>
  );
}

export function CartPage() {
  const cart = useCart();
  const quote = useQuote(cart.items);
  const navigate = useNavigate();

  if (cart.items.length === 0) {
    return (
      <EmptyState
        title="Giỏ hàng đang trống"
        icon={<ShoppingBag size={24} />}
        action={<Link to="/" className="btn btn-primary">Xem thiết bị</Link>}
      >
        Chọn một thiết bị để bắt đầu.
      </EmptyState>
    );
  }
  if (quote.isLoading || !quote.data) return <Loading label="Đang tính tiền" />;

  const q = quote.data;
  const blocked = q.lines.some((l) => l.error);
  const known = new Set(q.lines.map((l) => l.product_id));
  const gone = cart.items.filter((i) => !known.has(i.product_id));

  return (
    <>
      <PageTitle title="Giỏ hàng">
        <p className="text-ink-soft">{cart.units} sản phẩm</p>
      </PageTitle>
      <div className="grid items-start gap-6 lg:grid-cols-[1fr_380px]">
        <section className="panel grid gap-2 p-3" aria-label="Sản phẩm trong giỏ">
          {gone.length > 0 && (
            <Notice tone="alert">
              Một số sản phẩm không còn bán.
              <button type="button" className="cursor-pointer font-semibold underline" onClick={() => gone.forEach((g) => cart.remove(g.product_id))}>
                Bỏ khỏi giỏ
              </button>
            </Notice>
          )}
          <ul className="grid gap-1">
            {q.lines.map((l) => (
              <li
                key={l.product_id}
                className="grid grid-cols-[96px_minmax(0,1fr)_auto_150px_40px] items-center gap-5 rounded-2xl p-3 transition hover:bg-page"
                data-testid="cart-line"
              >
                <ProductImage image={l.image} alt={l.name} className="aspect-square rounded-xl" />
                <div className="grid gap-1.5">
                  <Link to={`/san-pham/${l.product_id}`} className="font-semibold text-ink no-underline hover:underline">
                    {l.name}
                  </Link>
                  <div className="flex flex-wrap items-center gap-2 text-sm text-ink-soft">
                    <GradeBadge grade={l.grade} />
                    <Money value={l.unit_price} />
                    <span>còn {l.stock} chiếc</span>
                  </div>
                  {l.error && <p className="text-sm font-medium text-raspberry-ink">{l.error}</p>}
                </div>
                <QuantityStepper
                  value={l.quantity}
                  max={Math.max(1, l.stock)}
                  onChange={(n) => cart.setQuantity(l.product_id, n, l.stock)}
                  label={`Số lượng ${l.name}`}
                />
                <Money value={l.line_total} className="text-right font-semibold" />
                <button
                  type="button"
                  className="icon-btn hover:bg-raspberry-soft hover:text-raspberry-ink"
                  onClick={() => cart.remove(l.product_id)}
                  aria-label={`Bỏ ${l.name} khỏi giỏ`}
                >
                  <Trash2 size={18} />
                </button>
              </li>
            ))}
          </ul>
        </section>

        <Summary quote={q}>
          {blocked && <Notice tone="alert">Sửa số lượng các dòng báo lỗi trước khi đặt hàng.</Notice>}
          <button
            type="button"
            className="btn btn-primary btn-lg w-full"
            disabled={blocked}
            onClick={() => navigate('/thanh-toan')}
            data-testid="go-checkout"
          >
            Đặt hàng <ArrowRight size={18} aria-hidden="true" />
          </button>
          <Link to="/" className="btn btn-soft w-full">
            Mua tiếp
          </Link>
        </Summary>
      </div>
    </>
  );
}
