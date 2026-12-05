import type { CartItem } from '../types';

export type CartAction =
  | { type: 'add'; productId: string; quantity: number; stock: number }
  | { type: 'set'; productId: string; quantity: number; stock: number }
  | { type: 'remove'; productId: string }
  | { type: 'clear' };

export function cartReducer(state: CartItem[], action: CartAction): CartItem[] {
  switch (action.type) {
    case 'add': {
      if (action.stock <= 0 || action.quantity <= 0) return state;
      const existing = state.find((l) => l.product_id === action.productId);
      if (!existing) {
        return [...state, { product_id: action.productId, quantity: Math.min(action.quantity, action.stock) }];
      }
      return state.map((l) =>
        l.product_id === action.productId
          ? { ...l, quantity: Math.min(l.quantity + action.quantity, action.stock) }
          : l,
      );
    }
    case 'set': {
      const quantity = Math.min(Math.max(1, Math.floor(action.quantity)), Math.max(1, action.stock));
      return state.map((l) => (l.product_id === action.productId ? { ...l, quantity } : l));
    }
    case 'remove':
      return state.filter((l) => l.product_id !== action.productId);
    case 'clear':
      return [];
  }
}

/** Every unit counts: 2 chargers and 1 phone = 3. */
export function countUnits(state: CartItem[]): number {
  return state.reduce((n, l) => n + l.quantity, 0);
}

export const CART_KEY = 'take-ownership.cart.v1';

export function loadCart(storage: Pick<Storage, 'getItem'> | undefined): CartItem[] {
  try {
    const raw = storage?.getItem(CART_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(
        (l): l is CartItem =>
          typeof l?.product_id === 'string' && Number.isInteger(l?.quantity) && l.quantity > 0,
      )
      .map((l) => ({ product_id: l.product_id, quantity: l.quantity }));
  } catch {
    return [];
  }
}
