import { useQuery } from '@tanstack/react-query';
import { Link, useParams } from 'react-router';
import { api, downloadUrl } from '../api';
import { Coins } from '../components/PhotoBits';

export function OrderPage() {
  const { code = '' } = useParams();
  const { data: o, isPending, isError } = useQuery({ queryKey: ['order', code], queryFn: () => api.order(code) });

  if (isPending) return <p className="text-ink-soft">Đang tải...</p>;
  if (isError) return <p className="panel p-6">Không tìm thấy đơn hàng này.</p>;

  return (
    <section className="panel mx-auto w-full max-w-xl p-8 text-center">
      <p className="eyebrow">Thanh toán thành công</p>
      <p className="mt-2 font-mono text-4xl font-semibold" data-testid="order-code">
        {o.code}
      </p>
      <p className="mt-2 text-sm text-ink-soft">
        Đã trả <Coins n={o.total} />. Số dư còn <Coins n={o.balance} />.
      </p>
      <ul className="mt-6 grid gap-3 text-left">
        {o.photos.map((p) => (
          <li key={p.id} className="flex items-center gap-4 rounded-2xl bg-sunk p-3">
            <img src={p.image_url} alt="" className="size-14 rounded-xl object-cover" />
            <span className="flex-1 font-semibold">{p.title}</span>
            <a href={downloadUrl(p.id)} className="btn btn-dark btn-sm">
              Tải về
            </a>
          </li>
        ))}
      </ul>
      <div className="mt-6 flex justify-center gap-3">
        <Link to="/anh-cua-toi" className="btn btn-primary" data-testid="order-my-photos-link">
          Ảnh của tôi
        </Link>
        <Link to="/" className="btn btn-soft">
          Về cửa hàng
        </Link>
      </div>
    </section>
  );
}
