import { z } from 'zod';

import { CATEGORIES_WITH_BATTERY } from './labels';

const required = (label: string) => z.string().trim().min(1, `Vui lòng nhập ${label}`);

export const checkoutSchema = z.object({
  name: required('họ tên'),
  phone: required('số điện thoại')
    .transform((v) => v.replace(/\s/g, ''))
    .pipe(z.string().regex(/^0\d{9}$/, 'Số điện thoại gồm đúng 10 chữ số, bắt đầu bằng 0')),
  email: required('email').pipe(
    z.string().regex(/^[^@\s]+@[^@\s]+\.[^@\s]+$/, 'Email chưa đúng dạng, ví dụ ten@domain.com'),
  ),
  address: required('địa chỉ giao hàng'),
});

export type CheckoutForm = z.input<typeof checkoutSchema>;

export const productSchema = z
  .object({
    name: z.string().trim().min(1, 'Vui lòng nhập tên sản phẩm'),
    category: z.string().min(1, 'Chọn danh mục'),
    grade: z.enum(['A', 'B', 'C', 'Parts']),
    battery: z.union([z.number().int('Pin là số nguyên').min(0, 'Từ 0 đến 100').max(100, 'Từ 0 đến 100'), z.nan(), z.null()]),
    price: z.number({ error: 'Nhập giá bằng số' }).int('Giá là số nguyên').min(0, 'Giá không âm'),
    stock: z.number({ error: 'Nhập tồn kho bằng số' }).int('Tồn kho là số nguyên').min(0, 'Tồn kho không âm'),
    description: z.string().trim().max(2000),
    image: z.string().nullable(),
  })
  .superRefine((v, ctx) => {
    const needsBattery = CATEGORIES_WITH_BATTERY.includes(v.category);
    if (needsBattery && (v.battery === null || Number.isNaN(v.battery))) {
      ctx.addIssue({ code: 'custom', path: ['battery'], message: 'Thiết bị này cần phần trăm pin' });
    }
  })
  .transform((v) => ({
    ...v,
    battery: CATEGORIES_WITH_BATTERY.includes(v.category) && typeof v.battery === 'number' && !Number.isNaN(v.battery) ? v.battery : null,
    image: v.image || null,
  }));

export type ProductFormValues = z.input<typeof productSchema>;
