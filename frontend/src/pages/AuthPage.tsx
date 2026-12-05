import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { Link, useNavigate, useSearchParams } from 'react-router';
import { api, ApiError } from '../api';
import { credentialsSchema, type CredentialsForm } from '../lib/validation';

/** Sign-in and sign-up share one form: email and password. */
export function AuthPage({ mode }: { mode: 'login' | 'register' }) {
  const isRegister = mode === 'register';
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const next = params.get('next')?.startsWith('/') ? params.get('next')! : '/';
  const queryClient = useQueryClient();
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<CredentialsForm>({ resolver: zodResolver(credentialsSchema), defaultValues: { email: '', password: '' } });

  const mutation = useMutation({
    mutationFn: (v: CredentialsForm) => (isRegister ? api.register(v.email, v.password) : api.login(v.email, v.password)),
    onSuccess: async () => {
      await queryClient.invalidateQueries();
      navigate(next);
    },
    onError: (error) => {
      if (error instanceof ApiError) {
        for (const [field, message] of Object.entries(error.fields)) {
          if (field === 'email' || field === 'password') setError(field, { message });
        }
      }
    },
  });
  const formMessage =
    mutation.error && !(mutation.error instanceof ApiError && Object.keys(mutation.error.fields).length > 0)
      ? mutation.error.message
      : null;

  return (
    <section className="panel mx-auto w-full max-w-md p-8">
      <h1 className="text-2xl font-bold">{isRegister ? 'Đăng ký' : 'Đăng nhập'}</h1>
      {isRegister && <p className="mt-1 text-sm text-ink-soft">Tài khoản mới được tặng 100 ShareCoin.</p>}
      <form className="mt-6 grid gap-4" noValidate onSubmit={handleSubmit((v) => mutation.mutate(v))}>
        <div>
          <label htmlFor="auth-email" className="field-label">
            Email
          </label>
          <input
            id="auth-email"
            className="input"
            type="email"
            autoComplete="email"
            aria-invalid={errors.email ? true : undefined}
            data-testid="auth-email-input"
            {...register('email')}
          />
          {errors.email && <p className="field-error">{errors.email.message}</p>}
        </div>
        <div>
          <label htmlFor="auth-password" className="field-label">
            Mật khẩu
          </label>
          <input
            id="auth-password"
            className="input"
            type="password"
            autoComplete={isRegister ? 'new-password' : 'current-password'}
            aria-invalid={errors.password ? true : undefined}
            data-testid="auth-password-input"
            {...register('password')}
          />
          {errors.password && <p className="field-error">{errors.password.message}</p>}
        </div>
        {formMessage && (
          <p className="rounded-xl bg-raspberry-soft px-4 py-3 text-sm font-medium text-raspberry-ink" role="alert">
            {formMessage}
          </p>
        )}
        <button type="submit" className="btn btn-primary btn-lg" disabled={mutation.isPending} data-testid="auth-submit-button">
          {isRegister ? 'Tạo tài khoản' : 'Đăng nhập'}
        </button>
      </form>
      <p className="mt-4 text-sm text-ink-soft">
        {isRegister ? 'Đã có tài khoản? ' : 'Chưa có tài khoản? '}
        <Link to={`${isRegister ? '/dang-nhap' : '/dang-ky'}?next=${encodeURIComponent(next)}`} className="font-semibold underline">
          {isRegister ? 'Đăng nhập' : 'Đăng ký'}
        </Link>
      </p>
    </section>
  );
}
