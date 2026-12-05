import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { Link } from 'react-router';
import { api } from '../api';
import { SeatsLeft, TimeRange, TrackBadge } from '../components/SessionBits';
import { TRACKS } from '../types';

export function Home() {
  const [q, setQ] = useState('');
  const [track, setTrack] = useState('');
  const { data, isPending, isError } = useQuery({
    queryKey: ['sessions', q.trim(), track],
    queryFn: () => api.sessions(q, track),
    placeholderData: keepPreviousData,
  });

  return (
    <>
      <section className="panel p-8">
        <h1 className="text-3xl font-bold">Lịch phiên ngày 05/12/2026</h1>
        <p className="mt-2 text-ink-soft">Chọn phiên, xem số chỗ còn lại và đăng ký.</p>
        <div className="mt-6 flex flex-wrap items-center gap-3">
          <input
            className="input max-w-sm"
            type="search"
            placeholder="Tìm theo tên phiên"
            aria-label="Tìm theo tên phiên"
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
          <div className="flex flex-wrap gap-2" role="group" aria-label="Lọc theo nhóm">
            <button type="button" className="chip" aria-pressed={track === ''} onClick={() => setTrack('')}>
              Tất cả
            </button>
            {TRACKS.map((t) => (
              <button key={t} type="button" className="chip" aria-pressed={track === t} onClick={() => setTrack(t)}>
                {t}
              </button>
            ))}
          </div>
        </div>
      </section>

      {isPending ? (
        <p className="text-ink-soft">Đang tải lịch phiên...</p>
      ) : isError ? (
        <p className="panel p-6">Không tải được lịch phiên. Vui lòng thử lại.</p>
      ) : data.length === 0 ? (
        <p className="panel p-6">Không có phiên nào khớp với tìm kiếm.</p>
      ) : (
        <ul className="grid gap-4">
          {data.map((s) => (
            <li key={s.id}>
              <Link
                to={`/phien/${s.id}`}
                className="panel flex flex-wrap items-center justify-between gap-4 p-6 transition hover:shadow-lift"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-3">
                    <TimeRange start={s.start_time} end={s.end_time} />
                    <TrackBadge track={s.track} />
                  </div>
                  <h2 className="mt-2 text-xl font-semibold">{s.title}</h2>
                  <p className="mt-1 text-sm text-ink-soft">
                    {s.room} · {s.host}
                  </p>
                </div>
                <SeatsLeft seatsLeft={s.seats_left} />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
