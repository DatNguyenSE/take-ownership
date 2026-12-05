import { clsx } from 'clsx';
import { ShoppingBag } from 'lucide-react';
import { Link, NavLink } from 'react-router';

import { useCart } from '../state/CartContext';

export function Logo({ dark = false }: { dark?: boolean }) {
  return (
    <Link
      to="/"
      className={clsx('inline-flex items-center gap-2.5 text-lg font-bold tracking-tight no-underline', dark ? 'text-white' : 'text-ink')}
      aria-label="Take Ownership, về trang chủ"
    >
      <svg viewBox="0 0 32 32" width="32" height="32" aria-hidden="true">
        <rect width="32" height="32" rx="9" fill={dark ? '#0A4A5F' : '#073B4C'} />
        <rect x="7" y="7" width="11" height="11" rx="3" fill="#06D6A0" />
        <rect x="14" y="14" width="11" height="11" rx="3" fill="#FFC145" />
      </svg>
      <span>Take Ownership</span>
    </Link>
  );
}

const navClass = ({ isActive }: { isActive: boolean }) =>
  clsx(
    'rounded-full px-4 py-2 text-sm font-medium no-underline transition',
    isActive ? 'bg-sunk text-ink' : 'text-ink-soft hover:bg-sunk/70 hover:text-ink',
  );

export function Header() {
  const { units } = useCart();
  return (
    <header className="sticky top-3 z-30 mx-auto flex w-full max-w-7xl items-center gap-6 rounded-full bg-white/85 py-2.5 pr-2.5 pl-5 shadow-soft backdrop-blur-md">
      <Logo />
      <nav className="flex flex-1 gap-1" aria-label="Điều hướng chính">
        <NavLink to="/" end className={navClass}>
          Cửa hàng
        </NavLink>
        <NavLink to="/tra-cuu" className={navClass}>
          Tra cứu đơn
        </NavLink>
        <NavLink to="/admin" className={navClass}>
          Quản trị
        </NavLink>
      </nav>
      <Link
        to="/gio-hang"
        className="inline-flex items-center gap-2 rounded-full bg-midnight py-2 pr-2 pl-4 text-sm font-semibold text-white no-underline transition hover:bg-midnight-2"
        data-testid="cart-button"
      >
        <ShoppingBag size={18} aria-hidden="true" />
        <span>Giỏ hàng</span>
        <span
          key={units}
          className="inline-grid h-7 min-w-7 animate-rise place-items-center rounded-full bg-sea px-2 font-mono text-sm font-semibold text-midnight"
          data-testid="cart-count"
          aria-label={`${units} sản phẩm trong giỏ`}
        >
          {units}
        </span>
      </Link>
    </header>
  );
}

export function Footer() {
  return (
    <footer className="mt-20 rounded-4xl bg-midnight px-10 py-12 text-mist">
      <div className="grid gap-10 md:grid-cols-[1.4fr_1fr_1fr]">
        <div className="grid content-start gap-4">
          <Logo dark />
          <p className="max-w-sm font-serif text-2xl text-white italic">Máy cũ, nói rõ từng vết xước.</p>
        </div>
        <div className="grid content-start gap-2 text-sm">
          <p className="font-semibold text-white">Mua hàng</p>
          <Link to="/" className="text-mist no-underline hover:text-white">Tất cả thiết bị</Link>
          <Link to="/tra-cuu" className="text-mist no-underline hover:text-white">Tra cứu đơn hàng</Link>
          <Link to="/so-sanh" className="text-mist no-underline hover:text-white">So sánh thiết bị</Link>
        </div>
        <div className="grid content-start gap-2 text-sm">
          <p className="font-semibold text-white">Cửa hàng</p>
          <p>Tầng 26, Bitexco Financial Tower, TP. Hồ Chí Minh</p>
          <p>Thanh toán khi nhận hàng. Giao miễn phí từ 500.000 ₫.</p>
        </div>
      </div>
      <p className="mt-10 text-xs text-mist/70">
        Ảnh thiết bị từ Wikimedia Commons, mỗi ảnh theo giấy phép riêng. Xem{' '}
        <a
          href="https://github.com/kenzy-tran/take-ownership-challenge/blob/main/seed/images/CREDITS.md"
          target="_blank"
          rel="noreferrer"
          className="text-mist underline hover:text-white"
        >
          ghi công ảnh
        </a>
        .
      </p>
    </footer>
  );
}
