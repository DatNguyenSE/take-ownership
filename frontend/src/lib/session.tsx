import { useQuery } from '@tanstack/react-query';
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router';
import { api } from '../api';
import { addToCart, cartKey, parseCart, removeFromCart } from './cart';

export function useMe() {
  return useQuery({ queryKey: ['me'], queryFn: api.me });
}

interface CartValue {
  ids: number[];
  add: (id: number) => void;
  remove: (id: number) => void;
  clear: () => void;
}

const CartContext = createContext<CartValue | null>(null);

/** The cart lives in localStorage per signed-in email, so it survives a refresh. */
export function CartProvider({ children }: { children: ReactNode }) {
  const { data: me } = useMe();
  const key = me ? cartKey(me.email) : null;
  const [ids, setIds] = useState<number[]>([]);

  useEffect(() => {
    setIds(key ? parseCart(localStorage.getItem(key)) : []);
  }, [key]);

  const save = useCallback(
    (next: number[]) => {
      setIds(next);
      if (key) localStorage.setItem(key, JSON.stringify(next));
    },
    [key],
  );

  const value = useMemo<CartValue>(
    () => ({
      ids,
      add: (id) => save(addToCart(ids, id)),
      remove: (id) => save(removeFromCart(ids, id)),
      clear: () => save([]),
    }),
    [ids, save],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartValue {
  const value = useContext(CartContext);
  if (!value) throw new Error('useCart outside CartProvider');
  return value;
}

/** Pages that need a signed-in user send everyone else to the sign-in page. */
export function RequireUser({ admin = false, children }: { admin?: boolean; children: ReactNode }) {
  const { data: me, isPending } = useMe();
  const location = useLocation();
  if (isPending) return <p className="text-ink-soft">Đang tải...</p>;
  if (!me) return <Navigate to={`/dang-nhap?next=${encodeURIComponent(location.pathname)}`} replace />;
  if (admin && !me.is_admin) return <p className="panel p-6">Bạn không có quyền xem trang này.</p>;
  return <>{children}</>;
}
