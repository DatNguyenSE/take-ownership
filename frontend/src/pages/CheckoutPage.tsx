import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Banknote, Lock } from 'lucide-react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, Navigate, useNavigate } from 'react-router';

import { api, ApiError } from '../api';
import { Loading, Money, Notice, PageTitle, ProductImage } from '../components/ui';
import { useQuote } from '../hooks';
import { checkoutSchema, type CheckoutForm } from '../lib/validation';
import { useCart } from '../state/CartContext';
import type { Customer } from '../types';
import { Summary } from './CartPage';

const FIELDS: { name: keyof CheckoutForm; label: string; type?: string; autoComplete: string; placeholder?: string; span?: boolean }[] = [
  { name: 'name', label: 'Họ tên', autoComplete: 'name', placeholder: 'Nguyễn Văn A', span: true },
  { name: 'phone', label: 'Số điện thoại', type: 'tel', autoComplete: 'tel', placeholder: '0901234567' },
  { name: 'email', label: 'Email', type: 'email', autoComplete: 'email', placeholder: 'ten@domain.com' },
];

export function CheckoutPage() {
  const cart = useCart();
  const quote = useQuote(cart.items);
  const navigate = useNavigate();
  const qc = useQueryClient();
  const [serverError, setServerError] = useState<string | null>(null);

  const form = useForm<CheckoutForm, unknown, Customer>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: { name: '', phone: '', email: '', address: '' },
    shouldFocusError: true,
  });
  const { errors, isSubmitting } = form.formState;

  const place = useMutation({
    mutationFn: (customer: Customer) => api.placeOrder(customer, cart.items),
    onSuccess: (order) => {
      qc.invalidateQueries();
      navigate(`/don-hang/${order.code}`, { replace: true, state: { justPlaced: true } });
      cart.clear();
    },
    onError: (err) => {
      if (err instanceof ApiError) {
        for (const [field, message] of Object.entries(err.fields)) {
          if (field in form.getValues()) form.setError(field as keyof CheckoutForm, { message });
        }
        setServerError(err.message);
        if (err.status === 409) qc.invalidateQueries({ queryKey: ['quote'] });
      } else {
        setServerError('Không gửi được đơn. Kiểm tra kết nối và thử lại.');
      }
    },
  });

  if (cart.items.length === 0 && !place.isPending && !place.isSuccess) return <Navigate to="/gio-hang" replace />;
  if (quote.isLoading || !quote.data) return <Loading label="Đang tính tiền" />;

  const blocked = quote.data.lines.some((l) => l.error);

  return (
    <>
      <PageTitle title="Thanh toán" />
      <div className="grid items-start gap-6 lg:grid-cols-[1fr_380px]">
        <form
          className="panel grid gap-7 p-8"
          noValidate
          onSubmit={form.handleSubmit((c) => {
            setServerError(null);
            return place.mutateAsync(c).catch(() => undefined);
          })}
          data-testid="checkout-form"
        >
          <div className="flex items-start gap-4 rounded-2xl bg-sea-soft p-4">
            <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-white text-sea-ink">
              <Banknote size={20} aria-hidden="true" />
            </span>
            <div>
              <p className="font-semibold">Thanh toán khi nhận hàng</p>
              <p className="text-sm text-ink-soft">Không cần trả trước. Bạn kiểm tra máy rồi mới thanh toán.</p>
            </div>
          </div>

          <fieldset className="grid gap-5 sm:grid-cols-2">
            <legend className="mb-4 text-lg font-semibold">Thông tin giao hàng</legend>
            {FIELDS.map((f) => (
              <div key={f.name} className={f.span ? 'sm:col-span-2' : undefined}>
                <label htmlFor={f.name} className="field-label">
                  {f.label}
                </label>
                <input
                  id={f.name}
                  type={f.type ?? 'text'}
                  autoComplete={f.autoComplete}
                  placeholder={f.placeholder}
                  className="input"
                  aria-invalid={Boolean(errors[f.name])}
                  aria-describedby={errors[f.name] ? `${f.name}-error` : undefined}
                  {...form.register(f.name)}
                />
                {errors[f.name] && (
                  <p className="field-error" id={`${f.name}-error`}>
                    {errors[f.name]?.message}
                  </p>
                )}
              </div>
            ))}
            <div className="sm:col-span-2">
              <label htmlFor="address" className="field-label">
                Địa chỉ giao hàng
              </label>
              <textarea
                id="address"
                rows={3}
                autoComplete="street-address"
                placeholder="Số nhà, đường, phường, quận, thành phố"
                className="input resize-y"
                aria-invalid={Boolean(errors.address)}
                aria-describedby={errors.address ? 'address-error' : undefined}
                {...form.register('address')}
              />
              {errors.address && (
                <p className="field-error" id="address-error">
                  {errors.address.message}
                </p>
              )}
            </div>
          </fieldset>

          {serverError && <Notice tone="alert">{serverError}</Notice>}
          {blocked && (
            <Notice tone="alert">
              Có sản phẩm vượt quá tồn kho. <Link to="/gio-hang">Sửa giỏ hàng</Link>
            </Notice>
          )}

          <div className="grid gap-3">
            <button
              type="submit"
              className="btn btn-primary btn-lg w-full"
              disabled={isSubmitting || place.isPending || blocked}
              data-testid="place-order"
            >
              {place.isPending ? 'Đang đặt hàng' : 'Xác nhận đặt hàng'}
            </button>
            <p className="flex items-center justify-center gap-1.5 text-xs text-ink-faint">
              <Lock size={12} aria-hidden="true" /> Thông tin chỉ dùng để giao hàng
            </p>
          </div>
        </form>

        <Summary quote={quote.data}>
          <ul className="grid gap-3 pt-4 shadow-[inset_0_1px_0_var(--color-line)]">
            {quote.data.lines.map((l) => (
              <li key={l.product_id} className="grid grid-cols-[48px_1fr_auto] items-center gap-3 text-sm">
                <ProductImage image={l.image} alt="" className="aspect-square rounded-lg" />
                <span>
                  {l.name} <span className="font-mono text-ink-faint">× {l.quantity}</span>
                </span>
                <Money value={l.line_total} className="text-ink-soft" />
              </li>
            ))}
          </ul>
        </Summary>
      </div>
    </>
  );
}
