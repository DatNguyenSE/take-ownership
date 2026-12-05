import { useQuery } from '@tanstack/react-query';
import { clsx } from 'clsx';
import { AlertTriangle, ArrowRight, ReceiptText, Wallet } from 'lucide-react';
import type { ReactNode } from 'react';
import { Link } from 'react-router';

import { api } from '../../api';
import { GradeBadge, Loading, Money, Notice, PageTitle, ProductImage, StatusPill } from '../../components/ui';
import { categoryName, formatDate, STATUS_LABEL } from '../../lib/labels';
import type { OrderStatus } from '../../types';

const STATUS_ORDER: OrderStatus[] = ['New', 'Shipping', 'Completed', 'Cancelled'];
const STATUS_BAR: Record<OrderStatus, string> = {
  New: 'bg-cerulean',
  Shipping: 'bg-marigold',
  Completed: 'bg-sea',
  Cancelled: 'bg-raspberry',
};

function Stat({ label, value, note, icon, tone }: { label: string; value: ReactNode; note: ReactNode; icon: ReactNode; tone: string }) {
  return (
    <div className="panel grid gap-4 p-6">
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium text-ink-soft">{label}</span>
        <span className={clsx('grid size-10 place-items-center rounded-2xl', tone)}>{icon}</span>
      </div>
      <strong className="text-3xl font-semibold">{value}</strong>
      <span className="text-xs text-ink-soft">{note}</span>
    </div>
  );
}

export function AdminOverview() {
  const ov = useQuery({ queryKey: ['admin', 'overview'], queryFn: api.admin.overview });
  const orders = useQuery({ queryKey: ['admin', 'orders'], queryFn: api.admin.orders });

  if (ov.isLoading) return <Loading />;
  if (!ov.data) return <Notice tone="alert">Không tải được số liệu.</Notice>;
  const d = ov.data;
  const total = Math.max(1, d.order_count);
  const recent = (orders.data ?? []).slice(0, 5);

  return (
    <>
      <PageTitle title="Tổng quan">
        <p className="text-sm text-ink-soft">Số liệu tính trên mọi đơn đã nhận</p>
      </PageTitle>

      <div className="grid gap-5 md:grid-cols-3">
        <Stat
          label="Doanh thu"
          value={<span data-testid="revenue"><Money value={d.revenue} /></span>}
          note="Tổng các đơn chưa hủy, đã gồm phí giao"
          icon={<Wallet size={20} aria-hidden="true" />}
          tone="bg-sea-soft text-sea-ink"
        />
        <Stat
          label="Số đơn hàng"
          value={<span className="font-mono" data-testid="order-count">{d.order_count}</span>}
          note={<Link to="/admin/don-hang" className="font-semibold text-cerulean-ink">Xem đơn hàng</Link>}
          icon={<ReceiptText size={20} aria-hidden="true" />}
          tone="bg-marigold-soft text-marigold-ink"
        />
        <Stat
          label="Sắp hết hàng"
          value={<span className="font-mono">{d.low_stock.length}</span>}
          note={`Còn ${d.low_stock_limit} chiếc trở xuống, gồm cả máy đã hết`}
          icon={<AlertTriangle size={20} aria-hidden="true" />}
          tone="bg-coral-soft text-coral-ink"
        />
      </div>

      <div className="grid gap-5 xl:grid-cols-[1fr_1fr]">
        <section className="panel grid content-start gap-5 p-6">
          <h2 className="text-lg font-semibold">Đơn theo trạng thái</h2>
          <div className="flex h-3 overflow-hidden rounded-full bg-sunk" aria-hidden="true">
            {STATUS_ORDER.map((s) => (
              <span key={s} className={STATUS_BAR[s]} style={{ width: `${((d.orders_by_status[s] ?? 0) / total) * 100}%` }} />
            ))}
          </div>
          <ul className="grid grid-cols-2 gap-3">
            {STATUS_ORDER.map((s) => (
              <li key={s} className="flex items-center justify-between rounded-2xl bg-page px-4 py-3">
                <span className="flex items-center gap-2 text-sm">
                  <span className={clsx('size-2.5 rounded-full', STATUS_BAR[s])} aria-hidden="true" />
                  {STATUS_LABEL[s]}
                </span>
                <span className="font-mono font-semibold">{d.orders_by_status[s] ?? 0}</span>
              </li>
            ))}
          </ul>

          <div className="mt-2 flex items-center justify-between">
            <h3 className="font-semibold">Đơn mới nhất</h3>
            <Link to="/admin/don-hang" className="inline-flex items-center gap-1 text-sm font-semibold text-cerulean-ink no-underline">
              Tất cả <ArrowRight size={14} aria-hidden="true" />
            </Link>
          </div>
          {recent.length === 0 ? (
            <p className="text-sm text-ink-soft">Chưa có đơn hàng.</p>
          ) : (
            <ul className="grid gap-1">
              {recent.map((o) => (
                <li key={o.code} className="flex items-center gap-4 rounded-2xl px-3 py-2.5 hover:bg-page">
                  <span className="font-mono text-sm font-semibold">{o.code}</span>
                  <span className="flex-1 truncate text-sm text-ink-soft">{o.customer_name}</span>
                  <span className="hidden font-mono text-xs text-ink-faint lg:inline">{formatDate(o.created_at)}</span>
                  <Money value={o.total} className="text-sm" />
                  <StatusPill status={o.status} />
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="panel grid content-start gap-4 p-6">
          <h2 className="text-lg font-semibold">Thiết bị sắp hết</h2>
          {d.low_stock.length === 0 ? (
            <p className="text-sm text-ink-soft">Mọi thiết bị đều còn trên {d.low_stock_limit} chiếc.</p>
          ) : (
            <ul className="grid gap-2">
              {d.low_stock.map((p) => (
                <li key={p.id}>
                  <Link
                    to={`/admin/san-pham/${p.id}`}
                    className="flex items-center gap-4 rounded-2xl p-2.5 text-ink no-underline transition hover:bg-page"
                  >
                    <ProductImage image={p.image} alt="" className="size-12 shrink-0 rounded-xl" />
                    <span className="grid flex-1">
                      <span className="font-medium">{p.name}</span>
                      <span className="text-xs text-ink-soft">{categoryName(p.category)}</span>
                    </span>
                    <GradeBadge grade={p.grade} />
                    <span
                      className={clsx(
                        'min-w-16 rounded-full px-3 py-1 text-center font-mono text-xs font-semibold',
                        p.stock === 0 ? 'bg-raspberry-soft text-raspberry-ink' : 'bg-marigold-soft text-marigold-ink',
                      )}
                    >
                      {p.stock === 0 ? 'Hết' : `Còn ${p.stock}`}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </>
  );
}
