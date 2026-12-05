import clsx from 'clsx';
import { NavLink, Outlet } from 'react-router';
import { RequireUser } from '../../lib/session';

const tab = ({ isActive }: { isActive: boolean }) =>
  clsx('rounded-full px-4 py-2 text-sm font-semibold', isActive ? 'bg-midnight text-white' : 'bg-sunk text-ink');

export function AdminLayout() {
  return (
    <RequireUser admin>
      <nav className="flex flex-wrap gap-2" aria-label="Admin">
        <NavLink to="/admin" end className={tab}>
          Photos
        </NavLink>
        <NavLink to="/admin/votes" className={tab}>
          Votes
        </NavLink>
        <NavLink to="/admin/accounts" className={tab}>
          Accounts
        </NavLink>
      </nav>
      <Outlet />
    </RequireUser>
  );
}
