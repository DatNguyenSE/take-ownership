import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { useState, type FormEvent } from 'react';
import { api } from '../api';
import { PhotoCard } from '../components/PhotoBits';
import { Reveal } from '../components/Reveal';
import { CATEGORIES } from '../lib/labels';
import type { Photo } from '../types';

const POPULAR = ['Phở', 'Hạ Long', 'Văn phòng', 'Sen', 'Đồng hồ'];

function scrollToGallery() {
  document.getElementById('thu-vien')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function Hero({
  all,
  q,
  setQ,
  category,
  setCategory,
}: {
  all: Photo[];
  q: string;
  setQ: (v: string) => void;
  category: string;
  setCategory: (v: string) => void;
}) {
  const backdrop = all.find((p) => p.title === 'Vịnh Hạ Long') ?? all.find((p) => p.category === 'thien-nhien') ?? all[0];
  const submit = (e: FormEvent) => {
    e.preventDefault();
    scrollToGallery();
  };

  return (
    <section className="full-bleed relative -mt-8 flex min-h-[34rem] items-center overflow-hidden bg-deep">
      {backdrop && <img src={backdrop.image_url} alt="" className="absolute inset-0 size-full object-cover" />}
      <div className="absolute inset-0 bg-deep/60" aria-hidden="true" />
      <div className="relative mx-auto w-full max-w-5xl px-4 py-20 text-center md:px-6">
        <h1 className="text-4xl leading-tight font-semibold text-white md:text-6xl">Ảnh đẹp cho mọi ý tưởng</h1>
        <p className="mx-auto mt-4 max-w-2xl text-lg text-mist">
          Ảnh thiên nhiên, văn phòng, đồ ăn và những thứ vô tri, mỗi ảnh chỉ 1 ShareCoin.
        </p>

        <form onSubmit={submit} className="mx-auto mt-10 flex max-w-3xl items-center gap-2 rounded-full bg-white p-2 shadow-lift" role="search">
          <label className="sr-only" htmlFor="hero-category">
            Thể loại
          </label>
          <select
            id="hero-category"
            className="select hidden min-h-12 rounded-full bg-sunk sm:block"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            <option value="">Tất cả thể loại</option>
            {CATEGORIES.map((c) => (
              <option key={c.id} value={c.id}>
                {c.label}
              </option>
            ))}
          </select>
          <label className="sr-only" htmlFor="hero-search">
            Tìm theo tên ảnh
          </label>
          <input
            id="hero-search"
            type="search"
            className="min-h-12 flex-1 bg-transparent px-4 text-base text-ink placeholder:text-ink-faint focus:outline-none"
            placeholder="Tìm ảnh, ví dụ: phở, vịnh, văn phòng"
            data-testid="home-search-input"
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
          <button type="submit" className="btn btn-primary min-h-12 px-7">
            Tìm
          </button>
        </form>

        <div className="mt-6 flex flex-wrap items-center justify-center gap-2 text-sm">
          <span className="text-mist">Tìm kiếm phổ biến:</span>
          {POPULAR.map((term) => (
            <button
              key={term}
              type="button"
              className="rounded-full bg-white/15 px-4 py-1.5 font-medium text-white transition-colors duration-500 ease-fluid hover:bg-white/30"
              onClick={() => {
                setQ(term);
                scrollToGallery();
              }}
            >
              {term}
            </button>
          ))}
        </div>
      </div>
      {backdrop && <p className="absolute right-4 bottom-3 text-xs text-mist/80">Ảnh nền: {backdrop.title}</p>}
    </section>
  );
}

function CategoryTiles({ all, onPick }: { all: Photo[]; onPick: (id: string) => void }) {
  return (
    <section>
      <h2 className="text-2xl font-semibold md:text-3xl">Khám phá theo thể loại</h2>
      <div className="mt-5 grid grid-cols-2 gap-4 lg:grid-cols-4">
        {CATEGORIES.map((c, i) => {
          const photos = all.filter((p) => p.category === c.id);
          const cover = photos[0];
          return (
            <Reveal key={c.id} delay={i * 70}>
              <button
                type="button"
                onClick={() => onPick(c.id)}
                className="group relative block aspect-[4/3] w-full overflow-hidden rounded-2xl bg-sunk text-left"
              >
                {cover && (
                  <img
                    src={cover.image_url}
                    alt=""
                    className="absolute inset-0 size-full object-cover transition-transform duration-[1200ms] ease-fluid group-hover:scale-[1.05]"
                  />
                )}
                <span className="absolute inset-0 bg-deep/35 transition-colors duration-500 ease-fluid group-hover:bg-deep/50" />
                <span className="absolute bottom-4 left-4 text-white">
                  <span className="block text-xl font-semibold">{c.label}</span>
                  <span className="text-sm text-mist">{photos.length} ảnh</span>
                </span>
              </button>
            </Reveal>
          );
        })}
      </div>
    </section>
  );
}

export function Home() {
  const [q, setQ] = useState('');
  const [category, setCategory] = useState('');
  const { data: all = [] } = useQuery({ queryKey: ['photos', '', ''], queryFn: () => api.photos() });
  const { data, isPending, isError } = useQuery({
    queryKey: ['photos', q.trim(), category],
    queryFn: () => api.photos(q, category),
    placeholderData: keepPreviousData,
  });
  const label = CATEGORIES.find((c) => c.id === category)?.label;
  const heading = q.trim() ? `Kết quả cho "${q.trim()}"` : (label ?? 'Tất cả ảnh');

  return (
    <>
      <Hero all={all} q={q} setQ={setQ} category={category} setCategory={setCategory} />

      <CategoryTiles
        all={all}
        onPick={(id) => {
          setCategory(id);
          scrollToGallery();
        }}
      />

      <section id="thu-vien" className="scroll-mt-24">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-semibold md:text-3xl">{heading}</h2>
            <p className="mt-1 text-sm text-ink-soft">{data ? `${data.length} ảnh` : 'Đang tải...'}</p>
          </div>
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

        <div className="mt-6">
          {isPending ? (
            <p className="text-ink-soft">Đang tải ảnh...</p>
          ) : isError ? (
            <p className="panel p-6">Không tải được ảnh. Vui lòng thử lại.</p>
          ) : data.length === 0 ? (
            <div className="panel p-10 text-center">
              <p className="text-lg font-semibold">Không có ảnh nào khớp với tìm kiếm.</p>
              <button
                type="button"
                className="btn btn-soft mt-4"
                onClick={() => {
                  setQ('');
                  setCategory('');
                }}
              >
                Xem tất cả ảnh
              </button>
            </div>
          ) : (
            <ul className="columns-1 gap-4 sm:columns-2 lg:columns-3 xl:columns-4">
              {data.map((p, i) => (
                <li key={p.id} className="mb-4 break-inside-avoid">
                  <Reveal delay={Math.min(i, 7) * 50}>
                    <PhotoCard photo={p} />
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
