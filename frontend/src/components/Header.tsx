import { useMutation, useQueryClient } from '@tanstack/react-query';
import clsx from 'clsx';
import { Link, NavLink, useNavigate } from 'react-router';
import { api } from '../api';
import { useCart, useMe } from '../lib/session';
import { Coins } from './PhotoBits';

const navClass = ({ isActive }: { isActive: boolean }) =>
  clsx('rounded-full px-4 py-2 text-sm font-semibold', isActive ? 'bg-midnight text-white' : 'text-ink hover:bg-sunk');

export function Header() {
  const { data: me } = useMe();
  const { ids } = useCart();
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const logout = useMutation({
    mutationFn: api.logout,
    onSuccess: () => {
      queryClient.clear();
      navigate('/');
    },
  });

  return (
    <header className="panel flex flex-wrap items-center justify-between gap-4 px-6 py-4">
      <Link to="/" className="flex flex-col">
        <span className="text-xl font-bold">ShareShot</span>
        <span className="font-serif text-ink-soft italic">Ảnh đẹp, đổi bằng ShareCoin</span>
      </Link>
      <nav className="flex flex-wrap items-center gap-2">
        <NavLink to="/" end className={navClass}>
          Cửa hàng
        </NavLink>
        {me && (
          <>
            <NavLink to="/gian-hang" className={navClass}>
              Gian hàng của tôi
            </NavLink>
            <NavLink to="/anh-cua-toi" className={navClass}>
              Ảnh của tôi
            </NavLink>
            {me.is_admin && (
              <NavLink to="/admin" className={navClass}>
                Quản trị
              </NavLink>
            )}
          </>
        )}
        <NavLink to="/gio-hang" className={navClass} data-testid="header-cart-link">
          Giỏ hàng{' '}
          <span className="ml-1 rounded-full bg-marigold px-2 py-0.5 font-mono text-xs text-midnight" data-testid="header-cart-count">
            {ids.length}
          </span>
        </NavLink>
      </nav>
      <div className="flex flex-wrap items-center gap-3 text-sm">
        {me ? (
          <>
            <span className="rounded-full bg-sea-soft px-3 py-1 text-sea-ink" data-testid="header-balance">
              <Coins n={me.balance} />
            </span>
            <span className="font-mono text-ink-soft">{me.email}</span>
            <button type="button" className="btn btn-soft btn-sm" onClick={() => logout.mutate()} data-testid="header-logout-button">
              Đăng xuất
            </button>
          </>
        ) : (
          <>
            <Link to="/dang-nhap" className="btn btn-soft btn-sm" data-testid="header-login-link">
              Đăng nhập
            </Link>
            <Link to="/dang-ky" className="btn btn-primary btn-sm" data-testid="header-register-link">
              Đăng ký
            </Link>
          </>
        )}
      </div>
    </header>
  );
}

export function Footer() {
  return (
    <footer className="pt-10 text-sm text-ink-soft">
      ShareShot là cửa hàng mô phỏng. ShareCoin không phải tiền thật. Ảnh mẫu từ Wikimedia Commons, ghi công trong
      backend/sample_images/CREDITS.md.
    </footer>
  );
}
