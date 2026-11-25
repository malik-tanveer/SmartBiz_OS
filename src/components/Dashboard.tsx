import React, { useMemo, useState } from 'react';
import { useBusiness } from '../context/BusinessContext';
import { useNavigate } from 'react-router-dom';
import { 
  DollarSign, 
  Receipt as ReceiptIcon, 
  Package, 
  Users, 
  TrendingUp, 
  AlertTriangle, 
  Plus, 
  ArrowUpRight, 
  Printer, 
  Eye, 
  Sparkles, 
  CheckCircle2, 
  X,
  CreditCard,
  Clock,
  Layers
} from 'lucide-react';
import { LazyChart } from './LazyChart';
import { RefreshButton } from './RefreshButton';

interface DashboardProps {
  onOpenReceipt: (id: string) => void;
  onOpenSuggestions: () => void;
}

export const Dashboard: React.FC<DashboardProps> = ({ 
  onOpenReceipt,
  onOpenSuggestions 
}) => {
  const navigate = useNavigate();
  const [salesChartType, setSalesChartType] = useState<'line' | 'bar'>('line');
  const [salesRange, setSalesRange] = useState(14);
  const { 
    activeBusiness, 
    receipts, 
    products, 
    customers, 
    suggestions,
    dismissSuggestion,
    completedChecklistCount,
    totalChecklistCount,
    workspaceBasePath
  } = useBusiness();

  const currencySymbol = activeBusiness.currencySymbol || '$';

  // Real-time calculations derived from actual business data
  const totalSales = useMemo(() => {
    return receipts
      .filter(r => r.paymentStatus === 'Paid' || r.paymentStatus === 'Partially Paid')
      .reduce((sum, r) => sum + r.amountPaid, 0);
  }, [receipts]);

  const totalOutstanding = useMemo(() => {
    return receipts
      .filter(r => r.paymentStatus === 'Pending' || r.paymentStatus === 'Partially Paid')
      .reduce((sum, r) => sum + r.balanceDue, 0);
  }, [receipts]);

  const averageOrderValue = useMemo(() => {
    if (receipts.length === 0) return 0;
    const gross = receipts.reduce((sum, r) => sum + r.grandTotal, 0);
    return gross / receipts.length;
  }, [receipts]);

  const lowStockProducts = useMemo(() => {
    return products.filter(p => p.type === 'physical' && p.stock <= p.lowStockThreshold);
  }, [products]);

  // Product popularity calculation
  const topProducts = useMemo(() => {
    const counts: { [name: string]: { name: string; qty: number; revenue: number; category: string } } = {};
    receipts.forEach(r => {
      r.items.forEach(item => {
        if (!counts[item.name]) {
          const match = products.find(p => p.name === item.name);
          counts[item.name] = {
            name: item.name,
            qty: 0,
            revenue: 0,
            category: match?.category || 'General'
          };
        }
        counts[item.name].qty += item.quantity;
        counts[item.name].revenue += item.total;
      });
    });
    return Object.values(counts)
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 4);
  }, [receipts, products]);

  // Category revenue distribution
  const categoryRevenue = useMemo(() => {
    const catMap: { [cat: string]: number } = {};
    let totalRev = 0;
    receipts.forEach(r => {
      r.items.forEach(item => {
        const prod = products.find(p => p.name === item.name);
        const cat = prod?.category || activeBusiness.category || 'General';
        catMap[cat] = (catMap[cat] || 0) + item.total;
        totalRev += item.total;
      });
    });
    return Object.entries(catMap).map(([name, amount]) => ({
      name,
      amount,
      percentage: totalRev > 0 ? Math.round((amount / totalRev) * 100) : 0
    })).sort((a, b) => b.amount - a.amount).slice(0, 4);
  }, [receipts, products, activeBusiness]);

  // Aggregate actual receipt collections by date instead of showing simulated values.
  const trendData = useMemo(() => {
    const today = new Date();
    return Array.from({ length: salesRange }, (_, index) => {
      const date = new Date(today);
      date.setHours(0, 0, 0, 0);
      date.setDate(today.getDate() - (salesRange - 1 - index));
      const key = date.toDateString();
      const dayReceipts = receipts.filter(receipt => new Date(receipt.date).toDateString() === key);
      const gross = dayReceipts.reduce((sum, receipt) => sum + receipt.grandTotal, 0);
      const paid = dayReceipts.reduce((sum, receipt) => {
        return sum + receipt.amountPaid;
      }, 0);
      return { day: date.toLocaleDateString(undefined, { day: 'numeric', month: 'short' }), gross, paid };
    });
  }, [receipts, salesRange]);
  const salesChartData = {
    labels: trendData.map(day => day.day),
    datasets: [
      { label: 'Gross sales', data: trendData.map(day => day.gross), borderColor: '#0b2e33', backgroundColor: salesChartType === 'line' ? 'rgba(79,124,130,.15)' : '#4f7c82', fill: salesChartType === 'line', tension: .35, borderRadius: 5 },
      { label: 'Collected', data: trendData.map(day => day.paid), borderColor: '#14b8a6', backgroundColor: salesChartType === 'line' ? 'rgba(20,184,166,.12)' : '#14b8a6', fill: salesChartType === 'line', tension: .35, borderRadius: 5 }
    ]
  };
  const salesChartOptions = { responsive: true, maintainAspectRatio: false, plugins: { legend: { position: 'bottom' as const }, tooltip: { callbacks: { label: (item: any) => `${item.dataset.label}: ${currencySymbol}${Number(item.raw || 0).toFixed(2)}` } } }, scales: { x: { grid: { display: false } }, y: { beginAtZero: true, grid: { color: 'rgba(148,163,184,.18)' } } } };

  // Active suggestions (not dismissed)
  const activeSuggestions = suggestions.filter(s => !s.isDismissed).slice(0, 2);

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-6 max-w-7xl mx-auto text-left bg-slate-50/70 min-h-full">
      {/* Top Welcome & Quick Actions */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-950 via-brand-900 to-brand-800 px-5 py-6 sm:px-8 sm:py-8 shadow-premium">
        <div className="absolute -right-10 -top-20 h-64 w-64 rounded-full border-[34px] border-white/5" />
        <div className="absolute right-24 -bottom-28 h-56 w-56 rounded-full bg-teal-300/10 blur-2xl" />
        <div className="relative flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.16em] text-teal-100 ring-1 ring-white/15">
              <Sparkles className="w-3 h-3" /> Business overview
            </span>
            <h1 className="mt-3 text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
              Your business at a glance
            </h1>
            <p className="text-sm text-slate-300 mt-1">
              A live snapshot of <span className="font-semibold text-white">{activeBusiness.name}</span>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
          <RefreshButton sectionLabel="Dashboard" />
          <button
            onClick={() => navigate(`${workspaceBasePath}/products`)}
            className="px-3.5 py-2.5 text-xs font-semibold rounded-xl border border-white/20 bg-white/10 hover:bg-white/15 text-white flex items-center gap-1.5 transition-colors"
          >
            <Package className="w-3.5 h-3.5 text-teal-200" />
            <span>Manage Products</span>
          </button>
          <button
            onClick={() => navigate(`${workspaceBasePath}/receipts/new`)}
            className="px-4 py-2.5 text-xs font-bold rounded-xl bg-white hover:bg-teal-50 text-brand-900 flex items-center gap-2 shadow-soft transition-all"
          >
            <Plus className="w-4 h-4" />
            <span>New receipt</span>
          </button>
          </div>
        </div>
      </div>

      {/* Intelligent Business Suggestions Alert (Section 9) */}
      {activeSuggestions.length > 0 && (
        <div className="space-y-3">
          {activeSuggestions.map((sug) => (
            <div
              key={sug.id}
              className="bg-gradient-to-r from-brand-50 via-white to-brand-50/30 border border-brand-200 p-4 rounded-2xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-xs animate-in fade-in"
            >
              <div className="flex items-start gap-3">
                <div className="p-2 rounded-xl bg-brand-100 text-brand-900 shrink-0">
                  <Sparkles className="w-5 h-5 text-brand-600" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-brand-900">{sug.title}</span>
                    <span className="text-[10px] uppercase font-bold px-1.5 py-0.2 bg-brand-200/60 text-brand-900 rounded">
                      Smart Tip
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">
                    {sug.description}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 self-end sm:self-auto shrink-0">
                <button
                  onClick={() => {
                    if (sug.actionType === 'add-product') navigate(`${workspaceBasePath}/products`);
                    else if (sug.actionType === 'add-customer') navigate(`${workspaceBasePath}/customers`);
                    else if (sug.actionType === 'create-receipt') navigate(`${workspaceBasePath}/receipts/new`);
                    else if (sug.actionType === 'customize-receipt') navigate(`${workspaceBasePath}/settings`);
                    else navigate(`${workspaceBasePath}/settings`);
                  }}
                  className="px-3 py-1.5 text-xs font-bold text-white bg-brand-900 hover:bg-brand-800 rounded-xl transition-colors"
                >
                  Take Action
                </button>
                <button
                  onClick={() => dismissSuggestion(sug.id)}
                  className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg"
                  title="Dismiss recommendation"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* KPI Metric Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {/* Total Sales */}
        <div className="group bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm hover:shadow-lg hover:-translate-y-0.5 transition-all space-y-4">
          <div className="flex justify-between items-start">
            <span className="text-[11px] font-bold uppercase tracking-[0.12em] text-slate-500">Total Revenue</span>
            <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center ring-1 ring-emerald-100">
              <DollarSign className="w-5 h-5" />
            </div>
          </div>
          <div>
            <div className="text-2xl sm:text-3xl font-mono font-extrabold text-slate-900 tracking-tight">
              {currencySymbol}{totalSales.toFixed(2)}
            </div>
            <div className="flex items-center gap-1.5 mt-2 text-[11px] text-emerald-700 font-semibold">
              <TrendingUp className="w-3.5 h-3.5" />
              <span>Cash collected to date</span>
            </div>
          </div>
        </div>

        {/* Total Receipts */}
        <div className="group bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm hover:shadow-lg hover:-translate-y-0.5 transition-all space-y-4">
          <div className="flex justify-between items-start">
            <span className="text-[11px] font-bold uppercase tracking-[0.12em] text-slate-500">Total Receipts</span>
            <div className="w-10 h-10 rounded-xl bg-brand-50 text-brand-700 flex items-center justify-center ring-1 ring-brand-100">
              <ReceiptIcon className="w-5 h-5" />
            </div>
          </div>
          <div>
            <div className="text-2xl sm:text-3xl font-mono font-extrabold text-slate-900 tracking-tight">
              {receipts.length}
            </div>
            <div className="flex items-center gap-1.5 mt-2 text-[11px] text-slate-500">
              <span className="font-semibold text-slate-700">
                {receipts.filter(r => r.paymentStatus === 'Paid').length} Paid
              </span>
              <span>•</span>
              <span className="text-amber-600 font-semibold">
                {receipts.filter(r => r.paymentStatus === 'Pending').length} Pending
              </span>
            </div>
          </div>
        </div>

        {/* Total Products */}
        <div className="group bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm hover:shadow-lg hover:-translate-y-0.5 transition-all space-y-4">
          <div className="flex justify-between items-start">
            <span className="text-[11px] font-bold uppercase tracking-[0.12em] text-slate-500">Product Catalog</span>
            <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-700 flex items-center justify-center ring-1 ring-blue-100">
              <Package className="w-5 h-5" />
            </div>
          </div>
          <div>
            <div className="text-2xl sm:text-3xl font-mono font-extrabold text-slate-900 tracking-tight">
              {products.length}
            </div>
            <div className="flex items-center gap-1.5 mt-1 text-[11px]">
              {lowStockProducts.length > 0 ? (
                <span className="text-rose-600 font-semibold flex items-center gap-1">
                  <AlertTriangle className="w-3 h-3" />
                  {lowStockProducts.length} low stock alert
                </span>
              ) : (
                <span className="text-emerald-600 font-semibold flex items-center gap-1">
                  <CheckCircle2 className="w-3 h-3" />
                  All items stocked
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Total Customers & Average Ticket */}
        <div className="group bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm hover:shadow-lg hover:-translate-y-0.5 transition-all space-y-4">
          <div className="flex justify-between items-start">
            <span className="text-[11px] font-bold uppercase tracking-[0.12em] text-slate-500">Client Directory</span>
            <div className="w-10 h-10 rounded-xl bg-purple-50 text-purple-700 flex items-center justify-center ring-1 ring-purple-100">
              <Users className="w-5 h-5" />
            </div>
          </div>
          <div>
            <div className="text-2xl sm:text-3xl font-mono font-extrabold text-slate-900 tracking-tight">
              {customers.length}
            </div>
            <div className="text-[11px] text-slate-500 mt-1">
              Avg. Ticket: <span className="font-mono font-bold text-slate-800">{currencySymbol}{averageOrderValue.toFixed(2)}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Outstanding Collections Warning (if any) */}
      {totalOutstanding > 0 && (
        <div className="bg-amber-50/70 border border-amber-200 p-4 rounded-2xl flex items-center justify-between text-xs">
          <div className="flex items-center gap-3">
            <Clock className="w-5 h-5 text-amber-600 shrink-0" />
            <div>
              <span className="font-bold text-amber-900">
                Outstanding Balance Collection Alert:
              </span>
              <span className="text-amber-800 ml-1.5">
                {currencySymbol}{totalOutstanding.toFixed(2)} across {receipts.filter(r => r.balanceDue > 0).length} unpaid receipt(s).
              </span>
            </div>
          </div>
          <button
            onClick={() => navigate(`${workspaceBasePath}/receipts`)}
            className="px-3 py-1 bg-amber-600 hover:bg-amber-700 text-white font-bold rounded-lg text-xs"
          >
            Review Invoices
          </button>
        </div>
      )}

      {/* Main Charts & Analytics Section */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Sales Trend Chart (7 cols) */}
        <div className="lg:col-span-7 bg-white p-5 sm:p-6 rounded-2xl border border-slate-200/80 shadow-sm space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-base font-bold text-slate-900">Sales performance</h3>
              <p className="text-xs text-slate-500">Actual gross sales and collected amounts</p>
            </div>
            <div className="flex gap-2">
              <select aria-label="Sales chart type" value={salesChartType} onChange={event => setSalesChartType(event.target.value as 'line' | 'bar')} className="rounded-lg border border-slate-300 px-2 py-1.5 text-xs"><option value="line">Line</option><option value="bar">Bar</option></select>
              <select aria-label="Sales date range" value={salesRange} onChange={event => setSalesRange(Number(event.target.value))} className="rounded-lg border border-slate-300 px-2 py-1.5 text-xs"><option value={7}>7 days</option><option value={14}>14 days</option><option value={30}>30 days</option><option value={90}>90 days</option></select>
            </div>
          </div>

          <div className="h-56"><LazyChart type={salesChartType} data={salesChartData} options={salesChartOptions} /></div>
          {!receipts.length && <p className="text-center text-xs text-slate-500">Create receipts to populate your sales chart.</p>}

          <div className="grid grid-cols-3 gap-4 pt-2 border-t border-slate-100 text-center text-xs">
            <div>
              <span className="text-[10px] text-slate-400 block font-semibold">Total Revenue</span>
              <span className="font-mono font-bold text-slate-900">{currencySymbol}{totalSales.toFixed(2)}</span>
            </div>
            <div>
              <span className="text-[10px] text-slate-400 block font-semibold">Avg Ticket</span>
              <span className="font-mono font-bold text-slate-900">{currencySymbol}{averageOrderValue.toFixed(2)}</span>
            </div>
            <div>
              <span className="text-[10px] text-slate-400 block font-semibold">Receipts Issued</span>
              <span className="font-mono font-bold text-slate-900">{receipts.length}</span>
            </div>
          </div>
        </div>

        {/* Category Breakdown & Best Sellers (5 cols) */}
        <div className="lg:col-span-5 bg-white p-5 sm:p-6 rounded-2xl border border-slate-200/80 shadow-sm space-y-6">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-slate-900">Revenue by Category</h3>
            <Layers className="w-4 h-4 text-slate-400" />
          </div>

          {categoryRevenue.length > 0 ? (
            <div className="space-y-4">
              {categoryRevenue.map((cat, idx) => (
                <div key={idx} className="space-y-1.5 text-xs">
                  <div className="flex justify-between font-semibold">
                    <span className="text-slate-700">{cat.name}</span>
                    <span className="font-mono text-slate-900">{currencySymbol}{cat.amount.toFixed(2)} ({cat.percentage}%)</span>
                  </div>
                  <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                    <div 
                      className="bg-brand-500 h-full rounded-full transition-all duration-500"
                      style={{ width: `${Math.max(5, cat.percentage)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="p-6 text-center text-slate-400 text-xs bg-slate-50 rounded-xl">
              Create your first receipt to generate category breakdown metrics.
            </div>
          )}

          {/* Top Selling Products */}
          <div className="pt-4 border-t border-slate-100">
            <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-3">
              Popular Items
            </h4>
            <div className="space-y-2">
              {topProducts.length > 0 ? (
                topProducts.map((p, idx) => (
                  <div key={idx} className="flex justify-between items-center text-xs p-2 rounded-xl bg-slate-50 border border-slate-100">
                    <div className="truncate mr-2">
                      <span className="font-bold text-slate-800 block truncate">{p.name}</span>
                      <span className="text-[10px] text-slate-400">{p.qty} sold • {p.category}</span>
                    </div>
                    <span className="font-mono font-bold text-slate-900 shrink-0">
                      {currencySymbol}{p.revenue.toFixed(2)}
                    </span>
                  </div>
                ))
              ) : (
                <p className="text-xs text-slate-400 italic">No sales recorded yet.</p>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Recent Receipts Table */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
        <div className="p-5 sm:px-6 border-b border-slate-100 flex items-center justify-between">
          <div>
            <h3 className="text-base font-bold text-slate-900">Recent Receipts</h3>
            <p className="text-xs text-slate-500">Latest customer transactions and payment statuses</p>
          </div>
          <button
            onClick={() => navigate(`${workspaceBasePath}/receipts`)}
            className="text-xs font-bold text-brand-600 hover:text-brand-900 flex items-center gap-1"
          >
            <span>View All ({receipts.length})</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {receipts.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50/80 text-slate-500 uppercase text-[10px] tracking-wider border-b border-slate-100">
                <tr>
                  <th className="py-3 px-4 font-bold">Receipt #</th>
                  <th className="py-3 px-4 font-bold">Date</th>
                  <th className="py-3 px-4 font-bold">Customer</th>
                  <th className="py-3 px-4 font-bold">Method</th>
                  <th className="py-3 px-4 font-bold">Status</th>
                  <th className="py-3 px-4 font-bold text-right">Total</th>
                  <th className="py-3 px-4 font-bold text-center">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {receipts.slice(0, 5).map((r) => (
                  <tr key={r.id} className="hover:bg-brand-50/30 transition-colors">
                    <td className="py-3.5 px-4 font-mono font-bold text-slate-900">
                      {r.receiptNumber}
                    </td>
                    <td className="py-3.5 px-4 text-slate-500">
                      {new Date(r.date).toLocaleDateString()}
                    </td>
                    <td className="py-3.5 px-4 font-medium text-slate-800">
                      {r.customerName}
                    </td>
                    <td className="py-3.5 px-4 text-slate-600">
                      {r.paymentMethod}
                    </td>
                    <td className="py-3.5 px-4">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        r.paymentStatus === 'Paid' 
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' 
                          : 'bg-amber-50 text-amber-700 border border-amber-200'
                      }`}>
                        {r.paymentStatus}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono font-bold text-slate-900">
                      {currencySymbol}{r.grandTotal.toFixed(2)}
                    </td>
                    <td className="py-3.5 px-4 text-center">
                      <button
                        onClick={() => onOpenReceipt(r.id)}
                        className="px-2.5 py-1 text-slate-700 hover:text-brand-900 bg-slate-100 hover:bg-slate-200 rounded-lg text-xs font-semibold inline-flex items-center gap-1 transition-colors"
                        title="View / Print Receipt"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>View</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="p-8 text-center space-y-3">
            <ReceiptIcon className="w-10 h-10 text-slate-300 mx-auto" />
            <h4 className="text-sm font-bold text-slate-700">No Receipts Created Yet</h4>
            <p className="text-xs text-slate-400 max-w-sm mx-auto">
              Start generating receipts for your customers. All sales figures and analytics will update dynamically.
            </p>
            <button
              onClick={() => navigate(`${workspaceBasePath}/receipts/new`)}
              className="px-4 py-2 bg-brand-900 text-white font-bold text-xs rounded-xl"
            >
              Generate First Receipt
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
