import { keepPreviousData, useQuery } from '@tanstack/react-query';
import clsx from 'clsx';
import { useState } from 'react';
import { Link } from 'react-router';
import { api } from '../api';
import { ArrowIcon, PhotoCard } from '../components/PhotoBits';
import { Reveal } from '../components/Reveal';
import { CATEGORIES } from '../lib/labels';
import { useMe } from '../lib/session';

function Hero() {
  const { data: me } = useMe();
  const { data: all } = useQuery({ queryKey: ['photos', '', ''], queryFn: () => api.photos() });
  const featured = [...(all ?? [])].sort((a, b) => b.coins_earned - a.coins_earned)[0];

  return (
    <section className="grid gap-5 lg:grid-cols-12">
      <Reveal className="panel flex flex-col justify-between gap-10 p-8 md:p-12 lg:col-span-7">
        <span className="eyebrow-tag">
          <span className="size-1.5 rounded-full bg-sea" />
          Thư viện ảnh
        </span>
        <div>
          <h1 className="max-w-2xl text-5xl leading-[1.02] font-semibold md:text-6xl">
            Ảnh đẹp cho mọi góc nhìn, đổi bằng <span className="font-serif font-normal text-sea-ink italic">ShareCoin</span>.
          </h1>
          <p className="mt-6 max-w-xl text-lg text-ink-soft">
            Mỗi ảnh 1 ShareCoin. Tài khoản mới có sẵn 100 ShareCoin, và mỗi lượt mua ảnh của bạn cộng thêm 1 ShareCoin.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          {me ? (
            <Link to="/gian-hang" className="btn btn-dark btn-lg">
              Đăng bán ảnh của bạn
              <ArrowIcon />
            </Link>
          ) : (
            <Link to="/dang-ky" className="btn btn-primary btn-lg">
              Nhận 100 ShareCoin
              <ArrowIcon />
            </Link>
          )}
          <a href="#thu-vien" className="btn btn-soft min-h-14 px-7 text-base">
            Xem ảnh
          </a>
        </div>
        <dl className="grid grid-cols-3 gap-4 border-0">
          {[
            [String(all?.length ?? '–'), 'ảnh đang bán'],
            [String(CATEGORIES.length), 'thể loại'],
            ['1', 'ShareCoin mỗi ảnh'],
          ].map(([value, label]) => (
            <div key={label} className="rounded-2xl bg-sunk px-4 py-3">
              <dt className="sr-only">{label}</dt>
              <dd className="font-mono text-2xl font-semibold tabular-nums">{value}</dd>
              <dd className="text-xs text-ink-soft">{label}</dd>
            </div>
          ))}
        </dl>
      </Reveal>

      <Reveal delay={120} className="shell lg:col-span-5">
        <div className="core relative h-full min-h-80">
          {featured && (
            <>
              <img src={featured.image_url} alt="" className="absolute inset-0 size-full object-cover" />
              <div className="absolute right-4 bottom-4 left-4 flex items-center justify-between gap-3 rounded-[1.25rem] bg-white px-4 py-3 shadow-soft">
                <div className="min-w-0">
                  <p className="text-[10px] font-semibold tracking-[0.2em] text-ink-soft uppercase">Nổi bật</p>
                  <p className="truncate font-semibold">{featured.title}</p>
                </div>
                <span className="text-sm font-semibold text-ink-soft">{featured.category_label}</span>
              </div>
            </>
          )}
        </div>
      </Reveal>
    </section>
  );
}

export function Home() {
  const [q, setQ] = useState('');
  const [category, setCategory] = useState('');
  const { data, isPending, isError } = useQuery({
    queryKey: ['photos', q.trim(), category],
    queryFn: () => api.photos(q, category),
    placeholderData: keepPreviousData,
  });
  const bento = (data?.length ?? 0) >= 3;

  return (
    <>
      <Hero />

      <section id="thu-vien" className="scroll-mt-28 pt-10">
        <Reveal className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <span className="eyebrow-tag">Cửa hàng</span>
            <h2 className="mt-3 text-3xl font-semibold md:text-4xl">Khám phá ảnh</h2>
            <p className="mt-2 text-ink-soft">{data ? `${data.length} ảnh khớp với lựa chọn của bạn.` : 'Đang tải...'}</p>
          </div>
          <div className="flex w-full flex-col gap-3 md:w-auto md:items-end">
            <label className="relative block w-full md:w-80">
              <span className="sr-only">Tìm theo tên ảnh</span>
              <span className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-ink-faint" aria-hidden="true">
                ⌕
              </span>
              <input
                className="input rounded-full bg-white pl-10 shadow-soft"
                type="search"
                placeholder="Tìm theo tên ảnh"
                data-testid="home-search-input"
                value={q}
                onChange={(e) => setQ(e.target.value)}
              />
            </label>
            <div className="flex flex-wrap gap-2" role="group" aria-label="Lọc theo thể loại">
              <button type="button" className="chip" aria-pressed={category === ''} onClick={() => setCategory('')}>
                Tất cả
              </button>
              {CATEGORIES.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  className="chip"
                  aria-pressed={category === c.id}
                  data-testid={`home-category-${c.id}`}
                  onClick={() => setCategory(c.id)}
                >
                  {c.label}
                </button>
              ))}
            </div>
          </div>
        </Reveal>

        <div className="mt-8">
          {isPending ? (
            <p className="text-ink-soft">Đang tải ảnh...</p>
          ) : isError ? (
            <p className="panel p-6">Không tải được ảnh. Vui lòng thử lại.</p>
          ) : data.length === 0 ? (
            <p className="panel p-8 text-center text-ink-soft">Không có ảnh nào khớp với tìm kiếm.</p>
          ) : (
            <ul className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {data.map((p, i) => (
                <li key={p.id} className={clsx('flex', bento && i === 0 && 'sm:col-span-2 lg:row-span-2')}>
                  <Reveal delay={Math.min(i, 5) * 70} className="flex w-full">
                    <PhotoCard photo={p} featured={bento && i === 0} />
                  </Reveal>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>
    </>
  );
}
