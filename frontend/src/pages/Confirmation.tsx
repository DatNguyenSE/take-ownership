import { useQuery } from '@tanstack/react-query';
import { Link, useParams } from 'react-router';
import { api } from '../api';
import { TimeRange } from '../components/SessionBits';
import { STATUS_LABEL } from '../lib/labels';

export function Confirmation() {
  const { code = '' } = useParams();
  const { data: r, isPending, isError } = useQuery({
    queryKey: ['registration', code],
    queryFn: () => api.registration(code),
  });

  if (isPending) return <p className="text-ink-soft">Đang tải...</p>;
  if (isError) return <p className="panel p-6">Không tìm thấy đăng ký này.</p>;

  return (
    <section className="panel mx-auto w-full max-w-xl p-8 text-center">
      <p className="eyebrow">Đăng ký thành công</p>
      <p className="mt-2 font-mono text-4xl font-semibold" data-testid="registration-code">
        {r.code}
      </p>
      <p className="mt-2 text-sm text-ink-soft">Giữ mã này để check-in tại sảnh tầng 26.</p>
      <div className="mt-6 rounded-2xl bg-sunk p-5 text-left">
        <p className="text-lg font-semibold">{r.session_title}</p>
        <p className="mt-1">
          <TimeRange start={r.start_time} end={r.end_time} /> · 05/12/2026
        </p>
        <p className="mt-1 text-sm text-ink-soft">
          {r.name} · {STATUS_LABEL[r.status]}
        </p>
      </div>
      <Link to="/" className="btn btn-dark mt-6">
        Về lịch phiên
      </Link>
    </section>
  );
}
