import { useMutation, useQueryClient } from '@tanstack/react-query';
import clsx from 'clsx';
import { Link, NavLink, useNavigate } from 'react-router';
import { api } from '../api';
import { useCart, useMe } from '../lib/session';
import { Coins } from './PhotoBits';

const navClass = ({ isActive }: { isActive: boolean }) =>
  clsx(
    'rounded-full px-3 py-2 text-sm font-semibold transition-colors duration-500 ease-fluid',
    isActive ? 'bg-sunk text-ink' : 'text-ink-soft hover:text-ink',
  );

function Logo() {
  return (
    <Link to="/" className="group flex items-center gap-2.5" aria-label="ShareShot home">
      <span className="relative grid size-9 place-items-center rounded-xl bg-midnight transition-transform duration-700 ease-fluid group-hover:-rotate-6">
        <span className="size-3 rounded-full bg-sea" />
        <span className="absolute top-1.5 right-1.5 size-1.5 rounded-full bg-marigold" />
      </span>
      <span className="text-xl font-bold tracking-tight">ShareShot</span>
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
    <header className="sticky top-0 z-30 bg-white/95 shadow-soft backdrop-blur-xl">
      <div className="mx-auto flex min-h-16 max-w-[1400px] flex-wrap items-center justify-between gap-x-6 gap-y-2 px-4 py-2 md:px-6">
        <div className="flex flex-wrap items-center gap-6">
          <Logo />
          <nav className="flex flex-wrap items-center gap-1" aria-label="Main">
            <NavLink to="/" end className={navClass}>
              Explore
            </NavLink>
            <NavLink to="/leaderboard" className={navClass} data-testid="header-leaderboard-link">
              Leaderboard
            </NavLink>
            {me && (
              <>
                <NavLink to="/my-shots" className={navClass}>
                  My shots
                </NavLink>
                <NavLink to="/my-votes" className={navClass}>
                  My votes
                </NavLink>
                {me.is_admin && (
                  <NavLink to="/admin" className={navClass}>
                    Admin
                  </NavLink>
                )}
              </>
            )}
          </nav>
        </div>
        <div className="flex flex-wrap items-center gap-2 text-sm">
          <NavLink
            to="/basket"
            className={({ isActive }) =>
              clsx(
                'inline-flex items-center gap-2 rounded-full px-3 py-2 font-semibold transition-colors duration-500 ease-fluid',
                isActive ? 'bg-sunk text-ink' : 'text-ink-soft hover:text-ink',
              )
            }
            data-testid="header-cart-link"
          >
            Vote basket
            <span className="grid min-w-6 place-items-center rounded-full bg-marigold px-1.5 py-0.5 font-mono text-xs text-midnight" data-testid="header-cart-count">
              {ids.length}
            </span>
          </NavLink>
          {me ? (
            <>
              <span className="rounded-full bg-sea-soft px-3 py-1.5 text-sea-ink" data-testid="header-balance">
                <Coins n={me.balance} />
              </span>
              <span className="hidden max-w-48 truncate px-1 text-xs text-ink-soft xl:inline" title={me.email}>
                {me.email}
              </span>
              <button type="button" className="btn btn-soft btn-sm" onClick={() => logout.mutate()} data-testid="header-logout-button">
                Sign out
              </button>
            </>
          ) : (
            <>
              <Link to="/sign-in" className="btn btn-soft btn-sm" data-testid="header-login-link">
                Sign in
              </Link>
              <Link to="/sign-up" className="btn btn-dark btn-sm" data-testid="header-register-link">
                Sign up for 100 ShareCoin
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
    <footer className="mt-20 bg-deep text-mist">
      <div className="mx-auto flex max-w-[1400px] flex-wrap items-center justify-between gap-4 px-4 py-8 text-sm md:px-6">
        <span>
          <span className="font-semibold text-white">ShareShot</span> is a demo. ShareCoin is not real money.
        </span>
        <span>Sample photos from Wikimedia Commons, credited in backend/sample_images/CREDITS.md.</span>
      </div>
    </footer>
  );
}
