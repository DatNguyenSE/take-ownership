import { describe, expect, it } from 'vitest';

import { checkoutSchema, productSchema } from '../src/lib/validation';

const ok = { name: 'An', phone: '0901234567', email: 'an@example.com', address: '1 Lê Lợi' };

describe('checkoutSchema', () => {
  it('accepts a valid customer', () => {
    expect(checkoutSchema.safeParse(ok).success).toBe(true);
  });

  it('requires every field', () => {
    for (const key of Object.keys(ok)) {
      const r = checkoutSchema.safeParse({ ...ok, [key]: '   ' });
      expect(r.success, key).toBe(false);
    }
  });

  it('checks phone and email', () => {
    for (const phone of ['090123456', '09012345678', '1901234567', '09o1234567']) {
      expect(checkoutSchema.safeParse({ ...ok, phone }).success, phone).toBe(false);
    }
    expect(checkoutSchema.safeParse({ ...ok, phone: '090 123 4567' }).success).toBe(true);
    for (const email of ['an', 'an@', 'an@example', '@example.com']) {
      expect(checkoutSchema.safeParse({ ...ok, email }).success, email).toBe(false);
    }
  });
});

describe('productSchema', () => {
  const base = { name: 'Pixel 7', category: 'dien-thoai', grade: 'A' as const, battery: 90, price: 1, stock: 1, description: '', image: null };

  it('requires battery for devices', () => {
    expect(productSchema.safeParse({ ...base, battery: Number.NaN }).success).toBe(false);
    expect(productSchema.safeParse({ ...base, battery: 101 }).success).toBe(false);
    expect(productSchema.safeParse(base).success).toBe(true);
  });

  it('drops battery for accessories', () => {
    const r = productSchema.safeParse({ ...base, category: 'phu-kien', battery: Number.NaN });
    expect(r.success).toBe(true);
    expect(r.success && r.data.battery).toBe(null);
  });
});
