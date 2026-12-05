import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { clsx } from 'clsx';
import { ArrowLeft, Eye, ImageOff } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { Link, useNavigate, useParams } from 'react-router';

import { api, ApiError, imageUrl } from '../../api';
import { Battery, GradeBadge, Loading, Money, Notice, ProductImage } from '../../components/ui';
import { useMeta } from '../../hooks';
import { CATEGORIES_WITH_BATTERY, categoryName, GRADE_LABEL } from '../../lib/labels';
import { productSchema, type ProductFormValues } from '../../lib/validation';
import type { Grade, Product, ProductInput } from '../../types';

const EMPTY: ProductFormValues = {
  name: '',
  category: 'laptop',
  grade: 'A',
  battery: Number.NaN,
  price: 0,
  stock: 1,
  description: '',
  image: null,
};

const GRADES: Grade[] = ['A', 'B', 'C', 'Parts'];

function toForm(p: Product): ProductFormValues {
  return { ...p, battery: p.battery ?? Number.NaN };
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="panel grid gap-5 p-7">
      <h2 className="text-lg font-semibold">{title}</h2>
      {children}
    </section>
  );
}

export function AdminProductForm() {
  const { id } = useParams();
  const isNew = !id;
  const navigate = useNavigate();
  const qc = useQueryClient();
  const meta = useMeta();
  const images = useQuery({ queryKey: ['admin', 'images'], queryFn: api.admin.images, staleTime: Infinity });
  const existing = useQuery({ queryKey: ['product', id], queryFn: () => api.product(id!), enabled: !isNew });
  const [serverError, setServerError] = useState<string | null>(null);

  const form = useForm<ProductFormValues, unknown, ProductInput>({
    resolver: zodResolver(productSchema) as never,
    defaultValues: EMPTY,
  });
  const { errors, isSubmitting } = form.formState;

  useEffect(() => {
    if (existing.data) form.reset(toForm(existing.data));
  }, [existing.data, form]);

  const live = useWatch({ control: form.control }) as ProductFormValues;
  const needsBattery = CATEGORIES_WITH_BATTERY.includes(live.category);
  const previewBattery = needsBattery && typeof live.battery === 'number' && !Number.isNaN(live.battery) ? live.battery : null;

  const save = useMutation({
    mutationFn: (data: ProductInput) => (isNew ? api.admin.create(data) : api.admin.update(id!, data)),
    onSuccess: () => {
      qc.invalidateQueries();
      navigate('/admin/san-pham');
    },
    onError: (e) => {
      if (e instanceof ApiError) {
        for (const [field, message] of Object.entries(e.fields)) {
          if (field in EMPTY) form.setError(field as keyof ProductFormValues, { message });
        }
        setServerError(e.message);
      } else setServerError('Không lưu được sản phẩm.');
    },
  });

  if (!isNew && existing.isLoading) return <Loading />;
  if (!isNew && !existing.data) return <Notice tone="alert">Không tìm thấy sản phẩm.</Notice>;

  return (
    <>
      <Link to="/admin/san-pham" className="inline-flex w-fit items-center gap-1.5 text-sm font-medium text-ink-soft no-underline hover:text-ink">
        <ArrowLeft size={16} aria-hidden="true" /> Danh sách sản phẩm
      </Link>
      <h1 className="text-3xl font-semibold">{isNew ? 'Thêm sản phẩm' : `Sửa ${existing.data?.name}`}</h1>

      <form
        className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_340px]"
        noValidate
        onSubmit={form.handleSubmit((data) => {
          setServerError(null);
          return save.mutateAsync(data).catch(() => undefined);
        })}
        data-testid="product-form"
      >
        <div className="grid gap-6">
          <Section title="Thông tin cơ bản">
            <div>
              <label htmlFor="name" className="field-label">Tên sản phẩm</label>
              <input id="name" className="input" aria-invalid={Boolean(errors.name)} {...form.register('name')} />
              {errors.name && <p className="field-error">{errors.name.message}</p>}
            </div>
            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label htmlFor="category" className="field-label">Danh mục</label>
                <select id="category" className="select min-h-12 w-full text-base" {...form.register('category')}>
                  {meta.data?.categories.map((c) => (
                    <option key={c.slug} value={c.slug}>{c.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="battery" className="field-label">Pin (%)</label>
                <input
                  id="battery"
                  type="number"
                  min={0}
                  max={100}
                  step={1}
                  disabled={!needsBattery}
                  placeholder={needsBattery ? '0 đến 100' : 'Phụ kiện không có pin'}
                  className="input font-mono"
                  aria-invalid={Boolean(errors.battery)}
                  {...form.register('battery', { valueAsNumber: true })}
                />
                {errors.battery && <p className="field-error">{errors.battery.message}</p>}
              </div>
            </div>
            <div>
              <label htmlFor="description" className="field-label">Mô tả</label>
              <textarea id="description" rows={3} className="input resize-y" {...form.register('description')} />
            </div>
          </Section>

          <Section title="Tình trạng">
            <fieldset className="grid gap-3 sm:grid-cols-2">
              <legend className="sr-only">Hạng tình trạng</legend>
              {GRADES.map((g) => (
                <label
                  key={g}
                  className={clsx(
                    'flex cursor-pointer items-center gap-3 rounded-2xl p-4 transition',
                    live.grade === g ? 'bg-white shadow-[inset_0_0_0_2px_var(--color-midnight)]' : 'bg-sunk hover:bg-[#d9e3e6]',
                  )}
                >
                  <input type="radio" value={g} className="accent-midnight" {...form.register('grade')} />
                  <GradeBadge grade={g} />
                  <span className="font-medium">{GRADE_LABEL[g]}</span>
                </label>
              ))}
            </fieldset>
          </Section>

          <Section title="Giá và tồn kho">
            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label htmlFor="price" className="field-label">Giá (₫)</label>
                <input id="price" type="number" min={0} step={1000} className="input font-mono" aria-invalid={Boolean(errors.price)} {...form.register('price', { valueAsNumber: true })} />
                {errors.price && <p className="field-error">{errors.price.message}</p>}
              </div>
              <div>
                <label htmlFor="stock" className="field-label">Tồn kho</label>
                <input id="stock" type="number" min={0} step={1} className="input font-mono" aria-invalid={Boolean(errors.stock)} {...form.register('stock', { valueAsNumber: true })} />
                {errors.stock && <p className="field-error">{errors.stock.message}</p>}
              </div>
            </div>
          </Section>

          <Section title="Ảnh">
            <fieldset>
              <legend className="mb-3 text-sm text-ink-soft">Chọn một ảnh có sẵn trong seed/images, hoặc để trống.</legend>
              <div className="grid grid-cols-[repeat(auto-fill,minmax(110px,1fr))] gap-3">
                <label
                  className={clsx(
                    'relative grid aspect-square cursor-pointer place-items-center rounded-2xl transition has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-cerulean',
                    !live.image ? 'bg-sea-soft shadow-[inset_0_0_0_3px_var(--color-sea)]' : 'bg-sunk hover:bg-[#d9e3e6]',
                  )}
                >
                  <input type="radio" className="sr-only" checked={!live.image} onChange={() => form.setValue('image', null, { shouldDirty: true })} />
                  <span className="grid justify-items-center gap-1 text-xs font-semibold text-ink-soft">
                    <ImageOff size={20} aria-hidden="true" /> Không có ảnh
                  </span>
                </label>
                {images.data?.map((src) => (
                  <label
                    key={src}
                    className={clsx(
                      'relative cursor-pointer overflow-hidden rounded-2xl transition has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-cerulean',
                      live.image === src ? 'shadow-[inset_0_0_0_3px_var(--color-sea)] ring-3 ring-sea' : 'opacity-85 hover:opacity-100',
                    )}
                  >
                    <input
                      type="radio"
                      className="sr-only"
                      checked={live.image === src}
                      onChange={() => form.setValue('image', src, { shouldDirty: true })}
                    />
                    <img src={imageUrl(src)!} alt={src.replace('images/', '')} loading="lazy" className="aspect-square w-full object-cover" />
                  </label>
                ))}
              </div>
            </fieldset>
          </Section>

          {serverError && <Notice tone="alert">{serverError}</Notice>}
        </div>

        <aside className="sticky top-8 grid gap-4">
          <div className="panel grid gap-4 p-5">
            <p className="flex items-center gap-2 text-sm font-semibold text-ink-soft">
              <Eye size={16} aria-hidden="true" /> Khách sẽ thấy
            </p>
            <div className="overflow-hidden rounded-2xl bg-page">
              <div className="relative">
                <ProductImage image={live.image ?? null} alt="" className="aspect-[4/3]" />
                <GradeBadge grade={live.grade} full className="absolute top-3 left-3 shadow-sm" />
                {live.stock === 0 && (
                  <span className="absolute top-3 right-3 rounded-full bg-raspberry px-2.5 py-1 text-xs font-semibold text-white">Hết hàng</span>
                )}
              </div>
              <div className="grid gap-1 p-4">
                <p className="eyebrow">{categoryName(live.category)}</p>
                <p className="text-lg font-semibold">{live.name || 'Tên sản phẩm'}</p>
                <Money value={Number.isFinite(live.price) ? live.price : 0} className="mt-2 text-xl font-semibold" />
                {previewBattery !== null ? <Battery value={previewBattery} /> : <span className="text-sm text-ink-faint">{needsBattery ? 'Chưa nhập pin' : 'Phụ kiện'}</span>}
              </div>
            </div>
          </div>
          <button type="submit" className="btn btn-primary btn-lg w-full" disabled={isSubmitting || save.isPending} data-testid="save-product">
            {isNew ? 'Thêm sản phẩm' : 'Lưu thay đổi'}
          </button>
          <Link to="/admin/san-pham" className="btn btn-soft w-full">Hủy</Link>
        </aside>
      </form>
    </>
  );
}
