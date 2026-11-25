import React, { useState } from 'react';
import { RefreshCw } from 'lucide-react';
import { useBusiness } from '../context/BusinessContext';

interface RefreshButtonProps {
  label?: string;
  sectionLabel?: string;
  title?: string;
  compact?: boolean;
  onRefresh?: () => Promise<unknown> | void;
  className?: string;
}

/**
 * In-place refresh button that syncs the current workspace/section without reloading the full page.
 */
export const RefreshButton: React.FC<RefreshButtonProps> = ({
  label = 'Refresh',
  sectionLabel,
  title = 'Refresh latest data in place without reloading the page',
  compact = false,
  onRefresh,
  className = '',
}) => {
  const { isRefreshingWorkspace, refreshWorkspace } = useBusiness();
  const [isLocalRefreshing, setIsLocalRefreshing] = useState(false);
  const busy = isRefreshingWorkspace || isLocalRefreshing;

  const handleClick = async () => {
    if (busy) return;
    setIsLocalRefreshing(true);
    try {
      if (onRefresh) {
        await onRefresh();
      } else {
        await refreshWorkspace({ label: sectionLabel });
      }
    } finally {
      setIsLocalRefreshing(false);
    }
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={busy}
      title={title}
      aria-label={compact ? title : label}
      aria-busy={busy}
      className={`inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 font-semibold text-xs shadow-xs transition-all disabled:opacity-60 cursor-pointer ${
        compact ? 'p-2' : 'px-3.5 py-2'
      } ${className}`}
    >
      <RefreshCw className={`w-3.5 h-3.5 text-brand-600 ${busy ? 'animate-spin' : ''}`} />
      {!compact && <span>{busy ? 'Refreshing...' : label}</span>}
    </button>
  );
};
