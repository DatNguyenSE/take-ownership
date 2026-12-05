const vnd = new Intl.NumberFormat('vi-VN', { maximumFractionDigits: 0 });

/** 190000 -> "190.000 ₫" */
export function formatVnd(amount: number): string {
  return `${vnd.format(Math.round(amount)).replace(/,/g, '.')} ₫`;
}

export const FREE_SHIPPING_FROM = 500_000;
export const SHIPPING_FEE = 30_000;

/** Display-only preview; the server computes the saved total. */
export function previewShipping(subtotal: number): number {
  if (subtotal <= 0) return 0;
  return subtotal >= FREE_SHIPPING_FROM ? 0 : SHIPPING_FEE;
}
