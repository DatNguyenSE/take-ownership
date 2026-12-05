/** Pure cart helpers. A cart is a list of photo ids, each at most once (one photo, one ShareCoin). */

export function addToCart(ids: number[], id: number): number[] {
  return ids.includes(id) ? ids : [...ids, id];
}

export function removeFromCart(ids: number[], id: number): number[] {
  return ids.filter((x) => x !== id);
}

export function parseCart(raw: string | null): number[] {
  try {
    const value: unknown = JSON.parse(raw ?? '[]');
    if (!Array.isArray(value)) return [];
    return [...new Set(value.filter((x): x is number => Number.isInteger(x) && x > 0))];
  } catch {
    return [];
  }
}

export const cartKey = (email: string) => `shareshot-cart:${email}`;
