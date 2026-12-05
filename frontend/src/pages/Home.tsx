import { clsx } from 'clsx';
import { ArrowRight, Headphones, Laptop, Search, ShieldCheck, Smartphone, Tablet, Truck, X } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router';

import { ProductCard } from '../components/ProductCard';
import { Battery, EmptyState, GRADE_STYLE, GradeBadge, Money, Notice, ProductImage, Skeleton } from '../components/ui';
import { useMeta, useProducts } from '../hooks';
import { GRADE_LABEL, GRADE_MEANING, GRADE_SHORT } from '../lib/labels';
import { formatVnd, FREE_SHIPPING_FROM } from '../lib/money';
import type { Grade, Product } from '../types';

const SORTS = [
  { value: '', label: 'Mới nhập' },
  { value: 'price_asc', label: 'Giá thấp đến cao' },
  { value: 'price_desc', label: 'Giá cao đến thấp' },
  { value: 'battery_desc', label: 'Pin khỏe nhất' },
  { value: 'battery_asc', label: 'Pin yếu nhất' },
];

const CATEGORY_ICON: Record<string, typeof Laptop> = {
  laptop: Laptop,
  'dien-thoai': Smartphone,
  'may-tinh-bang': Tablet,
  'phu-kien': Headphones,
};

const GRADES: Grade[] = ['A', 'B', 'C', 'Parts'];

const GRADE_CHIP_ACTIVE: Record<Grade, string> = {
  A: 'aria-pressed:bg-sea aria-pressed:text-midnight',
  B: 'aria-pressed:bg-marigold aria-pressed:text-midnight',
  C: 'aria-pressed:bg-coral aria-pressed:text-midnight',
  Parts: 'aria-pressed:bg-raspberry aria-pressed:text-white',
};

/** The best-graded, highest-priced device in stock, shown as a sample condition report. */
function pickSpotlight(all: Product[]): Product | undefined {
  const rank: Record<Grade, number> = { A: 0, B: 1, C: 2, Parts: 3 };
  return [...all]
    .filter((p) => p.stock > 0 && p.battery !== null && p.image)
    .sort((a, b) => rank[a.grade] - rank[b.grade] || b.price - a.price)[0];
}

function ConditionReport({ product }: { product: Product }) {
  return (
    <div className="relative mx-auto w-full max-w-sm">
      <div className="absolute inset-0 translate-x-5 translate-y-5 rotate-3 rounded-3xl bg-midnight-2" aria-hidden="true" />
      <Link
        to={`/san-pham/${product.id}`}
        className="relative block -rotate-1 rounded-3xl bg-white p-4 text-ink no-underline shadow-lift transition duration-300 hover:rotate-0"
      >
        <div className="flex items-center justify-between px-1 pb-3">
          <span className="text-xs font-semibold text-ink-soft">Phiếu tình trạng</span>
          <span className="font-mono text-xs text-ink-faint">#{product.id.toUpperCase()}</span>
        </div>
        <ProductImage image={product.image} alt={product.name} className="aspect-[4/3] rounded-2xl" />
        <div className="grid gap-3 px-1 pt-4">
          <div className="flex items-start justify-between gap-3">
            <h3 className="text-lg leading-snug font-semibold">{product.name}</h3>
            <GradeBadge grade={product.grade} />
          </div>
          <p className="text-sm text-ink-soft">{GRADE_MEANING[product.grade]}</p>
          <Battery value={product.battery} bar />
          <div className="flex items-center justify-between pt-1">
            <Money value={product.price} className="text-xl font-semibold" />
            <span className="inline-flex items-center gap-1 text-sm font-semibold text-cerulean-ink">
              Xem máy <ArrowRight size={16} aria-hidden="true" />
            </span>
          </div>
        </div>
      </Link>
    </div>
  );
}

