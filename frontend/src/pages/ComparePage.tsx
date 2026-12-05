import { useQueries } from '@tanstack/react-query';
import { ArrowRight, Scale, X } from 'lucide-react';
import type { ReactNode } from 'react';
import { Link, useLocation } from 'react-router';

import { api } from '../api';
import { Battery, EmptyState, GradeBadge, Money, PageTitle, ProductImage } from '../components/ui';
import { categoryName, GRADE_MEANING } from '../lib/labels';
import { useCompare } from '../state/CompareContext';
import type { Product } from '../types';

const ROWS: { label: string; render: (p: Product) => ReactNode }[] = [
  { label: 'Giá', render: (p) => <Money value={p.price} className="text-lg font-semibold" /> },
  { label: 'Danh mục', render: (p) => categoryName(p.category) },
  {
    label: 'Tình trạng',
    render: (p) => (
      <div className="grid gap-2">
        <GradeBadge grade={p.grade} full className="justify-self-start" />
        <p className="text-sm text-ink-soft">{GRADE_MEANING[p.grade]}</p>
      </div>
    ),
  },
  { label: 'Pin', render: (p) => (p.battery === null ? <span className="text-ink-faint">Không có</span> : <Battery value={p.battery} bar />) },
  {
    label: 'Tồn kho',
    render: (p) =>
      p.stock > 0 ? (
        `Còn ${p.stock} chiếc`
      ) : (
        <span className="rounded-full bg-raspberry px-2.5 py-1 text-xs font-semibold text-white">Hết hàng</span>
      ),
  },
  { label: 'Mô tả', render: (p) => <span className="text-ink-soft">{p.description}</span> },
];

export function ComparePage() {
  const compare = useCompare();
  const results = useQueries({
    queries: compare.ids.map((id) => ({ queryKey: ['product', id], queryFn: () => api.product(id) })),
  });
  const products = results.map((r) => r.data).filter((p): p is Product => Boolean(p));

  if (compare.ids.length === 0) {
    return (
      <EmptyState
        title="Chưa chọn thiết bị để so sánh"
        icon={<Scale size={24} />}
        action={<Link to="/" className="btn btn-primary">Chọn thiết bị</Link>}
      >
        Đánh dấu "So sánh" trên tối đa 3 thiết bị ở trang cửa hàng.
      </EmptyState>
    );
  }

  return (
    <>
      <PageTitle title="So sánh thiết bị">
        <button type="button" className="btn btn-soft btn-sm" onClick={compare.clear}>
          Bỏ chọn tất cả
        </button>
      </PageTitle>
      <section className="panel overflow-x-auto p-3">
        <table className="w-full table-fixed border-collapse text-sm">
          <thead>
            <tr>
              <th scope="col" className="w-36">
                <span className="sr-only">Thuộc tính</span>
              </th>
              {products.map((p) => (
                <th scope="col" key={p.id} className="p-3 text-left align-top font-normal">
                  <div className="relative grid gap-3">
                    <ProductImage image={p.image} alt={p.name} className="aspect-[4/3] rounded-2xl" />
                    <button
                      type="button"
                      className="icon-btn absolute top-2 right-2 bg-white/90 shadow-sm"
                      onClick={() => compare.toggle(p.id)}
                      aria-label={`Bỏ ${p.name} khỏi so sánh`}
                    >
                      <X size={16} />
                    </button>
                    <Link to={`/san-pham/${p.id}`} className="inline-flex items-center gap-1 text-base font-semibold text-ink no-underline hover:underline">
                      {p.name} <ArrowRight size={14} aria-hidden="true" />
                    </Link>
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {ROWS.map((row) => (
              <tr key={row.label} className="shadow-[inset_0_1px_0_var(--color-line)]">
                <th scope="row" className="p-3 text-left align-top text-xs font-semibold text-ink-soft">
                  {row.label}
                </th>
                {products.map((p) => (
                  <td key={p.id} className="p-3 align-top">
                    {row.render(p)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </>
  );
}

export function CompareBar() {
  const compare = useCompare();
  const { pathname } = useLocation();
  if (compare.ids.length === 0 || pathname === '/so-sanh') return null;
  return (
    <div
      className="fixed bottom-6 left-1/2 z-40 flex -translate-x-1/2 animate-rise items-center gap-3 rounded-full bg-midnight py-2 pr-2 pl-5 text-sm text-mist shadow-lift"
      role="region"
      aria-label="So sánh"
    >
      <Scale size={16} className="text-sea" aria-hidden="true" />
      <span>
        Đã chọn <b className="font-mono text-white">{compare.ids.length}</b>/3 thiết bị
      </span>
      <button type="button" className="btn btn-sm bg-white/10 text-mist hover:bg-white/20" onClick={compare.clear}>
        Bỏ chọn
      </button>
      <Link to="/so-sanh" className="btn btn-primary btn-sm">
        So sánh
      </Link>
    </div>
  );
}
