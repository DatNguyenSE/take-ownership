import { clsx } from 'clsx';
import { ExternalLink, LayoutDashboard, Package, ReceiptText } from 'lucide-react';
import { Link, NavLink, Outlet } from 'react-router';

import { Logo } from '../../components/Header';

const linkClass = ({ isActive }: { isActive: boolean }) =>
  clsx(
    'flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-medium no-underline transition',
    isActive ? 'bg-white/10 text-white' : 'text-mist/80 hover:bg-white/5 hover:text-white',
  );

export function AdminLayout() {
  return (
    <div className="grid min-h-screen grid-cols-[264px_minmax(0,1fr)] bg-page">
      <aside className="sticky top-0 flex h-screen flex-col gap-8 bg-deep px-5 py-7 text-mist">
        <div className="px-2">
          <Logo dark />
          <p className="mt-2 text-xs text-mist/60">Quản trị cửa hàng</p>
        </div>
        <nav className="grid gap-1" aria-label="Quản trị">
          <NavLink to="/admin" end className={linkClass}>
            {({ isActive }) => (
              <>
                <LayoutDashboard size={18} className={isActive ? 'text-sea' : undefined} aria-hidden="true" /> Tổng quan
              </>
            )}
          </NavLink>
          <NavLink to="/admin/san-pham" className={linkClass}>
            {({ isActive }) => (
              <>
                <Package size={18} className={isActive ? 'text-sea' : undefined} aria-hidden="true" /> Sản phẩm
              </>
            )}
          </NavLink>
          <NavLink to="/admin/don-hang" className={linkClass}>
            {({ isActive }) => (
              <>
                <ReceiptText size={18} className={isActive ? 'text-sea' : undefined} aria-hidden="true" /> Đơn hàng
              </>
            )}
          </NavLink>
        </nav>
        <div className="mt-auto rounded-2xl bg-white/5 p-4">
          <p className="text-sm font-semibold text-white">Cửa hàng đang mở</p>
          <p className="mt-1 text-xs text-mist/70">Thay đổi ở đây hiện ngay trên cửa hàng.</p>
          <Link to="/" className="btn btn-sm mt-3 w-full bg-white/10 text-white hover:bg-white/15">
            Xem cửa hàng <ExternalLink size={14} aria-hidden="true" />
          </Link>
        </div>
      </aside>
      <main id="main" className="flex min-w-0 flex-col gap-6 px-10 py-8">
        <Outlet />
      </main>
    </div>
  );
}