export function Home() {
  const [params, setParams] = useSearchParams();
  const q = params.get('q') ?? '';
  const category = params.get('category') ?? '';
  const grade = params.get('grade') ?? '';
  const sort = params.get('sort') ?? '';

  const [text, setText] = useState(q);
  useEffect(() => {
    setText(q);
  }, [q]);

  // Debounce typing into the URL, so each keystroke doesn't hit the API.
  useEffect(() => {
    const t = window.setTimeout(() => {
      if (text !== q) update('q', text.trim());
    }, 250);
    return () => window.clearTimeout(t);
  }, [text]);

  function update(key: string, value: string) {
    setParams(
      (cur) => {
        const next = new URLSearchParams(cur);
        if (value) next.set(key, value);
        else next.delete(key);
        return next;
      },
      { replace: true, preventScrollReset: true },
    );
  }

  const meta = useMeta();
  const all = useProducts({});
  const products = useProducts({ q, category, grade, sort });
  const hasFilters = Boolean(q || category || grade);

  const counts = useMemo(() => {
    const c: Record<string, number> = {};
    for (const p of all.data ?? []) c[p.category] = (c[p.category] ?? 0) + 1;
    return c;
  }, [all.data]);
  const spotlight = all.data ? pickSpotlight(all.data) : undefined;

  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden rounded-4xl bg-midnight px-12 py-14 text-white">
        <div className="pointer-events-none absolute -top-24 -right-24 size-96 rounded-full bg-sea/10 blur-3xl" aria-hidden="true" />
        <div className="relative grid items-center gap-14 lg:grid-cols-[1.15fr_1fr]">
          <div className="animate-rise">
            <p className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3.5 py-1.5 text-sm font-medium text-mist">
              <ShieldCheck size={16} className="text-sea" aria-hidden="true" />
              Mỗi máy đều được kiểm tra và tân trang
            </p>
            <h1 className="mt-6 max-w-[16ch] text-5xl leading-[1.05] font-semibold">
              Máy tân trang, biết rõ tình trạng trước khi mua.
            </h1>
            <p className="mt-5 max-w-lg text-lg text-mist">
              Laptop, điện thoại và máy tính bảng có hạng tình trạng, phần trăm pin đo thật và số lượng còn trong kho.
            </p>
            <p className="mt-4 font-serif text-2xl text-sea italic">Máy cũ, nói rõ từng vết xước.</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <a href="#catalog" className="btn btn-primary btn-lg">
                Xem thiết bị <ArrowRight size={18} aria-hidden="true" />
              </a>
              <Link to="/tra-cuu" className="btn btn-lg bg-white/10 text-white hover:bg-white/15">
                Tra cứu đơn hàng
              </Link>
            </div>
            <dl className="mt-10 grid max-w-lg grid-cols-3 gap-6">
              <div>
                <dt className="text-sm text-mist">Hạng tình trạng</dt>
                <dd className="mt-1 font-mono text-xl font-semibold text-sea">A, B, C</dd>
              </div>
              <div>
                <dt className="text-sm text-mist">Pin ghi bằng số</dt>
                <dd className="mt-1 font-mono text-xl font-semibold text-marigold">0–100%</dd>
              </div>
              <div>
                <dt className="text-sm text-mist">Giao miễn phí từ</dt>
                <dd className="mt-1 font-mono text-xl font-semibold text-coral">{formatVnd(FREE_SHIPPING_FROM)}</dd>
              </div>
            </dl>
          </div>
          <div className="hidden lg:block">
            {spotlight ? <ConditionReport product={spotlight} /> : <Skeleton className="mx-auto h-[480px] max-w-sm bg-white/10" />}
          </div>
        </div>
      </section>

      {/* Categories */}
      <section aria-label="Danh mục" className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {meta.data?.categories.map((c) => {
          const Icon = CATEGORY_ICON[c.slug] ?? Laptop;
          const active = category === c.slug;
          return (
            <button
              key={c.slug}
              type="button"
              onClick={() => {
                update('category', active ? '' : c.slug);
                document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth' });
              }}
              aria-pressed={active}
              className={clsx(
                'group flex cursor-pointer items-center gap-4 rounded-3xl p-5 text-left shadow-soft transition hover:-translate-y-0.5 hover:shadow-lift',
                active ? 'bg-midnight text-white' : 'bg-white text-ink',
              )}
            >
              <span className={clsx('grid size-12 place-items-center rounded-2xl transition', active ? 'bg-white/10 text-sea' : 'bg-sunk text-ink group-hover:bg-sea-soft')}>
                <Icon size={22} aria-hidden="true" />
              </span>
              <span className="grid">
                <span className="font-semibold">{c.name}</span>
                <span className={clsx('text-sm', active ? 'text-mist' : 'text-ink-soft')}>{counts[c.slug] ?? 0} thiết bị</span>
              </span>
            </button>
          );
        })}
      </section>

      {/* Grade guide */}
      <section className="panel grid gap-6 p-7 lg:grid-cols-[220px_1fr]" aria-labelledby="grade-guide">
        <div>
          <h2 id="grade-guide" className="text-xl font-semibold">Đọc hạng tình trạng</h2>
          <p className="mt-2 text-sm text-ink-soft">Hạng nói về vẻ ngoài. Pin và mô tả nói về phần còn lại.</p>
        </div>
        <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {GRADES.map((g) => (
            <li key={g} className={clsx('rounded-2xl p-4', GRADE_STYLE[g].soft)}>
              <GradeBadge grade={g} full />
              <p className="mt-3 text-sm text-ink">{GRADE_MEANING[g]}</p>
            </li>
          ))}
        </ul>
      </section>

      {/* Catalog */}
      <section id="catalog" className="scroll-mt-24 grid gap-5" aria-label="Danh sách thiết bị">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="text-3xl font-semibold">Tất cả thiết bị</h2>
            <p className="mt-1 text-ink-soft" aria-live="polite">
              {products.data ? `${products.data.length} thiết bị phù hợp` : 'Đang tải'}
            </p>
          </div>
          {hasFilters && (
            <button
              type="button"
              className="btn btn-soft btn-sm"
              onClick={() => setParams(sort ? { sort } : {}, { replace: true, preventScrollReset: true })}
            >
              <X size={14} aria-hidden="true" /> Xóa bộ lọc
            </button>
          )}
        </div>

        <div className="sticky top-22 z-20 grid gap-4 rounded-3xl bg-white/90 p-4 shadow-soft backdrop-blur-md">
          <div className="flex flex-wrap gap-3">
            <label className="flex min-w-72 flex-1 items-center gap-3 rounded-full bg-sunk px-5 text-ink-soft focus-within:ring-2 focus-within:ring-cerulean">
              <Search size={18} aria-hidden="true" />
              <input
                type="search"
                placeholder="Tìm theo tên máy, ví dụ iPhone"
                aria-label="Tìm theo tên"
                value={text}
                onChange={(e) => setText(e.target.value)}
                className="min-h-12 flex-1 bg-transparent text-ink placeholder:text-ink-faint focus:outline-none"
                data-testid="search"
              />
            </label>
            <label className="flex items-center gap-2 text-sm text-ink-soft">
              <span>Sắp xếp</span>
              <select value={sort} onChange={(e) => update('sort', e.target.value)} className="select min-h-12" data-testid="sort">
                {SORTS.map((s) => (
                  <option key={s.value} value={s.value}>
                    {s.label}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
            <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Danh mục">
              <span className="mr-1 text-sm font-medium text-ink-soft">Danh mục</span>
              <button type="button" className="chip" aria-pressed={!category} onClick={() => update('category', '')}>
                Tất cả
              </button>
              {meta.data?.categories.map((c) => (
                <button
                  key={c.slug}
                  type="button"
                  className="chip"
                  aria-pressed={category === c.slug}
                  onClick={() => update('category', category === c.slug ? '' : c.slug)}
                >
                  {c.name}
                </button>
              ))}
            </div>
            <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Tình trạng">
              <span className="mr-1 text-sm font-medium text-ink-soft">Tình trạng</span>
              <button type="button" className="chip" aria-pressed={!grade} onClick={() => update('grade', '')}>
                Tất cả
              </button>
              {GRADES.map((g) => (
                <button
                  key={g}
                  type="button"
                  className={clsx('chip', GRADE_CHIP_ACTIVE[g])}
                  aria-pressed={grade === g}
                  onClick={() => update('grade', grade === g ? '' : g)}
                >
                  <span className={clsx('size-2 rounded-full', GRADE_STYLE[g].dot, grade === g && 'bg-current')} aria-hidden="true" />
                  {g !== 'Parts' && <b className="font-mono">{GRADE_SHORT[g]}</b>}
                  {GRADE_LABEL[g]}
                </button>
              ))}
            </div>
          </div>
        </div>

        {products.isLoading && (
          <div className="grid grid-cols-[repeat(auto-fill,minmax(270px,1fr))] gap-6">
            {Array.from({ length: 8 }, (_, i) => (
              <Skeleton key={i} className="h-96 rounded-3xl bg-white" />
            ))}
          </div>
        )}
        {products.isError && <Notice tone="alert">Không tải được sản phẩm. Kiểm tra backend đang chạy.</Notice>}
        {products.data && products.data.length === 0 && (
          <EmptyState title="Không có thiết bị phù hợp" icon={<Search size={24} />}>
            Thử bỏ bớt bộ lọc hoặc tìm bằng tên khác.
          </EmptyState>
        )}
        {products.data && products.data.length > 0 && (
          <div
            className={clsx(
              'grid grid-cols-[repeat(auto-fill,minmax(270px,1fr))] gap-6 transition-opacity',
              products.isPlaceholderData && 'opacity-60',
            )}
            data-testid="product-grid"
          >
            {products.data.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        )}
      </section>

      {/* Service strip */}
      <section className="grid gap-4 md:grid-cols-3" aria-label="Dịch vụ">
        {[
          { Icon: ShieldCheck, title: 'Kiểm tra từng máy', text: 'Mỗi máy có hạng tình trạng và mô tả vết sử dụng.' },
          { Icon: Truck, title: 'Giao tận nơi', text: `Miễn phí từ ${formatVnd(FREE_SHIPPING_FROM)}, dưới mức này phí 30.000 ₫.` },
          { Icon: Search, title: 'Tra cứu bằng số điện thoại', text: 'Xem lại đơn và trạng thái giao bất cứ lúc nào.' },
        ].map(({ Icon, title, text }) => (
          <div key={title} className="flex gap-4 rounded-3xl bg-white/60 p-6">
            <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-white text-sea-ink shadow-sm">
              <Icon size={20} aria-hidden="true" />
            </span>
            <div>
              <p className="font-semibold">{title}</p>
              <p className="mt-1 text-sm text-ink-soft">{text}</p>
            </div>
          </div>
        ))}
      </section>
    </>
  );
}
