import React, { useEffect, useRef, useState } from 'react';
import { useEscapeKey } from '../hooks/useEscapeKey';
import { useDialogFocus } from '../hooks/useDialogFocus';
import { useBusiness } from '../context/BusinessContext';
import { NavLink, Link } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Receipt as ReceiptIcon, 
  PlusCircle, 
  Package, 
  Users, 
  Palette, 
  BarChart3, 
  Settings, 
  Sparkles, 
  X,
  Menu,
  PanelLeftClose,
  CloudCheck,
  Cloud,
  RefreshCw
} from 'lucide-react';

interface SidebarProps {
  mobileOpen: boolean;
  onCloseMobile: () => void;
  onOpenSuggestions: () => void;
  onOpenFirebaseSync?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ 
  mobileOpen, 
  onCloseMobile,
  onOpenSuggestions,
  onOpenFirebaseSync 
}) => {
  const { 
    receipts, 
    products, 
    activeBusiness,
    completedChecklistCount,
    totalChecklistCount,
    isFirebaseConnected,
    firebaseProjectId,
    workspaceBasePath,
    isDemoMode,
    pendingCloudWriteCount,
    isSyncingCloudWrites,
    retryCloudWrites,
    currentUser
  } = useBusiness();
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isLocallyMobileOpen, setIsLocallyMobileOpen] = useState(false);
  const isMobileDrawerOpen = mobileOpen || isLocallyMobileOpen;
  const closeMobileDrawer = () => {
    setIsLocallyMobileOpen(false);
    onCloseMobile();
  };
  useEscapeKey(isMobileDrawerOpen, closeMobileDrawer);
  const mobileDrawerRef = useRef<HTMLDivElement>(null);
  useDialogFocus(isMobileDrawerOpen, mobileDrawerRef);
  const [isOnline, setIsOnline] = useState(() => navigator.onLine);
  useEffect(() => {
    const updateOnline = () => setIsOnline(navigator.onLine);
    window.addEventListener('online', updateOnline);
    window.addEventListener('offline', updateOnline);
    return () => {
      window.removeEventListener('online', updateOnline);
      window.removeEventListener('offline', updateOnline);
    };
  }, []);

  const pendingReceiptsCount = receipts.filter(r => r.paymentStatus === 'Pending').length;
  const lowStockCount = products.filter(p => p.type === 'physical' && p.stock <= p.lowStockThreshold).length;

  const navItems = [
    {
      to: workspaceBasePath,
      end: true,
      label: 'Dashboard',
      icon: <LayoutDashboard className="w-4 h-4" />
    },
    {
      to: `${workspaceBasePath}/receipts`,
      end: true,
      label: 'Receipt History',
      icon: <ReceiptIcon className="w-4 h-4" />,
      badge: pendingReceiptsCount > 0 ? pendingReceiptsCount : undefined,
      badgeColor: 'bg-amber-100 text-amber-800'
    },
    {
      to: `${workspaceBasePath}/receipts/new`,
      end: true,
      label: 'Create Receipt',
      icon: <PlusCircle className="w-4 h-4" />
    },
    {
      to: `${workspaceBasePath}/products`,
      end: true,
      label: 'Products & Services',
      icon: <Package className="w-4 h-4" />,
      badge: lowStockCount > 0 ? `${lowStockCount} low` : undefined,
      badgeColor: 'bg-rose-100 text-rose-800'
    },
    {
      to: `${workspaceBasePath}/customers`,
      end: true,
      label: 'Customer Directory',
      icon: <Users className="w-4 h-4" />
    },
    {
      to: `${workspaceBasePath}/analytics`,
      end: true,
      label: 'Business Analytics',
      icon: <BarChart3 className="w-4 h-4" />
    },
    {
      to: `${workspaceBasePath}/settings`,
      end: true,
      label: 'Settings',
      icon: <Settings className="w-4 h-4" />
    }
  ].filter(item => item.label !== 'Settings' || currentUser?.role === 'owner');

  const sidebarContent = (
    <div className={`h-full flex flex-col justify-between ${isCollapsed ? 'p-2' : 'p-4'} bg-white border-r border-slate-200 transition-[padding] duration-300`}>
      {/* Top Nav Links */}
      <div className="space-y-6">
        <div className="hidden lg:flex justify-end">
          <button
            type="button"
            onClick={() => setIsCollapsed(value => !value)}
            className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 hover:text-brand-900 transition-colors"
            aria-label={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            title={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            <PanelLeftClose className={`w-4 h-4 transition-transform duration-300 ${isCollapsed ? 'rotate-180' : ''}`} />
          </button>
        </div>
        {/* Mobile Header */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-100 lg:hidden">
          <Link to="/" onClick={closeMobileDrawer} className="flex items-center gap-2">
            <img src="/brand-logo.jpg" alt="" className="w-7 h-7 rounded-lg" />
            <span className="font-extrabold text-sm text-brand-900">SmartBiz OS</span>
          </Link>
          <button 
            onClick={closeMobileDrawer}
            className="p-1 text-slate-400 hover:text-slate-600 rounded-lg"
            aria-label="Close workspace navigation"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Workspace Card Mini */}
        <div className={`p-3 bg-brand-50/60 rounded-2xl border border-brand-100/80 ${isCollapsed ? 'lg:p-1.5 lg:flex lg:justify-center' : ''}`}>
          <div className={`flex items-center gap-2.5 ${isCollapsed ? 'lg:justify-center' : ''}`}>
            <div className="w-8 h-8 rounded-xl bg-brand-900 text-white flex items-center justify-center font-bold text-xs shadow-xs shrink-0 overflow-hidden">
              {activeBusiness.logoUrl ? (
                <img src={activeBusiness.logoUrl} alt="" className="w-full h-full object-contain bg-white" />
              ) : (
                activeBusiness.name.charAt(0)
              )}
            </div>
            <div className={`truncate ${isCollapsed ? 'lg:hidden' : ''}`}>
              <span className="text-xs font-bold text-slate-900 block truncate">
                {activeBusiness.name}
              </span>
              <span className="text-[10px] text-slate-500 block truncate">
                {activeBusiness.currency} ({activeBusiness.currencySymbol}) &bull; {activeBusiness.category}
              </span>
            </div>
          </div>
        </div>

        {/* Navigation list */}
        <div className="space-y-1">
          <div className={`px-3 pb-1 ${isCollapsed ? 'lg:hidden' : ''}`}>
            <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400">
              Operations & Sales
            </span>
          </div>
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={closeMobileDrawer}
              className={({ isActive }) =>
                `w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-semibold transition-all ${isCollapsed ? 'lg:justify-center lg:px-2' : ''} ${
                  isActive
                    ? 'bg-brand-900 text-white shadow-soft font-bold'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <div className={`flex items-center gap-2.5 ${isCollapsed ? 'lg:justify-center' : ''}`}>
                    <span className={isActive ? 'text-brand-200' : 'text-slate-400'}>
                      {item.icon}
                    </span>
                    <span className={isCollapsed ? 'lg:hidden' : ''}>{item.label}</span>
                  </div>
                  {item.badge && !isCollapsed && (
                    <span className={`px-2 py-0.5 text-[10px] font-bold rounded-full ${
                      isActive ? 'bg-white/20 text-white' : item.badgeColor
                    }`}>
                      {item.badge}
                    </span>
                  )}
                </>
              )}
            </NavLink>
          ))}
        </div>
      </div>

      {/* Bottom Checklist & Intelligence Widget */}
      <div className={`space-y-3 pt-4 border-t border-slate-100 ${isCollapsed ? 'lg:hidden' : ''}`}>
        <button
          onClick={onOpenSuggestions}
          className="w-full p-3 bg-gradient-to-br from-brand-50 to-slate-50 border border-brand-200 rounded-2xl text-left hover:border-brand-400 transition-all group"
        >
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-xs font-bold text-brand-900 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-brand-500" />
              <span>Smart Onboarding</span>
            </span>
            <span className="text-[10px] font-bold text-brand-700">
              {Math.round((completedChecklistCount / totalChecklistCount) * 100)}%
            </span>
          </div>
          <div className="w-full bg-slate-200 h-1.5 rounded-full overflow-hidden mb-2">
            <div 
              className="bg-brand-500 h-full rounded-full transition-all duration-500"
              style={{ width: `${(completedChecklistCount / totalChecklistCount) * 100}%` }}
            />
          </div>
          <p className="text-[10px] text-slate-500 leading-tight group-hover:text-slate-700">
            {completedChecklistCount === totalChecklistCount 
              ? '✨ Workspace setup 100% complete!' 
              : `${totalChecklistCount - completedChecklistCount} recommended setup tasks remaining`}
          </p>
        </button>

        {/* Cloud sync state */}
        <div role="status" aria-live="polite" className="rounded-xl border border-slate-200 bg-slate-50 p-2.5">
          <div className="flex items-center gap-2">
            {isSyncingCloudWrites ? <RefreshCw className="h-3.5 w-3.5 animate-spin text-brand-600" /> : pendingCloudWriteCount || !isOnline ? <Cloud className="h-3.5 w-3.5 text-amber-600" /> : <CloudCheck className="h-3.5 w-3.5 text-emerald-600" />}
            <span className="min-w-0 flex-1 text-[10px] font-semibold text-slate-600">
              {isDemoMode ? 'Demo · changes are temporary' : !isOnline ? 'Offline · changes will queue' : isSyncingCloudWrites ? 'Syncing changes…' : pendingCloudWriteCount ? `${pendingCloudWriteCount} change${pendingCloudWriteCount === 1 ? '' : 's'} waiting to sync` : isFirebaseConnected ? 'All changes synced' : 'Cloud connection unavailable'}
            </span>
            {pendingCloudWriteCount > 0 && !isDemoMode && (
              <button type="button" onClick={() => void retryCloudWrites()} disabled={isSyncingCloudWrites} className="inline-flex items-center gap-1 rounded-lg px-1.5 py-1 text-[10px] font-bold text-brand-700 hover:bg-brand-50 disabled:opacity-50" aria-label="Retry pending cloud sync">
                <RefreshCw className="h-3 w-3" />Retry
              </button>
            )}
          </div>
        </div>

        <div className="flex justify-between items-center text-[10px] text-slate-400 px-1 pt-1 border-t border-slate-100">
          <Link 
            to="/help"
            className="text-slate-500 hover:text-brand-900 font-semibold"
          >
            Help Center
          </Link>
          <span>&bull;</span>
          <Link 
            to="/contact"
            className="text-slate-500 hover:text-brand-900 font-semibold"
          >
            Support
          </Link>
          <span>&bull;</span>
          <Link 
            to="/about"
            className="text-brand-600 hover:text-brand-800 font-semibold"
          >
            About Us
          </Link>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Persistent Sidebar */}
      <aside className={`hidden lg:block ${isCollapsed ? 'w-[4.5rem]' : 'w-64'} shrink-0 h-[calc(100vh-4rem)] sticky top-16 no-print transition-[width] duration-300 ease-in-out overflow-hidden`}>
        {sidebarContent}
      </aside>

      {/* Mobile Drawer Overlay */}
      {!isMobileDrawerOpen && (
        <button
          type="button"
          onClick={() => setIsLocallyMobileOpen(true)}
          className="fixed left-3 top-20 z-40 lg:hidden inline-flex items-center gap-2 rounded-xl bg-brand-900 px-3 py-2.5 text-xs font-semibold text-white shadow-lg transition-transform hover:scale-105"
          aria-label="Open workspace navigation"
        >
          <Menu className="h-4 w-4" /> Menu
        </button>
      )}
      {isMobileDrawerOpen && (
        <div ref={mobileDrawerRef} role="dialog" aria-modal="true" aria-label="Workspace navigation" tabIndex={-1} className="fixed inset-0 z-50 lg:hidden flex">
          <div 
            className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs animate-in fade-in duration-200" 
            onClick={closeMobileDrawer}
          />
          <div className="relative w-72 max-w-[85vw] h-full shadow-2xl z-10 animate-in slide-in-from-left duration-300">
            {sidebarContent}
          </div>
        </div>
      )}
    </>
  );
};
