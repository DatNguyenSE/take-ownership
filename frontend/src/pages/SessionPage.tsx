import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { Link, useNavigate, useParams } from 'react-router';
import { api, ApiError } from '../api';
import { SeatsLeft, TimeRange, TrackBadge } from '../components/SessionBits';
import { registrationSchema, type RegistrationForm } from '../lib/validation';

const FIELDS: { name: keyof RegistrationForm; label: string; type: string; inputMode?: 'tel' | 'email' }[] = [
  { name: 'name', label: 'Họ tên', type: 'text' },
  { name: 'phone', label: 'Số điện thoại', type: 'tel', inputMode: 'tel' },
  { name: 'email', label: 'Email', type: 'email', inputMode: 'email' },
];

export function SessionPage() {
  const { id = '' } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { data: s, isPending, isError } = useQuery({ queryKey: ['session', id], queryFn: () => api.session(id) });
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<RegistrationForm>({
    resolver: zodResolver(registrationSchema),
    defaultValues: { name: '', phone: '', email: '' },
  });
  const mutation = useMutation({
    mutationFn: (values: RegistrationForm) => api.register({ session_id: Number(id), ...values }),
    onSuccess: (registration) => {
      void queryClient.invalidateQueries();
      navigate(`/dang-ky/${registration.code}`);
    },
    onError: (error) => {
      if (error instanceof ApiError) {
        for (const [field, message] of Object.entries(error.fields)) {
          if (field === 'name' || field === 'phone' || field === 'email') setError(field, { message });
        }
      }
      void queryClient.invalidateQueries({ queryKey: ['session', id] });
    },
  });

  if (isPending) return <p className="text-ink-soft">Đang tải phiên...</p>;
  if (isError)
    return (
      <p className="panel p-6">
        Không tìm thấy phiên này. <Link to="/" className="font-semibold underline">Về lịch phiên</Link>
      </p>
    );

  const full = s.seats_left <= 0;
  const serverMessage =
    mutation.error && !(mutation.error instanceof ApiError && Object.keys(mutation.error.fields).length > 0)
      ? mutation.error.message
      : null;

  return (
    <div className="grid gap-6 lg:grid-cols-[3fr_2fr]">
      <section className="panel p-8">
        <Link to="/" className="text-sm font-semibold text-cerulean-ink">
          ← Lịch phiên
        </Link>
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <TimeRange start={s.start_time} end={s.end_time} />
          <TrackBadge track={s.track} />
        </div>
        <h1 className="mt-3 text-3xl font-bold">{s.title}</h1>
        <p className="mt-4 text-ink-soft">{s.description}</p>
        <dl className="mt-6 grid grid-cols-2 gap-4 text-sm">
          <div>
            <dt className="eyebrow">Phòng</dt>
            <dd className="font-semibold">{s.room}</dd>
          </div>
          <div>
            <dt className="eyebrow">Người dẫn</dt>
            <dd className="font-semibold">{s.host}</dd>
          </div>
          <div>
            <dt className="eyebrow">Sức chứa</dt>
            <dd className="font-mono font-semibold">{s.capacity}</dd>
          </div>
          <div>
            <dt className="eyebrow">Chỗ còn lại</dt>
            <dd>
              <SeatsLeft seatsLeft={s.seats_left} />
            </dd>
          </div>
        </dl>
      </section>

      <section className="panel p-8">
        <h2 className="text-xl font-semibold">Đăng ký tham dự</h2>
        <form className="mt-4 grid gap-4" noValidate onSubmit={handleSubmit((values) => mutation.mutate(values))}>
          {FIELDS.map((f) => (
            <div key={f.name}>
              <label htmlFor={`reg-${f.name}`} className="field-label">
                {f.label}
              </label>
              <input
                id={`reg-${f.name}`}
                className="input"
                type={f.type}
                inputMode={f.inputMode}
                aria-invalid={errors[f.name] ? true : undefined}
                disabled={full}
                {...register(f.name)}
              />
              {errors[f.name] && <p className="field-error">{errors[f.name]?.message}</p>}
            </div>
          ))}
          {serverMessage && (
            <p className="rounded-xl bg-raspberry-soft px-4 py-3 text-sm font-medium text-raspberry-ink" role="alert">
              {serverMessage}
            </p>
          )}
          <button type="submit" className="btn btn-primary btn-lg" disabled={full || mutation.isPending}>
            {full ? 'Hết chỗ' : mutation.isPending ? 'Đang gửi...' : 'Đăng ký'}
          </button>
        </form>
      </section>
    </div>
  );
}
