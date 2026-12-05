import { keepPreviousData, useQuery } from '@tanstack/react-query';

import { api, type ProductFilters } from './api';
import type { CartItem } from './types';

export const keys = {
  meta: ['meta'] as const,
  products: (f: ProductFilters) => ['products', f] as const,
  product: (id: string) => ['product', id] as const,
  quote: (items: CartItem[]) => ['quote', items] as const,
};

export function useMeta() {
  return useQuery({ queryKey: keys.meta, queryFn: api.meta, staleTime: Infinity });
}

export function useProducts(filters: ProductFilters) {
  return useQuery({
    queryKey: keys.products(filters),
    queryFn: () => api.products(filters),
    placeholderData: keepPreviousData,
  });
}

export function useProduct(id: string) {
  return useQuery({ queryKey: keys.product(id), queryFn: () => api.product(id) });
}

export function useQuote(items: CartItem[]) {
  return useQuery({
    queryKey: keys.quote(items),
    queryFn: () => api.quote(items),
    enabled: items.length > 0,
    placeholderData: keepPreviousData,
  });
}
