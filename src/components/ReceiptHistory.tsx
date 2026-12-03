import React, { useState, useMemo } from 'react';
import { useBusiness } from '../context/BusinessContext';
import { useNavigate } from 'react-router-dom';
import { RefreshButton } from './RefreshButton';
import { ReceiptTemplateType } from '../types';
import { 
  Receipt as ReceiptIcon, 
  Search, 
  Filter, 
  Calendar, 
  Eye, 
  Printer, 
  Download, 
  Share2, 
  Trash2, 
  Plus, 
  DollarSign, 
  ArrowUpDown,
  CheckCircle,
  Clock,
  Pencil,
  Palette,
  X
} from 'lucide-react';

interface ReceiptHistoryProps {
  onOpenReceipt: (id: string) => void;
  onOpenShareModal: (id: string) => void;
}

export const ReceiptHistory: React.FC<ReceiptHistoryProps> = ({
  onOpenReceipt,
  onOpenShareModal,
}) => {
  const navigate = useNavigate();
  const { 
    activeBusiness, 
    receipts, 
    deleteReceipt, 
    updateReceipt,
    markReceiptStatus,
    workspaceBasePath,
    currentUser
  } = useBusiness();
  const canManageReceipts = currentUser?.role !== 'employee';

  const currencySymbol = activeBusiness.currencySymbol || '$';

  // Filters
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('All');
  const [dateFilter, setDateFilter] = useState<'all' | 'today' | '7days' | 'month'>('all');
  const [sortBy, setSortBy] = useState<'newest' | 'oldest' | 'highest' | 'lowest'>('newest');
  const [themeReceiptId, setThemeReceiptId] = useState<string | null>(null);
  const [themeTemplate, setThemeTemplate] = useState<ReceiptTemplateType>('modern-minimalist');
  const [themeAccent, setThemeAccent] = useState('#4F7C82');

  // Filtered and sorted receipts
  const filteredReceipts = useMemo(() => {
    return receipts.filter(r => {
      // Search
      const searchLower = searchTerm.toLowerCase();
      const matchSearch = 
        r.receiptNumber.toLowerCase().includes(searchLower) ||
        r.customerName.toLowerCase().includes(searchLower) ||
        (r.customerPhone && r.customerPhone.includes(searchLower)) ||
        r.items.some(it => it.name.toLowerCase().includes(searchLower));

      if (!matchSearch) return false;

      // Status
      if (statusFilter !== 'All' && r.paymentStatus !== statusFilter) {
        return false;
      }

      // Date filter
      if (dateFilter !== 'all') {
        const receiptDate = new Date(r.date);
        const now = new Date();
        const diffMs = now.getTime() - receiptDate.getTime();
        const diffDays = diffMs / (1000 * 60 * 60 * 24);

        if (dateFilter === 'today' && diffDays > 1) return false;
        if (dateFilter === '7days' && diffDays > 7) return false;
        if (dateFilter === 'month' && diffDays > 30) return false;
      }

      return true;
    }).sort((a, b) => {
      if (sortBy === 'newest') return new Date(b.date).getTime() - new Date(a.date).getTime();
      if (sortBy === 'oldest') return new Date(a.date).getTime() - new Date(b.date).getTime();
      if (sortBy === 'highest') return b.grandTotal - a.grandTotal;
      if (sortBy === 'lowest') return a.grandTotal - b.grandTotal;
      return 0;
    });
  }, [receipts, searchTerm, statusFilter, dateFilter, sortBy]);

  // Aggregate metrics of filtered items
  const filteredTotalAmount = useMemo(() => {
    return filteredReceipts.reduce((sum, r) => sum + r.grandTotal, 0);
  }, [filteredReceipts]);

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-6 text-left">
      {/* Header & Quick Action */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-200">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              Receipt History
            </h1>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-slate-100 text-slate-700">
              {filteredReceipts.length} record{filteredReceipts.length === 1 ? '' : 's'}
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Audit, re-print, and export previous business transactions
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
          <RefreshButton sectionLabel="Receipts" className="py-2.5" />
          <button
            onClick={() => navigate(`${workspaceBasePath}/receipts/new`)}
            className="px-4 py-2.5 bg-brand-900 hover:bg-brand-800 text-white font-bold text-xs sm:text-sm rounded-xl shadow-soft hover:shadow-premium flex items-center gap-2 transition-all"
          >
            <Plus className="w-4 h-4 text-brand-200" />
            <span>New Smart Receipt</span>
          </button>
        </div>
      </div>

      {/* Filter and Search Bar Card */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-soft space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3 items-center">
          {/* Search Input (5 cols) */}
          <div className="lg:col-span-5 relative">
            <input
              type="text"
              placeholder="Search by receipt #, customer name, phone, item..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-4 py-2.5 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-brand-500/30 bg-slate-50 focus:bg-white transition-all"
            />
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
          </div>

          {/* Status Filter (3 cols) */}
          <div className="lg:col-span-3">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full px-3 py-2.5 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-brand-500/30 font-medium bg-white"
            >
              <option value="All">All Payment Statuses</option>
              <option value="Paid">Paid Only</option>
              <option value="Pending">Pending / Unpaid</option>
              <option value="Partially Paid">Partially Paid</option>
              <option value="Cancelled">Cancelled</option>
            </select>
          </div>

          {/* Date Filter (2 cols) */}
          <div className="lg:col-span-2">
            <select
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value as any)}
              className="w-full px-3 py-2.5 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-brand-500/30 font-medium bg-white"
            >
              <option value="all">All Dates</option>
              <option value="today">Today</option>
              <option value="7days">Last 7 Days</option>
              <option value="month">Last 30 Days</option>
            </select>
          </div>

          {/* Sort By (2 cols) */}
          <div className="lg:col-span-2">
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="w-full px-3 py-2.5 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-brand-500/30 font-medium bg-white"
            >
              <option value="newest">Sort: Newest First</option>
              <option value="oldest">Sort: Oldest First</option>
              <option value="highest">Sort: Highest Amount</option>
              <option value="lowest">Sort: Lowest Amount</option>
            </select>
          </div>
        </div>

        {/* Aggregate Filter Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-100 text-xs">
          <div className="text-slate-500">
            Showing <span className="font-bold text-slate-800">{filteredReceipts.length}</span> of {receipts.length} total receipts
          </div>
          <div className="flex items-center gap-2">
            <span className="text-slate-500">Filtered Revenue Sum:</span>
            <span className="font-mono font-bold text-brand-900 text-sm">
              {currencySymbol}{filteredTotalAmount.toFixed(2)}
            </span>
          </div>
        </div>
      </div>

      {/* Receipts Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-soft overflow-hidden">
        {filteredReceipts.length > 0 ? (
          <>
          <div className="hidden overflow-x-auto md:block">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-500 uppercase text-[10px] tracking-wider border-b border-slate-200">
                <tr>
                  <th className="py-3.5 px-4 font-bold">Receipt #</th>
                  <th className="py-3.5 px-4 font-bold">Date & Time</th>
                  <th className="py-3.5 px-4 font-bold">Billed Client</th>
                  <th className="py-3.5 px-4 font-bold">Item Count</th>
                  <th className="py-3.5 px-4 font-bold">Payment</th>
                  <th className="py-3.5 px-4 font-bold">Status</th>
                  <th className="py-3.5 px-4 font-bold text-right">Amount</th>
                  <th className="py-3.5 px-4 font-bold text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredReceipts.map((r) => (
                  <tr key={r.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-4 px-4 font-mono font-bold text-slate-900">
                      {r.receiptNumber}
                    </td>
                    <td className="py-4 px-4 text-slate-600">
                      <div>{new Date(r.date).toLocaleDateString()}</div>
                      <div className="text-[10px] text-slate-400">
                        {new Date(r.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </div>
                    </td>
                    <td className="py-4 px-4">
                      <div className="font-bold text-slate-900">{r.customerName}</div>
                      {r.customerPhone && (
                        <div className="text-[10px] text-slate-400">{r.customerPhone}</div>
                      )}
                    </td>
                    <td className="py-4 px-4 text-slate-600">
                      <span className="font-medium text-slate-800">{r.items.length} items</span>
                      <div className="text-[10px] text-slate-400 truncate max-w-[150px]">
                        {r.items.map(i => i.name).join(', ')}
                      </div>
                    </td>
                    <td className="py-4 px-4 text-slate-600 font-medium">
                      {r.paymentMethod}
                    </td>
                    <td className="py-4 px-4">
                      {canManageReceipts ? <button
                        onClick={() => {
                          const nextStatus = r.paymentStatus === 'Paid' ? 'Pending' : 'Paid';
                          markReceiptStatus(r.id, nextStatus);
                        }}
                        className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border transition-colors ${
                          r.paymentStatus === 'Paid' 
                            ? 'bg-emerald-50 text-emerald-800 border-emerald-200 hover:bg-emerald-100' 
                            : r.paymentStatus === 'Pending'
                            ? 'bg-amber-50 text-amber-800 border-amber-200 hover:bg-amber-100'
                            : 'bg-blue-50 text-blue-800 border-blue-200'
                        }`}
                        title="Click to toggle Paid/Pending"
                      >
                        {r.paymentStatus}
                      </button> : <span className="text-xs text-slate-600">{r.paymentStatus}</span>}
                    </td>
                    <td className="py-4 px-4 text-right font-mono font-bold text-slate-900 text-sm">
                      {currencySymbol}{r.grandTotal.toFixed(2)}
                    </td>
                    <td className="py-4 px-4">
                      <div className="flex items-center justify-center gap-1.5">
                        <button
                          onClick={() => onOpenReceipt(r.id)}
                          className="p-1.5 text-slate-600 hover:text-brand-900 hover:bg-slate-100 rounded-lg transition-colors"
                          title="View & Print"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        {canManageReceipts && <button
                          onClick={() => navigate(`${workspaceBasePath}/receipts/${r.id}/edit`)}
                          className="p-1.5 text-slate-600 hover:text-blue-700 hover:bg-blue-50 rounded-lg transition-colors"
                          title="Edit Receipt"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>}
                        {canManageReceipts && <button
                          onClick={() => {
                            setThemeReceiptId(r.id);
                            setThemeTemplate(r.templateSnapshot || activeBusiness.brandingSettings.template || 'modern-minimalist');
                            setThemeAccent(r.accentColorSnapshot || activeBusiness.brandingSettings.accentColor || '#4F7C82');
                          }}
                          className="p-1.5 text-slate-600 hover:text-violet-700 hover:bg-violet-50 rounded-lg transition-colors"
                          title="Change Receipt Theme"
                        >
                          <Palette className="w-4 h-4" />
                        </button>}
                        <button
                          onClick={() => onOpenShareModal(r.id)}
                          className="p-1.5 text-slate-600 hover:text-emerald-700 hover:bg-emerald-50 rounded-lg transition-colors"
                          title="Share via WhatsApp or Email"
                        >
                          <Share2 className="w-4 h-4" />
                        </button>
                        {canManageReceipts && <button
                          onClick={() => {
                            if (confirm(`Delete receipt #${r.receiptNumber}?`)) {
                              deleteReceipt(r.id);
                            }
                          }}
                          className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                          title="Delete Receipt Record"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="space-y-3 p-3 md:hidden">
            {filteredReceipts.map(r => (
              <article key={r.id} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0"><p className="font-mono text-xs font-bold text-brand-800">{r.receiptNumber}</p><h3 className="mt-1 break-words text-sm font-bold text-slate-900">{r.customerName}</h3><p className="mt-0.5 text-[11px] text-slate-500">{new Date(r.date).toLocaleDateString()} · {r.items.length} item{r.items.length === 1 ? '' : 's'}</p></div>
                  <strong className="shrink-0 font-mono text-sm text-slate-900">{currencySymbol}{r.grandTotal.toFixed(2)}</strong>
                </div>
                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3">
                  <div className="flex items-center gap-2 text-[11px] text-slate-500"><span>{r.paymentMethod}</span><span aria-hidden="true">·</span><button onClick={() => markReceiptStatus(r.id, r.paymentStatus === 'Paid' ? 'Pending' : 'Paid')} aria-label={`Toggle payment status for receipt ${r.receiptNumber}`} className={`rounded-full border px-2 py-1 text-[10px] font-bold ${r.paymentStatus === 'Paid' ? 'border-emerald-200 bg-emerald-50 text-emerald-800' : r.paymentStatus === 'Pending' ? 'border-amber-200 bg-amber-50 text-amber-800' : 'border-blue-200 bg-blue-50 text-blue-800'}`}>{r.paymentStatus}</button></div>
                  <div className="flex items-center gap-2">
                    <button onClick={() => onOpenReceipt(r.id)} aria-label={`View receipt ${r.receiptNumber}`} className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:text-brand-800"><Eye className="h-4 w-4" /></button>
                    {canManageReceipts && <button onClick={() => navigate(`${workspaceBasePath}/receipts/${r.id}/edit`)} aria-label={`Edit receipt ${r.receiptNumber}`} className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:text-blue-700"><Pencil className="h-4 w-4" /></button>}
                    {canManageReceipts && <button onClick={() => { setThemeReceiptId(r.id); setThemeTemplate(r.templateSnapshot || activeBusiness.brandingSettings.template || 'modern-minimalist'); setThemeAccent(r.accentColorSnapshot || activeBusiness.brandingSettings.accentColor || '#4F7C82'); }} aria-label={`Change theme for receipt ${r.receiptNumber}`} className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:text-violet-700"><Palette className="h-4 w-4" /></button>}
                    <button onClick={() => onOpenShareModal(r.id)} aria-label={`Share receipt ${r.receiptNumber}`} className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:text-emerald-700"><Share2 className="h-4 w-4" /></button>
                    {canManageReceipts && <button onClick={() => { if (confirm(`Delete receipt #${r.receiptNumber}?`)) deleteReceipt(r.id); }} aria-label={`Delete receipt ${r.receiptNumber}`} className="rounded-lg border border-rose-200 p-2 text-rose-600"><Trash2 className="h-4 w-4" /></button>}
                  </div>
                </div>
              </article>
            ))}
          </div>
          </>
        ) : (
          <div className="p-12 text-center space-y-3">
            <ReceiptIcon className="w-12 h-12 text-slate-300 mx-auto" />
            <h4 className="text-base font-bold text-slate-800">No Receipts Match Your Filter</h4>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">
              Try adjusting your search query, status filters, or date range to find past transactions.
            </p>
            <button
              onClick={() => {
                setSearchTerm('');
                setStatusFilter('All');
                setDateFilter('all');
              }}
              className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold"
            >
              Reset Filters
            </button>
          </div>
        )}
      </div>

      {themeReceiptId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-sm">
          <div role="dialog" aria-modal="true" aria-label="Change receipt theme" className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-5 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h2 className="text-base font-bold text-slate-900">Change Receipt Theme</h2>
                <p className="mt-0.5 text-xs text-slate-500">Choose a template and accent color.</p>
              </div>
              <button onClick={() => setThemeReceiptId(null)} className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700" aria-label="Close theme settings">
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 space-y-4">
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
                {[
                  ['modern-minimalist', 'Modern'],
                  ['corporate-executive', 'Corporate'],
                  ['thermal-pos', 'Thermal'],
                  ['boutique-elegance', 'Boutique'],
                  ['industrial-blueprint', 'Industrial'],
                ].map(([id, name]) => (
                  <button
                    key={id}
                    onClick={() => setThemeTemplate(id as ReceiptTemplateType)}
                    className={`rounded-xl border px-2 py-2.5 text-[11px] font-bold ${themeTemplate === id ? 'border-brand-900 bg-brand-900 text-white' : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'}`}
                  >
                    {name}
                  </button>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3">
                <span className="text-xs font-bold text-slate-600">Accent:</span>
                {['#4F7C82', '#0B2E33', '#2563EB', '#059669', '#DC2626', '#7C3AED'].map(color => (
                  <button
                    key={color}
                    onClick={() => setThemeAccent(color)}
                    className={`h-7 w-7 rounded-full ${themeAccent === color ? 'ring-2 ring-slate-500 ring-offset-2' : ''}`}
                    style={{ backgroundColor: color }}
                    aria-label={`Use accent ${color}`}
                  />
                ))}
                <input
                  type="color"
                  value={themeAccent}
                  onChange={(e) => setThemeAccent(e.target.value)}
                  className="h-8 w-12 cursor-pointer rounded border border-slate-300 bg-white p-1"
                  aria-label="Custom accent color"
                />
              </div>
            </div>

            <div className="mt-5 flex justify-end gap-2">
              <button onClick={() => setThemeReceiptId(null)} className="rounded-xl px-4 py-2.5 text-xs font-bold text-slate-600 hover:bg-slate-100">Cancel</button>
              <button
                onClick={() => {
                  updateReceipt(themeReceiptId, {
                    templateSnapshot: themeTemplate,
                    accentColorSnapshot: themeAccent,
                  });
                  setThemeReceiptId(null);
                }}
                className="rounded-xl bg-brand-900 px-4 py-2.5 text-xs font-bold text-white hover:bg-brand-800"
              >
                Save Theme
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
