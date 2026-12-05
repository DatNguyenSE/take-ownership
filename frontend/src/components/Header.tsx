import clsx from 'clsx';
import { Link, NavLink } from 'react-router';

const navClass = ({ isActive }: { isActive: boolean }) =>
  clsx('rounded-full px-4 py-2 text-sm font-semibold', isActive ? 'bg-midnight text-white' : 'text-ink hover:bg-sunk');

export function Header() {
  return (
    <header className="panel flex flex-wrap items-center justify-between gap-4 px-6 py-4">
      <Link to="/" className="flex flex-col">
        <span className="text-lg font-bold">Watch &amp; Build Party HCMC</span>
        <span className="font-serif text-ink-soft italic">AWS re:Invent 2026 · 05/12/2026</span>
      </Link>
      <nav className="flex flex-wrap gap-2">
        <NavLink to="/" end className={navClass}>
          Lịch phiên
        </NavLink>
        <NavLink to="/admin" end className={navClass}>
          Quản lý phiên
        </NavLink>
        <NavLink to="/admin/dang-ky" className={navClass}>
          Danh sách đăng ký
        </NavLink>
      </nav>
    </header>
  );
}

export function Footer() {
  return (
    <footer className="pt-10 text-sm text-ink-soft">
      Tầng 26, Bitexco Financial Tower, TP. Hồ Chí Minh · Ngày 05/12/2026
    </footer>
  );
}
