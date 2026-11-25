import React, { useState } from 'react';
import { useBusiness } from '../context/BusinessContext';
import { Link, useNavigate } from 'react-router-dom';
import { ThemeToggle } from './ThemeToggle';
import { RefreshButton } from './RefreshButton';
import { useEscapeKey } from '../hooks/useEscapeKey';
import {
  Building2,
  Plus,
  Receipt as ReceiptIcon,
  Package,
  ChevronDown,
  Check,
  ExternalLink,
  Menu,
  LogOut,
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
    currentUser,
    logoutUser,
    workspaceBasePath
  } = useBusiness();

  const navigate = useNavigate();
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  useEscapeKey(isUserMenuOpen, () => setIsUserMenuOpen(false));

  const handleLogout = async () => {
    setIsUserMenuOpen(false);
    await logoutUser();
    navigate('/login');
  };

  return (
    <>
    <nav className="fixed inset-x-0 top-0 z-30 bg-white border-b border-slate-200 no-print">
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
              </div>
              <p className="text-xs text-slate-500 font-medium hidden sm:block">
                Business Management
              </p>
            </div>
          </Link>

        </div>

        {/* Right Side: Theme Toggle, In-Place Refresh, Quick Actions, User Menu */}
        <div className="flex items-center gap-2 sm:gap-3">
          <ThemeToggle />
          <RefreshButton compact sectionLabel="Workspace" title="Refresh workspace data in place (without reloading page)" />

          {/* Quick Add Product */}
          <Link
            to={`${workspaceBasePath}/products`}
            className="hidden md:flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-semibold transition-colors"
          >
            <Package className="w-3.5 h-3.5 text-slate-500" />
            <span>Catalog</span>
          </Link>

          {/* Quick Create Receipt (Primary) */}
          <Link
            to={`${workspaceBasePath}/receipts/new`}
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
              aria-expanded={isUserMenuOpen}
              aria-controls="account-menu"
              aria-haspopup="true"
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
                  {currentUser?.role === 'owner' ? 'Owner' : currentUser?.role === 'employee' ? 'Employee' : 'Manager'}
                </span>
              </div>
              <ChevronDown className="w-3 h-3 text-slate-400 shrink-0" />
            </button>

            {isUserMenuOpen && (
              <>
                <div className="fixed inset-0 z-40" onClick={() => setIsUserMenuOpen(false)} />
                <div id="account-menu" aria-label="Account menu" className="absolute right-0 mt-2 w-64 bg-white rounded-2xl shadow-premium border border-slate-200 py-2 z-50 animate-in fade-in zoom-in-95">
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
                  </div>

                  {/* Quick Nav Links */}
                  <div className="py-1 px-2">

                    <Link
                      to="/help"
                      onClick={() => setIsUserMenuOpen(false)}
                      className="w-full px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 rounded-xl flex items-center gap-2"
                    >
                      <span>Help & Guides</span>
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
                      to={`${workspaceBasePath}/settings`}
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
                      <span>Log Out</span>
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
    <div className="h-16" aria-hidden="true" />
    </>
  );
};
