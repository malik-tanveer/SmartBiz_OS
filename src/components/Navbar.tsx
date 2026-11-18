import React, { useState } from 'react';
import { useBusiness } from '../context/BusinessContext';
import { useTheme } from '../context/ThemeContext';
import { Link, useNavigate } from 'react-router-dom';
import {
  Building2,
  Plus,
  Receipt as ReceiptIcon,
  Package,
  ChevronDown,
  Check,
  Sparkles,
  ExternalLink,
  Menu,
  X,
  Bell,
  Cloud,
  CloudCheck,
  CloudOff,
  LogOut,
  User,
  Info,
  Moon,
  Sun
} from 'lucide-react';

interface NavbarProps {
  onToggleMobileSidebar: () => void;
  onOpenSuggestions: () => void;
  onOpenFirebaseSync: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  onToggleMobileSidebar,
  onOpenSuggestions,
  onOpenFirebaseSync
}) => {
  const {
    activeBusiness,
    businesses,
    switchBusiness,
    setIsRegisterModalOpen,
    suggestions,
    completedChecklistCount,
    totalChecklistCount,
    isFirebaseConnected,
    firebaseProjectId,
    currentUser,
    logoutUser
  } = useBusiness();
  const { theme, toggleTheme, isDark } = useTheme();

  const navigate = useNavigate();
  const [isBusinessMenuOpen, setIsBusinessMenuOpen] = useState(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const activeSuggestions = suggestions.filter(s => !s.isDismissed);

  const handleLogout = async () => {
    setIsUserMenuOpen(false);
    await logoutUser();
    navigate('/login');
  };

  return (
    <nav className="sticky top-0 z-30 bg-white border-b border-slate-200 no-print">
      <div className="px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        {/* Left Side: Mobile Menu Button + Brand Logo & Business Title */}
        <div className="flex items-center gap-3">
          <button
            onClick={onToggleMobileSidebar}
            className="lg:hidden p-2 text-slate-500 hover:text-slate-700 hover:bg-slate-100 rounded-lg"
            title="Toggle Menu"
          >
            <Menu className="w-5 h-5" />
          </button>

          {/* Product Brand */}
          <Link
            to="/"
            className="flex items-center gap-2.5 text-left group"
            title="View Product Brand Overview & Introduction"
          >
            <img
              src="/brand-logo.jpg"
              alt="Logo"
              className="w-9 h-9 rounded-xl object-contain border border-slate-200 shadow-xs group-hover:scale-105 transition-transform"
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

          <div className="hidden md:block h-6 w-px bg-slate-200 mx-1"></div>

          {/* Active Business Switcher Dropdown */}
          <div className="relative">
            <button
              onClick={() => setIsBusinessMenuOpen(!isBusinessMenuOpen)}
              className="flex items-center gap-2 px-3 py-1.5 bg-slate-100 hover:bg-slate-200/80 rounded-xl transition-colors text-left border border-slate-200"
            >
              <div className="w-6 h-6 rounded-md bg-brand-900 text-white flex items-center justify-center font-bold text-xs shrink-0 overflow-hidden">
                {activeBusiness.logoUrl ? (
                  <img src={activeBusiness.logoUrl} alt="" className="w-full h-full object-contain bg-white" />
                ) : (
                  activeBusiness.name.charAt(0)
                )}
              </div>
              <div className="max-w-[140px] sm:max-w-[180px] truncate">
                <span className="block text-xs font-bold text-slate-900 truncate leading-tight">
                  {activeBusiness.name}
                </span>
                <span className="block text-[10px] text-slate-500 truncate">
                  {activeBusiness.category}
                </span>
              </div>
              <ChevronDown className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            </button>

            {/* Dropdown Menu */}
            {isBusinessMenuOpen && (
              <>
                <div
                  className="fixed inset-0 z-40"
                  onClick={() => setIsBusinessMenuOpen(false)}
                />
                <div className="absolute left-0 mt-2 w-72 bg-white rounded-2xl shadow-premium border border-slate-200 py-2 z-50 animate-in fade-in zoom-in-95">
                  <div className="px-3 py-2 border-b border-slate-100">
                    <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">
                      Switch Business Workspace
                    </span>
                  </div>

                  <div className="max-h-60 overflow-y-auto py-1">
                    {businesses.map((biz) => {
                      const isActive = biz.id === activeBusiness.id;
                      return (
                        <button
                          key={biz.id}
                          onClick={() => {
                            switchBusiness(biz.id);
                            setIsBusinessMenuOpen(false);
                          }}
                          className={`w-full px-3 py-2 text-left flex items-center justify-between text-xs transition-colors ${isActive ? 'bg-brand-50 text-brand-900 font-bold' : 'text-slate-700 hover:bg-slate-50'
                            }`}
                        >
                          <div className="flex items-center gap-2.5 truncate">
                            <div className="w-7 h-7 rounded-lg bg-slate-100 border border-slate-200 flex items-center justify-center text-xs font-bold shrink-0">
                              {biz.logoUrl ? (
                                <img src={biz.logoUrl} alt="" className="w-full h-full object-contain p-0.5" />
                              ) : (
                                biz.name.charAt(0)
                              )}
                            </div>
                            <div className="truncate">
                              <span className="block truncate font-semibold">{biz.name}</span>
                              <span className="block text-[10px] text-slate-400 font-normal">{biz.category}</span>
                            </div>
                          </div>
                          {isActive && <Check className="w-4 h-4 text-brand-500 shrink-0" />}
                        </button>
                      );
                    })}
                  </div>

                  <div className="border-t border-slate-100 pt-2 px-2">
                    <button
                      onClick={() => {
                        setIsBusinessMenuOpen(false);
                        setIsRegisterModalOpen(true);
                      }}
                      className="w-full py-2 px-3 text-xs font-bold text-brand-900 hover:bg-brand-50 rounded-xl flex items-center gap-2 transition-colors"
                    >
                      <Plus className="w-4 h-4 text-brand-500" />
                      <span>Register Another Business</span>
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>

        {/* Right Side: Theme Toggle, Quick Actions, User Menu */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Dark / Light Mode Toggle */}
          <button
            onClick={toggleTheme}
            className={`p-2 rounded-xl border transition-all ${isDark ? 'bg-slate-800 border-slate-700 text-yellow-400 hover:bg-slate-700' : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'}`}
            title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
          >
            {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>


          {/* Quick Add Product */}
          <Link
            to="/app/products"
            className="hidden md:flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-semibold transition-colors"
          >
            <Package className="w-3.5 h-3.5 text-slate-500" />
            <span>Catalog</span>
          </Link>

          {/* Quick Create Receipt (Primary) */}
          <Link
            to="/app/receipts/new"
            className="px-3.5 py-2 bg-brand-900 hover:bg-brand-800 text-white rounded-xl text-xs font-bold shadow-soft hover:shadow-premium flex items-center gap-1.5 transition-all"
          >
            <Plus className="w-3.5 h-3.5 text-brand-200" />
            <span className="hidden sm:inline">New Smart Receipt</span>
            <span className="sm:hidden">Receipt</span>
          </Link>

          {/* User Account Menu */}
          <div className="relative">
            <button
              onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
              className="flex items-center gap-2 px-2.5 py-1.5 rounded-xl border border-slate-200 hover:bg-slate-50 transition-colors"
              title={currentUser?.fullName || 'Account'}
            >
              <div className="w-7 h-7 rounded-lg bg-brand-900 text-white flex items-center justify-center text-xs font-bold shrink-0">
                {currentUser?.fullName?.charAt(0)?.toUpperCase() || 'U'}
              </div>
              <div className="hidden lg:block max-w-[100px] truncate">
                <span className="text-[11px] font-bold text-slate-900 block truncate leading-tight">
                  {currentUser?.fullName || 'Account'}
                </span>
                <span className="text-[10px] text-slate-400 block truncate">
                  {currentUser?.role === 'owner' ? 'Owner' : 'Manager'}
                </span>
              </div>
              <ChevronDown className="w-3 h-3 text-slate-400 shrink-0" />
            </button>

            {isUserMenuOpen && (
              <>
                <div className="fixed inset-0 z-40" onClick={() => setIsUserMenuOpen(false)} />
                <div className="absolute right-0 mt-2 w-64 bg-white rounded-2xl shadow-premium border border-slate-200 py-2 z-50 animate-in fade-in zoom-in-95">
                  {/* User Info */}
                  <div className="px-4 py-3 border-b border-slate-100">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-brand-900 text-white flex items-center justify-center text-sm font-bold">
                        {currentUser?.fullName?.charAt(0)?.toUpperCase() || 'U'}
                      </div>
                      <div className="truncate">
                        <span className="text-sm font-bold text-slate-900 block truncate">
                          {currentUser?.fullName}
                        </span>
                        <span className="text-[11px] text-slate-400 block truncate">
                          {currentUser?.email}
                        </span>
                      </div>
                    </div>
                    {isFirebaseConnected && (
                      <div className="mt-2 flex items-center gap-1.5 text-[10px] text-emerald-700 font-semibold">
                        <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                        Firebase Auth Connected
                      </div>
                    )}
                  </div>

                  {/* Quick Nav Links */}
                  <div className="py-1 px-2">
                    <Link
                      to="/about"
                      onClick={() => setIsUserMenuOpen(false)}
                      className="w-full px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 rounded-xl flex items-center gap-2"
                    >
                      <Info className="w-3.5 h-3.5 text-slate-400" />
                      <span>About Us &bull; Tanveer</span>
                    </Link>

                    <Link
                      to="/help"
                      onClick={() => setIsUserMenuOpen(false)}
                      className="w-full px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 rounded-xl flex items-center gap-2"
                    >
                      <Sparkles className="w-3.5 h-3.5 text-slate-400" />
                      <span>Help Center & Guides</span>
                    </Link>

                    <Link
                      to="/contact"
                      onClick={() => setIsUserMenuOpen(false)}
                      className="w-full px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 rounded-xl flex items-center gap-2"
                    >
                      <ExternalLink className="w-3.5 h-3.5 text-slate-400" />
                      <span>Contact Support</span>
                    </Link>

                    <Link
                      to="/app/settings"
                      onClick={() => setIsUserMenuOpen(false)}
                      className="w-full px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 rounded-xl flex items-center gap-2"
                    >
                      <Building2 className="w-3.5 h-3.5 text-slate-400" />
                      <span>Business Settings</span>
                    </Link>
                  </div>

                  {/* Logout */}
                  <div className="border-t border-slate-100 pt-1 px-2">
                    <button
                      onClick={handleLogout}
                      className="w-full px-3 py-2.5 text-xs font-bold text-rose-600 hover:bg-rose-50 rounded-xl flex items-center gap-2 transition-colors"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      <span>Log Out of Workspace</span>
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};
