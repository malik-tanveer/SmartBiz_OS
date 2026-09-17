import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useBusiness } from '../context/BusinessContext';
import { 
  Menu, 
  X, 
  ArrowRight, 
  Building2, 
  LayoutDashboard, 
  LogOut, 
  User, 
  Sparkles 
} from 'lucide-react';

export const PublicNavbar: React.FC = () => {
  const { currentUser, logoutUser, setIsRegisterModalOpen } = useBusiness();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const navLinks = [
    { label: 'Home', path: '/' },
    { label: 'About Us', path: '/about' },
    { label: 'Help Center', path: '/help' },
    { label: 'Contact', path: '/contact' },
  ];

  const isActive = (path: string) => {
    if (path === '/') return location.pathname === '/';
    return location.pathname.startsWith(path);
  };

  const handleRegisterClick = () => {
    setMobileMenuOpen(false);
    setIsRegisterModalOpen(true);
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
              <span className="px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider bg-brand-100 text-brand-900 rounded-full border border-brand-200">
                v2.0
              </span>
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
          {currentUser ? (
            <div className="flex items-center gap-2.5">
              <Link
                to="/app"
                className="px-4 py-2.5 bg-brand-900 hover:bg-brand-800 text-white rounded-xl text-xs sm:text-sm font-bold shadow-soft hover:shadow-premium transition-all flex items-center gap-2"
              >
                <LayoutDashboard className="w-4 h-4 text-brand-200" />
                <span>Go to Dashboard</span>
              </Link>
              <button
                onClick={() => logoutUser()}
                title="Sign out"
                className="p-2.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-xl border border-slate-200 transition-colors"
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
                Sign In
              </Link>
              <button
                onClick={handleRegisterClick}
                className="px-4 py-2 sm:px-5 sm:py-2.5 text-xs sm:text-sm font-bold text-white bg-brand-900 hover:bg-brand-800 rounded-xl shadow-soft hover:shadow-premium transition-all flex items-center gap-2 cursor-pointer"
              >
                <Building2 className="w-4 h-4 text-brand-200" />
                <span>Register Business</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </div>

        {/* Mobile Hamburger Toggle */}
        <div className="flex sm:hidden items-center gap-2">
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
              Sign In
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
                <button
                  onClick={handleRegisterClick}
                  className="w-full py-2.5 bg-brand-900 text-white font-bold rounded-xl text-sm flex items-center justify-center gap-2"
                >
                  <Building2 className="w-4 h-4 text-brand-200" />
                  <span>Register Your Business Free</span>
                </button>
                <Link
                  to="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full py-2 text-center text-slate-700 text-xs font-bold hover:bg-slate-100 rounded-xl"
                >
                  Already have an account? Sign In
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
};
