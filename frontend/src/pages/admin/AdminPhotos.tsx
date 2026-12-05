import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router';
import { api } from '../../api';
import { CategoryBadge, Coins } from '../../components/PhotoBits';
import { UploadForm } from '../../components/UploadForm';

export function AdminPhotos() {
  const { data, isPending, isError } = useQuery({ queryKey: ['admin', 'photos'], queryFn: api.admin.photos });

  return (
    <>
      <section className="panel p-6">
        <h1 className="text-2xl font-bold">Ảnh</h1>
        {isPending ? (
          <p className="mt-4 text-ink-soft">Đang tải...</p>
        ) : isError ? (
          <p className="mt-4">Không tải được danh sách ảnh.</p>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="table-base">
              <thead>
                <tr>
                  <th>Ảnh</th>
                  <th>Tên</th>
                  <th>Thể loại</th>
                  <th>Người bán</th>
                  <th>Lượt mua</th>
                  <th>ShareCoin</th>
                  <th>Trạng thái</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {data.map((p) => (
                  <tr key={p.id}>
                    <td>
                      <img src={p.image_url} alt="" className="h-12 w-16 rounded-lg object-cover" />
                    </td>
                    <td className="font-semibold">{p.title}</td>
                    <td>
                      <CategoryBadge id={p.category} label={p.category_label} />
                    </td>
                    <td className="font-mono text-xs">{p.seller}</td>
                    <td className="font-mono">{p.coins_earned}</td>
                    <td>
                      <Coins n={p.coins_earned} />
                    </td>
                    <td>{p.hidden ? 'Đã ẩn' : 'Đang bán'}</td>
                    <td>
                      <Link to={`/admin/anh/${p.id}`} className="btn btn-soft btn-sm" data-testid={`admin-photo-edit-${p.id}`}>
                        Sửa
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
      <section className="panel p-6">
        <h2 className="text-xl font-semibold">Thêm ảnh</h2>
        <p className="mt-1 text-sm text-ink-soft">Ảnh do admin thêm có người bán là tài khoản admin.</p>
        <div className="mt-4">
          <UploadForm send={api.admin.upload} />
        </div>
      </section>
    </>
  );
}
