import type {
  CartItem,
  Customer,
  Meta,
  Order,
  OrderStatus,
  Overview,
  Product,
  ProductInput,
  Quote,
} from './types';

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
    public fields: Record<string, string> = {},
  ) {
    super(message);
  }
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(path, {
    ...init,
    headers: { 'Content-Type': 'application/json', ...init?.headers },
  });
  if (res.status === 204) return undefined as T;
  const body = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new ApiError(res.status, body.detail ?? 'Có lỗi xảy ra, vui lòng thử lại.', body.errors ?? {});
  }
  return body as T;
}

const json = (method: string, data: unknown): RequestInit => ({ method, body: JSON.stringify(data) });

export interface ProductFilters {
  q?: string;
  category?: string;
  grade?: string;
  sort?: string;
}

export function imageUrl(image: string | null): string | null {
  return image ? `/${image}` : null;
}

export const api = {
  meta: () => request<Meta>('/api/meta'),
  products: (f: ProductFilters = {}) => {
    const params = new URLSearchParams(
      Object.entries(f).filter(([, v]) => v) as [string, string][],
    );
    const qs = params.toString();
    return request<Product[]>(`/api/products${qs ? `?${qs}` : ''}`);
  },
  product: (id: string) => request<Product>(`/api/products/${encodeURIComponent(id)}`),
  quote: (items: CartItem[]) => request<Quote>('/api/quote', json('POST', { items })),
  placeOrder: (customer: Customer, items: CartItem[]) =>
    request<Order>('/api/orders', json('POST', { customer, items })),
  order: (code: string) => request<Order>(`/api/orders/${encodeURIComponent(code)}`),
  lookup: (phone: string) =>
    request<Order[]>(`/api/orders/lookup?phone=${encodeURIComponent(phone)}`),

  admin: {
    products: () => request<Product[]>('/api/admin/products'),
    create: (p: ProductInput) => request<Product>('/api/admin/products', json('POST', p)),
    update: (id: string, p: ProductInput) =>
      request<Product>(`/api/admin/products/${encodeURIComponent(id)}`, json('PUT', p)),
    remove: (id: string) =>
      request<void>(`/api/admin/products/${encodeURIComponent(id)}`, { method: 'DELETE' }),
    images: () => request<string[]>('/api/admin/images'),
    orders: () => request<Order[]>('/api/admin/orders'),
    setStatus: (code: string, status: OrderStatus) =>
      request<Order>(`/api/admin/orders/${encodeURIComponent(code)}`, json('PATCH', { status })),
    overview: () => request<Overview>('/api/admin/overview'),
  },
};
