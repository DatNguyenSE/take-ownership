import { createContext, useContext, useEffect, useMemo, useReducer, type ReactNode } from 'react';

import { CART_KEY, cartReducer, countUnits, loadCart } from '../lib/cart';
import type { CartItem } from '../types';

interface CartValue {
  items: CartItem[];
  units: number;
  quantityOf: (productId: string) => number;
  add: (productId: string, quantity: number, stock: number) => void;
  setQuantity: (productId: string, quantity: number, stock: number) => void;
  remove: (productId: string) => void;
  clear: () => void;
}

const CartContext = createContext<CartValue | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, dispatch] = useReducer(cartReducer, undefined, () =>
    loadCart(typeof window === 'undefined' ? undefined : window.localStorage),
  );

  useEffect(() => {
    window.localStorage.setItem(CART_KEY, JSON.stringify(items));
  }, [items]);

  const value = useMemo<CartValue>(
    () => ({
      items,
      units: countUnits(items),
      quantityOf: (id) => items.find((l) => l.product_id === id)?.quantity ?? 0,
      add: (productId, quantity, stock) => dispatch({ type: 'add', productId, quantity, stock }),
      setQuantity: (productId, quantity, stock) => dispatch({ type: 'set', productId, quantity, stock }),
      remove: (productId) => dispatch({ type: 'remove', productId }),
      clear: () => dispatch({ type: 'clear' }),
    }),
    [items],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartValue {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used inside CartProvider');
  return ctx;
}
