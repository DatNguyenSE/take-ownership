import { useQuery } from '@tanstack/react-query';
import { ChevronRight, PackageSearch } from 'lucide-react';
import { useState } from 'react';
import { Link, useSearchParams } from 'react-router';

import { api } from '../api';
import { EmptyState, Loading, Money, StatusPill } from '../components/ui';
import { formatDate } from '../lib/labels';

const PHONE_RE = /^0\d{9}$/;

export function LookupPage() {
  const [params, setParams] = useSearchParams();
  const phone = params.get('phone') ?? '';
  const [text, setText] = useState(phone);
  const [error, setError] = useState<string | null>(null);

  const orders = useQuery({
    queryKey: ['lookup', phone],
    queryFn: () => api.lookup(phone),
    enabled: PHONE_RE.test(phone),
  });

  return (
    <div className="mx-auto grid w-full max-w-3xl gap-6">
      <section className="panel grid gap-6 p-8">
        <div className="flex items-start gap-4">
          <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-cerulean-soft text-cerulean-ink">
            <PackageSearch size={22} aria-hidden="true" />
          </span>
          <div>
            <h1 className="text-3xl font-semibold">Tra cứu đơn hàng</h1>
            <p className="mt-1 text-ink-soft">Nhập số điện thoại bạn dùng khi đặt hàng để xem đơn và trạng thái giao.</p>
          </div>
        </div>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            const v = text.replace(/\s/g, '');
            if (!PHONE_RE.test(v)) {
              setError('Số điện thoại gồm đúng 10 chữ số, bắt đầu bằng 0');
              return;
            }
            setError(null);
            setParams({ phone: v });
          }}
          noValidate
        >
          <label htmlFor="lookup-phone" className="field-label">
            Số điện thoại
          </label>
          <div className="flex gap-3">
            <input
              id="lookup-phone"
              type="tel"
              placeholder="0901234567"
              value={text}
              onChange={(e) => setText(e.target.value)}
              className="input font-mono"
              aria-invalid={Boolean(error)}
              aria-describedby={error ? 'lookup-error' : undefined}
            />
            <button type="submit" className="btn btn-dark btn-lg">
              Tra cứu
            </button>
          </div>
          {error && (
            <p className="field-error" id="lookup-error">
              {error}
            </p>
          )}
        </form>
      </section>

      {orders.isLoading && <Loading />}
      {orders.data && orders.data.length === 0 && (
        <EmptyState title="Chưa có đơn nào với số này">Kiểm tra lại số điện thoại đã dùng khi đặt hàng.</EmptyState>
      )}
      {orders.data && orders.data.length > 0 && (
        <section className="grid gap-3" aria-label="Đơn hàng">
          <p className="text-sm text-ink-soft">{orders.data.length} đơn hàng</p>
          {orders.data.map((o) => (
            <Link
              key={o.code}
              to={`/don-hang/${o.code}`}
              className="panel group flex items-center gap-5 p-5 text-ink no-underline transition hover:shadow-lift"
            >
              <div className="grid flex-1 gap-1">
                <div className="flex flex-wrap items-center gap-3">
                  <span className="font-mono font-semibold">{o.code}</span>
                  <StatusPill status={o.status} />
                </div>
                <p className="text-sm text-ink-soft">{o.lines.map((l) => `${l.product_name} × ${l.quantity}`).join(', ')}</p>
                <p className="font-mono text-xs text-ink-faint">{formatDate(o.created_at)}</p>
              </div>
              <Money value={o.total} className="text-lg font-semibold" />
              <ChevronRight size={20} className="text-ink-faint transition group-hover:translate-x-0.5" aria-hidden="true" />
            </Link>
          ))}
        </section>
      )}
    </div>
  );
}
