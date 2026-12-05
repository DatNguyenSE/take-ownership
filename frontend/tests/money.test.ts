import { describe, expect, it } from 'vitest';

import { formatVnd, previewShipping } from '../src/lib/money';

describe('formatVnd', () => {
  it('uses dots for thousands and the dong sign', () => {
    expect(formatVnd(190000)).toBe('190.000 ₫');
    expect(formatVnd(14900000)).toBe('14.900.000 ₫');
    expect(formatVnd(0)).toBe('0 ₫');
  });
});

describe('previewShipping', () => {
  it('is free from 500.000 ₫', () => {
    expect(previewShipping(499_999)).toBe(30_000);
    expect(previewShipping(500_000)).toBe(0);
    expect(previewShipping(0)).toBe(0);
  });
});
