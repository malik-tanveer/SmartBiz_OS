import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useBusiness } from '../context/BusinessContext';
import { ThemeToggle } from './ThemeToggle';
import { useEscapeKey } from '../hooks/useEscapeKey';
import { 
  Menu, 
  X, 
  ArrowRight, 
  LayoutDashboard, 
  LogOut, 
  User, 
  Sparkles,
  UserPlus
} from 'lucide-react';

export const PublicNavbar: React.FC = () => {
  const { currentUser, logoutUser } = useBusiness();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();
  useEscapeKey(mobileMenuOpen, () => setMobileMenuOpen(false));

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
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
        {/* Left: Brand Identity */}
        <Link to="/" className="flex items-center gap-3 group">
          <img 
            src="/brand-logo.jpg" 
            alt="SmartBiz OS" 
            className="h-11 w-11 rounded-xl object-contain shadow-soft border border-slate-100 group-hover:scale-105 transition-transform"
          />
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xl font-extrabold tracking-tight text-brand-900">SmartBiz OS</span>
              <Sparkles className="w-4 h-4 text-brand-500" />
            </div>
            <p className="text-xs text-slate-500 font-medium hidden sm:block">
              Business Management & Smart Receipts
            </p>
          </div>
        </Link>

        {/* Center: Navigation Links */}
        <nav className="hidden md:flex items-center gap-1 lg:gap-2">
          {navLinks.map((link) => {
            const active = isActive(link.path);
            return (
              <Link
                key={link.path}
                to={link.path}
                className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all ${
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
        <div className="hidden sm:flex items-center gap-3">
          <ThemeToggle />
          {currentUser ? (
            <div className="flex items-center gap-3">
              {/* Logged-in User Name & Email */}
              <div className="flex items-center gap-2 px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl">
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
              </div>

              <Link
                to="/app"
                className="px-4 py-2.5 bg-brand-900 hover:bg-brand-800 text-white rounded-xl text-xs sm:text-sm font-bold shadow-soft hover:shadow-premium transition-all flex items-center gap-2"
              >
                <LayoutDashboard className="w-4 h-4 text-brand-200" />
                <span>Dashboard</span>
              </Link>

              <button
                onClick={() => logoutUser()}
                title="Sign out"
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
        <div className="flex sm:hidden items-center gap-2">
          <ThemeToggle />
          {currentUser ? (
            <Link
              to="/app"
              className="px-3 py-1.5 bg-brand-900 text-white rounded-lg text-xs font-bold"
            >
              Dashboard
            </Link>
          ) : (
            <Link
              to="/login"
              className="px-3 py-1.5 bg-brand-50 text-brand-900 rounded-lg text-xs font-bold"
            >
              Login Here
            </Link>
          )}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-2 text-slate-600 hover:text-brand-900 rounded-lg border border-slate-200"
            aria-label="Toggle navigation"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="sm:hidden border-t border-slate-200 bg-white px-4 pt-3 pb-6 space-y-3 animate-in fade-in slide-in-from-top-2">
          <nav className="flex flex-col space-y-1">
            {navLinks.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                onClick={() => setMobileMenuOpen(false)}
                className={`px-3 py-2.5 rounded-xl text-sm font-bold ${
                  isActive(link.path)
                    ? 'text-brand-900 bg-brand-50 font-extrabold'
                    : 'text-slate-700 hover:bg-slate-50'
                }`}
              >
                {link.label}
              </Link>
            ))}
          </nav>

          <div className="pt-3 border-t border-slate-100 flex flex-col gap-2">
            {currentUser ? (
              <>
                {/* Mobile Logged-in User Info */}
                <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl flex items-center gap-2.5">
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
                  className="w-full py-2.5 bg-brand-900 text-white font-bold rounded-xl text-sm text-center flex items-center justify-center gap-2"
                >
                  <LayoutDashboard className="w-4 h-4" />
                  <span>Open Business Dashboard</span>
                </Link>
                <button
                  onClick={() => {
                    setMobileMenuOpen(false);
                    logoutUser();
                  }}
                  className="w-full py-2 text-rose-600 text-xs font-bold hover:bg-rose-50 rounded-xl"
                >
                  Log Out
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/signup"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full py-2.5 bg-brand-900 text-white font-bold rounded-xl text-sm flex items-center justify-center gap-2"
                >
                  <UserPlus className="w-4 h-4 text-brand-200" />
                  <span>Signup Here</span>
                </Link>
                <Link
                  to="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full py-2 text-center text-slate-700 text-xs font-bold hover:bg-slate-100 rounded-xl border border-slate-200"
                >
                  Login Here
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
};
