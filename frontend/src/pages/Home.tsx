import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { api } from '../api';
import { PhotoCard } from '../components/PhotoBits';
import { CATEGORIES } from '../lib/labels';

export function Home() {
  const [q, setQ] = useState('');
  const [category, setCategory] = useState('');
  const { data, isPending, isError } = useQuery({
    queryKey: ['photos', q.trim(), category],
    queryFn: () => api.photos(q, category),
    placeholderData: keepPreviousData,
  });

  return (
    <>
      <section className="panel p-8">
        <h1 className="text-3xl font-bold">Cửa hàng ảnh</h1>
        <p className="mt-2 text-ink-soft">Mỗi ảnh giá 1 ShareCoin. Tài khoản mới có sẵn 100 ShareCoin.</p>
        <div className="mt-6 flex flex-wrap items-center gap-3">
          <input
            className="input max-w-sm"
            type="search"
            placeholder="Tìm theo tên ảnh"
            aria-label="Tìm theo tên ảnh"
            data-testid="home-search-input"
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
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
      </section>

      {isPending ? (
        <p className="text-ink-soft">Đang tải ảnh...</p>
      ) : isError ? (
        <p className="panel p-6">Không tải được ảnh. Vui lòng thử lại.</p>
      ) : data.length === 0 ? (
        <p className="panel p-6">Không có ảnh nào khớp với tìm kiếm.</p>
      ) : (
        <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {data.map((p) => (
            <li key={p.id} className="flex">
              <PhotoCard photo={p} />
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
