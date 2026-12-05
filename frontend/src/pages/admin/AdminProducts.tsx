import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { clsx } from 'clsx';
import { Pencil, Plus, Search, Trash2 } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Link } from 'react-router';

import { api, ApiError } from '../../api';
import { ConfirmDialog } from '../../components/ConfirmDialog';
import { Battery, GradeBadge, Loading, Money, Notice, PageTitle, ProductImage } from '../../components/ui';
import { useMeta } from '../../hooks';
import { categoryName } from '../../lib/labels';
import { fold } from '../../lib/search';
import type { Product } from '../../types';

export function AdminProducts() {
  const qc = useQueryClient();
  const meta = useMeta();
  const products = useQuery({ queryKey: ['admin', 'products'], queryFn: api.admin.products });
  const [toDelete, setToDelete] = useState<Product | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [q, setQ] = useState('');
  const [category, setCategory] = useState('');

  const rows = useMemo(
    () =>
      (products.data ?? []).filter(
        (p) => (!category || p.category === category) && (!q.trim() || fold(p.name).includes(fold(q))),
      ),
    [products.data, q, category],
  );

  const remove = useMutation({
    mutationFn: (id: string) => api.admin.remove(id),
    onSuccess: () => {
      setMessage(`Đã xóa ${toDelete?.name}.`);
      setToDelete(null);
      qc.invalidateQueries();
    },
    onError: (e) => setMessage(e instanceof ApiError ? e.message : 'Không xóa được sản phẩm.'),
  });

  return (
    <>
      <PageTitle title="Sản phẩm">
        <Link to="/admin/san-pham/moi" className="btn btn-primary" data-testid="new-product">
          <Plus size={18} aria-hidden="true" /> Thêm sản phẩm
        </Link>
      </PageTitle>
      {message && <Notice tone="ok">{message}</Notice>}

      <section className="panel overflow-hidden">
        <div className="flex flex-wrap items-center gap-3 p-4">
          <label className="flex min-w-64 flex-1 items-center gap-2.5 rounded-xl bg-sunk px-4 text-ink-soft focus-within:ring-2 focus-within:ring-cerulean">
            <Search size={16} aria-hidden="true" />
            <input
              type="search"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Tìm sản phẩm"
              aria-label="Tìm sản phẩm"
              className="min-h-10 flex-1 bg-transparent text-sm text-ink focus:outline-none"
            />
          </label>
          <div className="flex flex-wrap gap-1.5" role="group" aria-label="Lọc danh mục">
            <button type="button" className="chip" aria-pressed={!category} onClick={() => setCategory('')}>
              Tất cả
            </button>
            {meta.data?.categories.map((c) => (
              <button key={c.slug} type="button" className="chip" aria-pressed={category === c.slug} onClick={() => setCategory(c.slug)}>
                {c.name}
              </button>
            ))}
          </div>
          <span className="ml-auto text-sm text-ink-soft">{rows.length} sản phẩm</span>
        </div>

        {products.isLoading ? (
          <Loading />
        ) : (
          <div className="overflow-x-auto px-2 pb-2">
            <table className="table-base" data-testid="admin-products">
              <thead>
                <tr>
                  <th scope="col">Sản phẩm</th>
                  <th scope="col">Danh mục</th>
                  <th scope="col">Hạng</th>
                  <th scope="col">Pin</th>
                  <th scope="col" className="text-right!">Giá</th>
                  <th scope="col" className="text-right!">Tồn kho</th>
                  <th scope="col">
                    <span className="sr-only">Thao tác</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {rows.map((p) => (
                  <tr key={p.id}>
                    <td>
                      <div className="flex items-center gap-3">
                        <ProductImage image={p.image} alt="" className="size-12 shrink-0 rounded-xl" />
                        <div className="grid">
                          <span className="font-semibold">{p.name}</span>
                          <span className="font-mono text-xs text-ink-faint">{p.id}</span>
                        </div>
                      </div>
                    </td>
                    <td className="text-ink-soft">{categoryName(p.category)}</td>
                    <td>
                      <GradeBadge grade={p.grade} full />
                    </td>
                    <td>{p.battery === null ? <span className="text-ink-faint">Không có</span> : <Battery value={p.battery} />}</td>
                    <td className="text-right">
                      <Money value={p.price} className="font-medium" />
                    </td>
                    <td className="text-right">
                      <span
                        className={clsx(
                          'inline-block min-w-10 rounded-full px-2.5 py-1 text-center font-mono text-xs font-semibold',
                          p.stock === 0
                            ? 'bg-raspberry-soft text-raspberry-ink'
                            : p.stock <= 3
                              ? 'bg-marigold-soft text-marigold-ink'
                              : 'bg-sunk text-ink',
                        )}
                      >
                        {p.stock}
                      </span>
                    </td>
                    <td className="text-right whitespace-nowrap">
                      <Link to={`/admin/san-pham/${p.id}`} className="icon-btn" aria-label={`Sửa ${p.name}`}>
                        <Pencil size={16} />
                      </Link>
                      <button
                        type="button"
                        className="icon-btn hover:bg-raspberry-soft hover:text-raspberry-ink"
                        onClick={() => setToDelete(p)}
                        aria-label={`Xóa ${p.name}`}
                      >
                        <Trash2 size={16} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {rows.length === 0 && <p className="p-8 text-center text-ink-soft">Không có sản phẩm phù hợp.</p>}
          </div>
        )}
      </section>

      <ConfirmDialog
        open={toDelete !== null}
        title="Xóa sản phẩm?"
        confirmLabel="Xóa sản phẩm"
        busy={remove.isPending}
        onCancel={() => setToDelete(null)}
        onConfirm={() => toDelete && remove.mutate(toDelete.id)}
      >
        <p>
          <strong className="text-ink">{toDelete?.name}</strong> sẽ biến mất khỏi cửa hàng. Các đơn đã đặt vẫn giữ tên và giá của sản phẩm này.
        </p>
      </ConfirmDialog>
    </>
  );
}
