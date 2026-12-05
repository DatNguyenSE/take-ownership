import type { Registration, Session, SessionInput } from './types';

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
  const body = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new ApiError(res.status, body.detail ?? 'Có lỗi xảy ra, vui lòng thử lại.', body.errors ?? {});
  }
  return body as T;
}

const json = (method: string, data: unknown): RequestInit => ({ method, body: JSON.stringify(data) });

export interface RegistrationRequest {
  session_id: number;
  name: string;
  phone: string;
  email: string;
}

export const api = {
  sessions: (q = '', track = '') => {
    const params = new URLSearchParams();
    if (q.trim()) params.set('q', q.trim());
    if (track) params.set('track', track);
    const qs = params.toString();
    return request<Session[]>(`/api/sessions${qs ? `?${qs}` : ''}`);
  },
  session: (id: string) => request<Session>(`/api/sessions/${encodeURIComponent(id)}`),
  register: (body: RegistrationRequest) => request<Registration>('/api/registrations', json('POST', body)),
  registration: (code: string) => request<Registration>(`/api/registrations/${encodeURIComponent(code)}`),
  admin: {
    sessions: () => request<Session[]>('/api/admin/sessions'),
    create: (s: SessionInput) => request<Session>('/api/admin/sessions', json('POST', s)),
    update: (id: number, s: SessionInput) => request<Session>(`/api/admin/sessions/${id}`, json('PUT', s)),
    registrations: () => request<Registration[]>('/api/admin/registrations'),
  },
};
