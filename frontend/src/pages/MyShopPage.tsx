import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router';
import { api } from '../api';
import { CategoryBadge, Coins } from '../components/PhotoBits';
import { UploadForm } from '../components/UploadForm';
import { formatDate, soldLabel } from '../lib/labels';

export function MyShopPage() {
  const { data, isPending, isError } = useQuery({ queryKey: ['me', 'photos'], queryFn: api.myPhotos });

  return (
    <>
      <section className="panel p-8">
        <h1 className="text-2xl font-bold">Gian hàng của tôi</h1>
        <p className="mt-1 text-sm text-ink-soft">Ảnh bạn đăng hiện trong cửa hàng ngay. Mỗi lượt mua cộng 1 ShareCoin vào số dư của bạn.</p>
        <div className="mt-6">
          <UploadForm send={api.upload} />
        </div>
      </section>

      <section className="panel p-8">
        <div className="flex flex-wrap items-baseline justify-between gap-4">
          <h2 className="text-xl font-semibold">Ảnh đã đăng</h2>
          {data && (
            <p className="text-sm" data-testid="myshop-total-earned">
              Tổng đã nhận: <Coins n={data.total_earned} />
            </p>
          )}
        </div>
        {isPending ? (
          <p className="mt-4 text-ink-soft">Đang tải...</p>
        ) : isError ? (
          <p className="mt-4">Không tải được ảnh của bạn.</p>
        ) : data.photos.length === 0 ? (
          <p className="mt-4 text-ink-soft">Bạn chưa đăng ảnh nào.</p>
        ) : (
          <ul className="mt-4 grid gap-4">
            {data.photos.map((p) => (
              <li key={p.id} className="flex flex-wrap gap-4 rounded-2xl bg-sunk p-4">
                <img src={p.image_url} alt="" className="h-20 w-28 rounded-xl object-cover" />
                <div className="flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <Link to={`/anh/${p.id}`} className="font-semibold">
                      {p.title}
                    </Link>
                    <CategoryBadge id={p.category} label={p.category_label} />
                    {p.hidden && <span className="text-xs font-semibold text-raspberry-ink">Đã ẩn</span>}
                  </div>
                  <p className="mt-1 text-sm text-ink-soft">
                    {soldLabel(p.coins_earned)} · <Coins n={p.coins_earned} />
                  </p>
                  {p.buyers.length > 0 && (
                    <ul className="mt-2 grid gap-1 text-sm">
                      {p.buyers.map((b, i) => (
                        <li key={i} className="flex justify-between gap-4">
                          <span className="font-mono">{b.email}</span>
                          <span className="text-ink-soft">{formatDate(b.created_at)}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}
