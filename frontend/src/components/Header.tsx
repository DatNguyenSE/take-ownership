import { useMutation, useQueryClient } from '@tanstack/react-query';
import clsx from 'clsx';
import { Link, NavLink, useNavigate } from 'react-router';
import { api } from '../api';
import { useCart, useMe } from '../lib/session';
import { Coins } from './PhotoBits';

const navClass = ({ isActive }: { isActive: boolean }) =>
  clsx(
    'rounded-full px-4 py-2 text-sm font-semibold transition-[background-color,color] duration-500 ease-fluid',
    isActive ? 'bg-midnight text-white' : 'text-ink hover:bg-sunk',
  );

function Logo() {
  return (
    <Link to="/" className="group flex items-center gap-3 pr-2" aria-label="ShareShot, về cửa hàng">
      <span className="relative grid size-10 place-items-center rounded-2xl bg-midnight transition-transform duration-700 ease-fluid group-hover:-rotate-6">
        <span className="size-3.5 rounded-full bg-sea" />
        <span className="absolute right-2 top-2 size-1.5 rounded-full bg-marigold" />
      </span>
      <span className="flex flex-col leading-tight">
        <span className="text-lg font-bold tracking-tight">ShareShot</span>
        <span className="font-serif text-sm text-ink-soft italic">trao đổi ảnh</span>
      </span>
    </Link>
  );
}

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
    <header className="sticky top-4 z-30">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-[2rem] bg-white/85 p-2 pl-3 shadow-ambient backdrop-blur-xl">
        <Logo />
        <nav className="flex flex-wrap items-center gap-1" aria-label="Chính">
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
        </nav>
        <div className="flex flex-wrap items-center gap-2 text-sm">
          <NavLink
            to="/gio-hang"
            className={({ isActive }) =>
              clsx(
                'group inline-flex items-center gap-2 rounded-full py-1.5 pr-1.5 pl-4 font-semibold transition-colors duration-500 ease-fluid',
                isActive ? 'bg-midnight text-white' : 'bg-sunk text-ink hover:bg-[#dde6e9]',
              )
            }
            data-testid="header-cart-link"
          >
            Giỏ hàng
            <span
              className="grid min-w-7 place-items-center rounded-full bg-marigold px-2 py-0.5 font-mono text-xs text-midnight transition-transform duration-500 ease-fluid group-hover:scale-110"
              data-testid="header-cart-count"
            >
              {ids.length}
            </span>
          </NavLink>
          {me ? (
            <>
              <span className="rounded-full bg-sea-soft px-4 py-2 text-sea-ink" data-testid="header-balance">
                <Coins n={me.balance} />
              </span>
              <span className="hidden max-w-48 truncate px-1 font-mono text-xs text-ink-soft xl:inline" title={me.email}>
                {me.email}
              </span>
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
      </div>
    </header>
  );
}

export function Footer() {
  return (
    <footer className="mt-16 flex flex-wrap items-center justify-between gap-4 rounded-[2rem] bg-white/60 px-6 py-5 text-sm text-ink-soft">
      <span>
        <span className="font-semibold text-ink">ShareShot</span> là cửa hàng mô phỏng. ShareCoin không phải tiền thật.
      </span>
      <span>Ảnh mẫu từ Wikimedia Commons, ghi công trong backend/sample_images/CREDITS.md.</span>
    </footer>
  );
}
