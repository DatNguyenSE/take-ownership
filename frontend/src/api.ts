import type { AdminOrder, AdminUser, Leaderboard, Me, MyPhotos, Order, Photo, PhotoEdit, Purchase } from './types';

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
  const isForm = init?.body instanceof FormData;
  const res = await fetch(path, {
    credentials: 'same-origin',
    ...init,
    headers: isForm ? init?.headers : { 'Content-Type': 'application/json', ...init?.headers },
  });
  const body = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new ApiError(res.status, body.detail ?? 'Something went wrong. Please try again.', body.errors ?? {});
  }
  return body as T;
}

const json = (method: string, data: unknown): RequestInit => ({ method, body: JSON.stringify(data) });

export interface PhotoUpload {
  title: string;
  category: string;
  description: string;
  file: File;
}

function uploadForm(p: PhotoUpload): RequestInit {
  const form = new FormData();
  form.set('title', p.title);
  form.set('category', p.category);
  form.set('description', p.description);
  form.set('file', p.file);
  return { method: 'POST', body: form };
}

export const downloadUrl = (id: number) => `/api/photos/${id}/download`;

export const api = {
  me: () => request<Me | null>('/api/auth/me'),
  register: (email: string, password: string) => request('/api/auth/register', json('POST', { email, password })),
  login: (email: string, password: string) => request('/api/auth/login', json('POST', { email, password })),
  logout: () => request('/api/auth/logout', { method: 'POST' }),
  photos: (q = '', category = '') => {
    const params = new URLSearchParams();
    if (q.trim()) params.set('q', q.trim());
    if (category) params.set('category', category);
    const qs = params.toString();
    return request<Photo[]>(`/api/photos${qs ? `?${qs}` : ''}`);
  },
  leaderboard: () => request<Leaderboard>('/api/leaderboard'),
  photo: (id: string | number) => request<Photo>(`/api/photos/${id}`),
  checkout: (photo_ids: number[]) => request<Order>('/api/checkout', json('POST', { photo_ids })),
  order: (code: string) => request<Order>(`/api/orders/${encodeURIComponent(code)}`),
  purchases: () => request<Purchase[]>('/api/me/purchases'),
  myPhotos: () => request<MyPhotos>('/api/me/photos'),
  upload: (p: PhotoUpload) => request<Photo>('/api/me/photos', uploadForm(p)),
  admin: {
    photos: () => request<Photo[]>('/api/admin/photos'),
    upload: (p: PhotoUpload) => request<Photo>('/api/admin/photos', uploadForm(p)),
    update: (id: number, p: PhotoEdit) => request<Photo>(`/api/admin/photos/${id}`, json('PUT', p)),
    orders: () => request<AdminOrder[]>('/api/admin/orders'),
    users: () => request<AdminUser[]>('/api/admin/users'),
  },
};
