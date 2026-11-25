import React, { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useBusiness } from '../context/BusinessContext';
import { ThemeToggle } from './ThemeToggle';
import { useEscapeKey } from '../hooks/useEscapeKey';
import { useDialogFocus } from '../hooks/useDialogFocus';
import { 
  Menu, 
  X, 
  ArrowRight, 
  LayoutDashboard, 
  LogOut, 
  User, 
  UserPlus
} from 'lucide-react';

export const PublicNavbar: React.FC = () => {
  const { currentUser, logoutUser } = useBusiness();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const drawerRef = useRef<HTMLElement>(null);
  const location = useLocation();
  useEscapeKey(mobileMenuOpen, () => setMobileMenuOpen(false));
  useDialogFocus(mobileMenuOpen, drawerRef);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = previousOverflow; };
  }, [mobileMenuOpen]);

  const navLinks = [
    { label: 'Home', path: '/' },
    { label: 'About Us', path: '/about' },
    { label: 'Contact', path: '/contact' },
    { label: 'Help Center', path: '/help' },
  ];

  const isActive = (path: string) => {
    if (path === '/') return location.pathname === '/';
    return location.pathname.startsWith(path);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:h-20 sm:px-6 lg:px-8">
        {/* Left: Brand Identity */}
        <Link to="/" className="group flex min-w-0 shrink items-center gap-2">
          <img 
            src="/brand-logo.jpg" 
            alt="SmartBiz OS" 
            className="h-10 w-10 shrink-0 rounded-xl border border-slate-100 object-contain shadow-soft transition-transform group-hover:scale-105 sm:h-11 sm:w-11"
          />
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="truncate text-lg font-extrabold tracking-tight text-brand-900 sm:text-xl">SmartBiz OS</span>
            </div>
            <p className="text-xs text-slate-500 font-medium hidden sm:block">
              Business Management
            </p>
          </div>
        </Link>

        {/* Center: Navigation Links */}
        <nav aria-label="Main navigation" className="hidden items-center gap-1 lg:flex xl:gap-2">
          {navLinks.map((link) => {
            const active = isActive(link.path);
            return (
              <Link
                key={link.path}
                to={link.path}
                aria-current={active ? 'page' : undefined}
                className={`rounded-xl px-2.5 py-2 text-sm font-bold transition-all xl:px-3.5 ${
                  active
                    ? 'text-brand-900 bg-brand-50 border border-brand-200 shadow-xs'
                    : 'text-slate-600 hover:text-brand-900 hover:bg-slate-50'
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        {/* Right: Actions */}
        <div className="hidden shrink-0 items-center gap-2 lg:flex xl:gap-3">
          <ThemeToggle />
          {currentUser ? (
            <div className="flex items-center gap-3">
              {/* Logged-in User Name & Email */}
              {/* <div className="flex items-center gap-2 px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl">
                <div className="w-7 h-7 rounded-lg bg-brand-100 text-brand-900 flex items-center justify-center shrink-0">
                  <User className="w-4 h-4" />
                </div>
                <div className="text-left leading-tight">
                  <p className="text-xs font-bold text-slate-800 truncate max-w-[120px]">
                    {currentUser.fullName || 'Business Owner'}
                  </p>
                  <p className="text-[11px] text-slate-500 truncate max-w-[140px]">
                    {currentUser.email}
                  </p>
                </div>
              </div> */}

              <Link
                to="/app"
                className="flex items-center gap-2 rounded-xl bg-brand-900 px-3 py-2.5 text-sm font-bold text-white shadow-soft transition-all hover:bg-brand-800 hover:shadow-premium xl:px-4"
              >
                <LayoutDashboard className="w-4 h-4 text-brand-200" />
                <span>Dashboard</span>
              </Link>

              <button
                onClick={() => logoutUser()}
                title="Sign out"
                aria-label="Sign out"
                className="p-2.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-xl border border-slate-200 transition-colors cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2.5">
              <Link
                to="/login"
                className="px-4 py-2 text-xs sm:text-sm font-bold text-slate-700 hover:text-brand-900 hover:bg-slate-100 rounded-xl transition-colors"
              >
                Login
              </Link>
              <Link
                to="/signup"
                className="px-4 py-2 sm:px-5 sm:py-2.5 text-xs sm:text-sm font-bold text-white bg-brand-900 hover:bg-brand-800 rounded-xl shadow-soft hover:shadow-premium transition-all flex items-center gap-2"
              >
                <UserPlus className="w-4 h-4 text-brand-200" />
                <span>Signup</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          )}
        </div>

        {/* Mobile Hamburger Toggle */}
        <div className="flex shrink-0 items-center gap-2 lg:hidden">
          <ThemeToggle />
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 shadow-sm transition hover:border-brand-300 hover:text-brand-900"
            aria-label="Toggle navigation"
            aria-expanded={mobileMenuOpen}
            aria-controls="public-mobile-drawer"
          >
            <Menu className="h-5 w-5" />
          </button>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-[60] lg:hidden">
          <button
            type="button"
            aria-label="Close menu"
            tabIndex={-1}
            onClick={() => setMobileMenuOpen(false)}
            className="absolute inset-0 h-full w-full cursor-default bg-slate-950/55 backdrop-blur-md animate-in fade-in duration-200"
          />
          <aside
            ref={drawerRef}
            id="public-mobile-drawer"
            role="dialog"
            aria-modal="true"
            aria-labelledby="public-mobile-drawer-title"
            tabIndex={-1}
            className="absolute right-0 top-0 flex h-[100dvh] w-[min(22rem,90vw)] flex-col overflow-y-auto border-l border-slate-200 bg-white px-5 pb-6 pt-5 shadow-2xl animate-in slide-in-from-right duration-300 sm:w-[min(24rem,85vw)]"
          >
            <div className="mb-6 flex items-center justify-between border-b border-slate-100 pb-4">
              <Link to="/" onClick={() => setMobileMenuOpen(false)} className="flex min-w-0 items-center gap-2.5">
                <img src="/brand-logo.jpg" alt="" className="h-10 w-10 shrink-0 rounded-xl border border-slate-100 object-contain" />
                <span id="public-mobile-drawer-title" className="truncate text-base font-extrabold tracking-tight text-brand-900">SmartBiz OS navigation</span>
              </Link>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                className="ml-3 inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-200 text-slate-600 transition hover:bg-slate-50 hover:text-slate-900"
                aria-label="Close navigation menu"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <p className="mb-2 px-1 text-[10px] font-bold uppercase tracking-[0.18em] text-slate-400">Explore</p>
            <nav className="flex flex-col gap-1.5">
            {navLinks.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                onClick={() => setMobileMenuOpen(false)}
                aria-current={isActive(link.path) ? 'page' : undefined}
                className={`flex items-center justify-between rounded-xl px-3.5 py-3 text-sm transition-colors ${
                  isActive(link.path)
                    ? 'border border-brand-100 bg-brand-50 font-bold text-brand-900'
                    : 'font-semibold text-slate-700 hover:bg-slate-50'
                }`}
              >
                {link.label}
                <ArrowRight className={`h-4 w-4 ${isActive(link.path) ? 'text-brand-600' : 'text-slate-300'}`} />
              </Link>
            ))}
            </nav>

            <div className="mt-6 border-t border-slate-100 pt-5">
            {currentUser ? (
              <>
                <div className="mb-3 flex items-center gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-3.5">
                  <div className="w-8 h-8 rounded-lg bg-brand-100 text-brand-900 flex items-center justify-center shrink-0">
                    <User className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-slate-800 truncate">
                      {currentUser.fullName || 'Business Owner'}
                    </p>
                    <p className="text-xs text-slate-500 truncate">
                      {currentUser.email}
                    </p>
                  </div>
                </div>

                <Link
                  to="/app"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-brand-900 py-3 text-sm font-bold text-white shadow-soft transition hover:bg-brand-800"
                >
                  <LayoutDashboard className="w-4 h-4" />
                  <span>Open Business Dashboard</span>
                </Link>
                <button
                  onClick={() => {
                    setMobileMenuOpen(false);
                    logoutUser();
                  }}
                  className="mt-2 w-full rounded-xl border border-slate-200 py-3 text-sm font-semibold text-rose-600 transition hover:border-rose-200 hover:bg-rose-50"
                >
                  Log Out
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/signup"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-brand-900 py-3 text-sm font-bold text-white shadow-soft transition hover:bg-brand-800"
                >
                  <UserPlus className="w-4 h-4 text-brand-200" />
                  <span>Create an Account</span>
                </Link>
                <Link
                  to="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="mt-2 block w-full rounded-xl border border-slate-200 py-3 text-center text-sm font-bold text-slate-700 transition hover:bg-slate-50"
                >
                  Log In
                </Link>
              </>
            )}
            </div>
            <div className="mt-auto pt-8 text-center text-[11px] text-slate-400">Business management, made simple.</div>
          </aside>
        </div>
      )}
    </header>
  );
};
