import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useNavigate, useParams } from 'react-router';
import { api, ApiError } from '../api';
import { sessionSchema, type SessionForm } from '../lib/validation';
import { TRACKS, type SessionInput } from '../types';

const EMPTY: SessionForm = {
  title: '',
  track: 'Keynote',
  start_time: '',
  end_time: '',
  room: '',
  host: '',
  capacity: '',
  description: '',
};

const TEXT_FIELDS: { name: keyof SessionForm; label: string; placeholder?: string }[] = [
  { name: 'title', label: 'Tên phiên' },
  { name: 'start_time', label: 'Giờ bắt đầu', placeholder: 'HH:MM' },
  { name: 'end_time', label: 'Giờ kết thúc', placeholder: 'HH:MM' },
  { name: 'room', label: 'Phòng' },
  { name: 'host', label: 'Người dẫn' },
  { name: 'capacity', label: 'Sức chứa' },
];

export function AdminSessionForm() {
  const { id } = useParams();
  const editing = id !== undefined;
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const existing = useQuery({ queryKey: ['session', id], queryFn: () => api.session(id!), enabled: editing });
  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors },
  } = useForm<SessionForm>({ resolver: zodResolver(sessionSchema), defaultValues: EMPTY });

  useEffect(() => {
    if (existing.data) {
      const { title, track, start_time, end_time, room, host, capacity, description } = existing.data;
      reset({ title, track, start_time, end_time, room, host, capacity: String(capacity), description });
    }
  }, [existing.data, reset]);

  const mutation = useMutation({
    mutationFn: (values: SessionForm) => {
      const body: SessionInput = { ...values, capacity: Number(values.capacity) };
      return editing ? api.admin.update(Number(id), body) : api.admin.create(body);
    },
    onSuccess: () => {
      void queryClient.invalidateQueries();
      navigate('/admin');
    },
    onError: (error) => {
      if (error instanceof ApiError) {
        if (error.status === 409) setError('capacity', { message: error.message });
        for (const [field, message] of Object.entries(error.fields)) {
          if (field in EMPTY) setError(field as keyof SessionForm, { message });
        }
      }
    },
  });

  if (editing && existing.isPending) return <p className="text-ink-soft">Đang tải...</p>;
  if (editing && existing.isError) return <p className="panel p-6">Không tìm thấy phiên này.</p>;

  return (
    <section className="panel mx-auto w-full max-w-2xl p-8">
      <Link to="/admin" className="text-sm font-semibold text-cerulean-ink">
        ← Quản lý phiên
      </Link>
      <h1 className="mt-3 text-2xl font-bold">{editing ? 'Sửa phiên' : 'Thêm phiên'}</h1>
      {editing && existing.data && (
        <p className="mt-1 text-sm text-ink-soft">
          Đã có <span className="font-mono">{existing.data.taken}</span> người đăng ký. Sức chứa không được nhỏ hơn số
          này.
        </p>
      )}
      <form className="mt-6 grid gap-4 sm:grid-cols-2" noValidate onSubmit={handleSubmit((v) => mutation.mutate(v))}>
        {TEXT_FIELDS.map((f) => (
          <div key={f.name} className={f.name === 'title' ? 'sm:col-span-2' : undefined}>
            <label htmlFor={`s-${f.name}`} className="field-label">
              {f.label}
            </label>
            <input
              id={`s-${f.name}`}
              className="input"
              placeholder={f.placeholder}
              inputMode={f.name === 'capacity' ? 'numeric' : undefined}
              aria-invalid={errors[f.name] ? true : undefined}
              {...register(f.name)}
            />
            {errors[f.name] && <p className="field-error">{errors[f.name]?.message}</p>}
          </div>
        ))}
        <div>
          <label htmlFor="s-track" className="field-label">
            Nhóm
          </label>
          <select id="s-track" className="select min-h-12 w-full" {...register('track')}>
            {TRACKS.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="s-description" className="field-label">
            Mô tả
          </label>
          <textarea id="s-description" className="input min-h-24" {...register('description')} />
        </div>
        <div className="flex gap-3 sm:col-span-2">
          <button type="submit" className="btn btn-primary" disabled={mutation.isPending}>
            {editing ? 'Lưu thay đổi' : 'Thêm phiên'}
          </button>
          <Link to="/admin" className="btn btn-soft">
            Hủy
          </Link>
        </div>
      </form>
    </section>
  );
}
