import React, { useState } from 'react';
import { useBusiness } from '../context/BusinessContext';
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
  CloudOff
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
    firebaseProjectId
  } = useBusiness();

  const navigate = useNavigate();
  const [isBusinessMenuOpen, setIsBusinessMenuOpen] = useState(false);
  const activeSuggestions = suggestions.filter(s => !s.isDismissed);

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
            <div className="hidden sm:block">
              <div className="flex items-center gap-1.5">
                <span className="font-extrabold text-sm text-brand-900 tracking-tight">SmartBiz OS</span>
                <span className="text-[10px] px-1.5 py-0.2 bg-brand-100 text-brand-900 font-bold rounded">
                  v2.0
                </span>
              </div>
              <p className="text-[10px] text-slate-400 font-medium leading-none">Business Management</p>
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
                          className={`w-full px-3 py-2 text-left flex items-center justify-between text-xs transition-colors ${
                            isActive ? 'bg-brand-50 text-brand-900 font-bold' : 'text-slate-700 hover:bg-slate-50'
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

        {/* Right Side: Firebase Cloud Sync, Suggestions, Quick Actions */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Firebase / Cloud Sync Status Button */}
          <button
            onClick={onOpenFirebaseSync}
            className={`px-3 py-1.5 rounded-xl border flex items-center gap-1.5 text-xs font-semibold transition-all shadow-xs ${
              isFirebaseConnected 
                ? 'bg-emerald-50 text-emerald-800 border-emerald-200 hover:bg-emerald-100'
                : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
            }`}
            title={isFirebaseConnected ? `Cloud Sync Active (${firebaseProjectId})` : 'Connect Firebase Cloud Firestore'}
          >
            {isFirebaseConnected ? (
              <>
                <CloudCheck className="w-4 h-4 text-emerald-600" />
                <span className="hidden md:inline">Cloud Synced</span>
              </>
            ) : (
              <>
                <Cloud className="w-4 h-4 text-slate-400" />
                <span className="hidden md:inline">Cloud Sync</span>
              </>
            )}
          </button>

          {/* Smart Suggestions & Checklist Trigger */}
          <button
            onClick={onOpenSuggestions}
            className="relative px-3 py-1.5 rounded-xl border border-slate-200 hover:border-brand-300 bg-white text-slate-700 hover:text-brand-900 flex items-center gap-2 text-xs font-semibold shadow-xs transition-colors"
            title="Intelligent Business Suggestions & Onboarding Checklist"
          >
            <Sparkles className="w-4 h-4 text-brand-500" />
            <span className="hidden sm:inline">Suggestions</span>
            <span className="px-1.5 py-0.2 bg-brand-100 text-brand-900 text-[10px] font-bold rounded-full">
              {completedChecklistCount}/{totalChecklistCount}
            </span>
            {activeSuggestions.length > 0 && (
              <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-rose-500 rounded-full animate-pulse" />
            )}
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

          {/* Brand Introduction Link */}
          <Link
            to="/"
            className="p-2 text-slate-400 hover:text-brand-900 hover:bg-slate-100 rounded-xl transition-colors"
            title="View Product Brand Overview"
          >
            <ExternalLink className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </nav>
  );
};
