import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { clsx } from 'clsx';
import { ChevronDown, Mail, MapPin, ReceiptText } from 'lucide-react';
import { Fragment, useMemo, useState } from 'react';

import { api, ApiError } from '../../api';
import { EmptyState, Loading, Money, Notice, PageTitle, StatusPill } from '../../components/ui';
import { formatDate, STATUS_LABEL } from '../../lib/labels';
import type { OrderStatus } from '../../types';

const STATUSES: OrderStatus[] = ['New', 'Shipping', 'Completed', 'Cancelled'];

export function AdminOrders() {
  const qc = useQueryClient();
  const orders = useQuery({ queryKey: ['admin', 'orders'], queryFn: api.admin.orders });
  const [open, setOpen] = useState<string | null>(null);
  const [filter, setFilter] = useState<OrderStatus | ''>('');
  const [message, setMessage] = useState<{ tone: 'ok' | 'alert'; text: string } | null>(null);

  const counts = useMemo(() => {
    const c: Partial<Record<OrderStatus, number>> = {};
    for (const o of orders.data ?? []) c[o.status] = (c[o.status] ?? 0) + 1;
    return c;
  }, [orders.data]);
  const rows = (orders.data ?? []).filter((o) => !filter || o.status === filter);

  const setStatus = useMutation({
    mutationFn: ({ code, status }: { code: string; status: OrderStatus }) => api.admin.setStatus(code, status),
    onSuccess: (o) => {
      setMessage({
        tone: 'ok',
        text:
          o.status === 'Cancelled'
            ? `Đã hủy ${o.code}, hàng đã trả về kho.`
            : `${o.code} chuyển sang "${STATUS_LABEL[o.status]}".`,
      });
      qc.invalidateQueries();
    },
    onError: (e) => setMessage({ tone: 'alert', text: e instanceof ApiError ? e.message : 'Không đổi được trạng thái.' }),
  });

  return (
    <>
      <PageTitle title="Đơn hàng">
        <p className="text-sm text-ink-soft">Mới nhất ở trên cùng</p>
      </PageTitle>
      {message && <Notice tone={message.tone}>{message.text}</Notice>}
      {orders.isLoading && <Loading />}
      {orders.data && orders.data.length === 0 && (
        <EmptyState title="Chưa có đơn hàng" icon={<ReceiptText size={24} />}>
          Đơn mới sẽ hiện ở đây, mới nhất ở trên cùng.
        </EmptyState>
      )}
      {orders.data && orders.data.length > 0 && (
        <section className="panel overflow-hidden">
          <div className="flex flex-wrap gap-1.5 p-4" role="group" aria-label="Lọc trạng thái">
            <button type="button" className="chip" aria-pressed={!filter} onClick={() => setFilter('')}>
              Tất cả <span className="font-mono text-xs opacity-70">{orders.data.length}</span>
            </button>
            {STATUSES.map((s) => (
              <button key={s} type="button" className="chip" aria-pressed={filter === s} onClick={() => setFilter(s)}>
                {STATUS_LABEL[s]} <span className="font-mono text-xs opacity-70">{counts[s] ?? 0}</span>
              </button>
            ))}
          </div>
          <div className="overflow-x-auto px-2 pb-2">
            <table className="table-base" data-testid="admin-orders">
              <thead>
                <tr>
                  <th scope="col">Mã đơn</th>
                  <th scope="col">Khách hàng</th>
                  <th scope="col">Ngày đặt</th>
                  <th scope="col" className="text-right!">Tổng cộng</th>
                  <th scope="col">Trạng thái</th>
                  <th scope="col">
                    <span className="sr-only">Chi tiết</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {rows.map((o) => (
                  <Fragment key={o.code}>
                    <tr data-testid="order-row">
                      <td className="font-mono font-semibold">{o.code}</td>
                      <td>
                        <div className="grid">
                          <span className="font-medium">{o.customer_name}</span>
                          <span className="font-mono text-xs text-ink-faint">{o.phone}</span>
                        </div>
                      </td>
                      <td className="font-mono text-xs text-ink-soft">{formatDate(o.created_at)}</td>
                      <td className="text-right">
                        <Money value={o.total} className="font-semibold" />
                      </td>
                      <td>
                        <div className="flex items-center gap-2">
                          <StatusPill status={o.status} />
                          <select
                            aria-label={`Đổi trạng thái ${o.code}`}
                            value={o.status}
                            disabled={o.status === 'Cancelled' || setStatus.isPending}
                            onChange={(e) => setStatus.mutate({ code: o.code, status: e.target.value as OrderStatus })}
                            className="select min-h-8 text-xs"
                          >
                            {STATUSES.map((s) => (
                              <option key={s} value={s}>
                                {STATUS_LABEL[s]}
                              </option>
                            ))}
                          </select>
                        </div>
                      </td>
                      <td className="text-right">
                        <button
                          type="button"
                          className="icon-btn"
                          aria-expanded={open === o.code}
                          aria-label={`Chi tiết ${o.code}`}
                          onClick={() => setOpen(open === o.code ? null : o.code)}
                        >
                          <ChevronDown size={18} className={clsx('transition', open === o.code && 'rotate-180')} />
                        </button>
                      </td>
                    </tr>
                    {open === o.code && (
                      <tr className="bg-page! shadow-none!">
                        <td colSpan={6} className="pt-0!">
                          <div className="grid gap-6 rounded-2xl bg-white p-5 md:grid-cols-2">
                            <div className="grid content-start gap-2 text-sm">
                              <p className="flex items-center gap-2">
                                <Mail size={14} className="text-ink-faint" aria-hidden="true" /> {o.email}
                              </p>
                              <p className="flex items-start gap-2">
                                <MapPin size={14} className="mt-0.5 text-ink-faint" aria-hidden="true" /> {o.address}
                              </p>
                            </div>
                            <ul className="grid gap-1.5 text-sm">
                              {o.lines.map((l) => (
                                <li key={l.product_id} className="flex justify-between gap-3">
                                  <span>
                                    {l.product_name} <span className="font-mono text-ink-faint">× {l.quantity}</span>
                                  </span>
                                  <Money value={l.unit_price * l.quantity} />
                                </li>
                              ))}
                              <li className="flex justify-between gap-3 text-ink-soft">
                                <span>Phí giao hàng</span>
                                {o.shipping === 0 ? <span>Miễn phí</span> : <Money value={o.shipping} />}
                              </li>
                            </ul>
                          </div>
                        </td>
                      </tr>
                    )}
                  </Fragment>
                ))}
              </tbody>
            </table>
            {rows.length === 0 && <p className="p-8 text-center text-ink-soft">Không có đơn ở trạng thái này.</p>}
          </div>
        </section>
      )}
    </>
  );
}
