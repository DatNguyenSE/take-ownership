import { useQuery } from '@tanstack/react-query';
import { Check, MapPin, Phone } from 'lucide-react';
import { Link, useLocation, useParams } from 'react-router';

import { api } from '../api';
import { EmptyState, Loading, Money, StatusPill } from '../components/ui';
import { formatDate } from '../lib/labels';

export function OrderPage() {
  const { code = '' } = useParams();
  const location = useLocation();
  const justPlaced = Boolean((location.state as { justPlaced?: boolean } | null)?.justPlaced);
  const order = useQuery({ queryKey: ['order', code], queryFn: () => api.order(code) });

  if (order.isLoading) return <Loading />;
  if (!order.data) {
    return <EmptyState title="Không tìm thấy đơn hàng" action={<Link to="/" className="btn btn-primary">Về cửa hàng</Link>} />;
  }
  const o = order.data;

  return (
    <section className="mx-auto grid w-full max-w-3xl gap-6" data-testid="confirmation">
      <div className="panel overflow-hidden">
        <div className="relative bg-midnight px-10 py-10 text-white">
          <div className="pointer-events-none absolute -right-16 -bottom-20 size-64 rounded-full bg-sea/15 blur-2xl" aria-hidden="true" />
          {justPlaced ? (
            <>
              <span className="grid size-14 animate-rise place-items-center rounded-2xl bg-sea text-midnight">
                <Check size={28} strokeWidth={3} aria-hidden="true" />
              </span>
              <h1 className="mt-5 text-3xl font-semibold">Đã nhận đơn hàng</h1>
              <p className="mt-2 max-w-lg text-mist">
                Take Ownership sẽ gọi cho {o.customer_name} để xác nhận giờ giao. Bạn thanh toán khi nhận máy.
              </p>
            </>
          ) : (
            <h1 className="text-3xl font-semibold">Đơn hàng {o.code}</h1>
          )}

          <dl className="relative mt-8 grid grid-cols-2 gap-6 sm:grid-cols-4">
            <div>
              <dt className="text-sm text-mist">Mã đơn</dt>
              <dd className="mt-1 font-mono text-2xl font-semibold text-sea" data-testid="order-code">
                {o.code}
              </dd>
            </div>
            <div>
              <dt className="text-sm text-mist">Tổng cộng</dt>
              <dd className="mt-1 text-2xl font-semibold" data-testid="order-total">
                <Money value={o.total} />
              </dd>
            </div>
            <div>
              <dt className="text-sm text-mist">Trạng thái</dt>
              <dd className="mt-2">
                <StatusPill status={o.status} />
              </dd>
            </div>
            <div>
              <dt className="text-sm text-mist">Ngày đặt</dt>
              <dd className="mt-1.5 font-mono text-sm">{formatDate(o.created_at)}</dd>
            </div>
          </dl>
        </div>

        <div className="grid gap-6 p-8">
          <table className="table-base">
            <thead>
              <tr>
                <th scope="col" className="pl-0!">Sản phẩm</th>
                <th scope="col" className="text-right!">Số lượng</th>
                <th scope="col" className="text-right!">Đơn giá</th>
                <th scope="col" className="pr-0! text-right!">Thành tiền</th>
              </tr>
            </thead>
            <tbody>
              {o.lines.map((l) => (
                <tr key={l.product_id}>
                  <td className="pl-0! font-medium">{l.product_name}</td>
                  <td className="text-right font-mono">{l.quantity}</td>
                  <td className="text-right"><Money value={l.unit_price} /></td>
                  <td className="pr-0! text-right"><Money value={l.unit_price * l.quantity} /></td>
                </tr>
              ))}
            </tbody>
          </table>

          <dl className="ml-auto grid w-full max-w-xs gap-2 text-sm">
            <div className="flex justify-between">
              <dt className="text-ink-soft">Tạm tính</dt>
              <dd><Money value={o.subtotal} /></dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-ink-soft">Phí giao hàng</dt>
              <dd>{o.shipping === 0 ? <span className="font-medium text-sea-ink">Miễn phí</span> : <Money value={o.shipping} />}</dd>
            </div>
            <div className="mt-1 flex items-baseline justify-between pt-3 text-base font-semibold shadow-[inset_0_1px_0_var(--color-line)]">
              <dt>Tổng cộng</dt>
              <dd className="text-xl"><Money value={o.total} /></dd>
            </div>
          </dl>

          <div className="grid gap-3 rounded-2xl bg-page p-5 text-sm sm:grid-cols-2">
            <p className="flex items-start gap-2">
              <MapPin size={16} className="mt-0.5 shrink-0 text-sea-ink" aria-hidden="true" />
              <span>{o.address}</span>
            </p>
            <p className="flex items-start gap-2">
              <Phone size={16} className="mt-0.5 shrink-0 text-sea-ink" aria-hidden="true" />
              <span className="font-mono">{o.phone}</span>
            </p>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap gap-3">
        <Link to="/" className="btn btn-primary btn-lg">Tiếp tục mua</Link>
        <Link to={`/tra-cuu?phone=${o.phone}`} className="btn btn-soft btn-lg">Xem các đơn của tôi</Link>
      </div>
    </section>
  );
}
