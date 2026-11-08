import React, { useMemo } from 'react';
import { useBusiness } from '../context/BusinessContext';
import { 
  BarChart3, 
  TrendingUp, 
  DollarSign, 
  CreditCard, 
  PieChart, 
  Award, 
  ArrowUpRight, 
  Printer, 
  Users, 
  Package, 
  Receipt as ReceiptIcon 
} from 'lucide-react';

export const AnalyticsView: React.FC = () => {
  const { activeBusiness, receipts, products, customers } = useBusiness();
  const currencySymbol = activeBusiness.currencySymbol || '$';

  // Gross sales
  const grossSales = useMemo(() => {
    return receipts.reduce((sum, r) => sum + r.grandTotal, 0);
  }, [receipts]);

  // Net realized
  const netPaid = useMemo(() => {
    return receipts.reduce((sum, r) => sum + r.amountPaid, 0);
  }, [receipts]);

  // Outstanding
  const outstanding = useMemo(() => {
    return receipts.reduce((sum, r) => sum + r.balanceDue, 0);
  }, [receipts]);

  // Total tax collected
  const totalTax = useMemo(() => {
    return receipts.reduce((sum, r) => sum + r.taxTotal, 0);
  }, [receipts]);

  // Total discounts awarded
  const totalDiscounts = useMemo(() => {
    return receipts.reduce((sum, r) => sum + (r.itemDiscountsTotal + r.overallDiscountTotal), 0);
  }, [receipts]);

  // Payment method breakdown
  const paymentBreakdown = useMemo(() => {
    const map: { [method: string]: number } = {};
    receipts.forEach(r => {
      map[r.paymentMethod] = (map[r.paymentMethod] || 0) + r.amountPaid;
    });
    return Object.entries(map).map(([method, amount]) => ({
      method,
      amount,
      percentage: netPaid > 0 ? Math.round((amount / netPaid) * 100) : 0
    })).sort((a, b) => b.amount - a.amount);
  }, [receipts, netPaid]);

  // Top Spenders (Customers)
  const topSpenders = useMemo(() => {
    const map: { [name: string]: { name: string; total: number; count: number } } = {};
    receipts.forEach(r => {
      const name = r.customerName || 'Walk-in';
      if (!map[name]) {
        map[name] = { name, total: 0, count: 0 };
      }
      map[name].total += r.grandTotal;
      map[name].count += 1;
    });
    return Object.values(map).sort((a, b) => b.total - a.total).slice(0, 5);
  }, [receipts]);

  // Top Products by Revenue
  const topProducts = useMemo(() => {
    const map: { [name: string]: { name: string; qty: number; revenue: number } } = {};
    receipts.forEach(r => {
      r.items.forEach(it => {
        if (!map[it.name]) {
          map[it.name] = { name: it.name, qty: 0, revenue: 0 };
        }
        map[it.name].qty += it.quantity;
        map[it.name].revenue += it.total;
      });
    });
    return Object.values(map).sort((a, b) => b.revenue - a.revenue).slice(0, 5);
  }, [receipts]);

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-8 text-left">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-200">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              Business Analytics & Reports
            </h1>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-brand-100 text-brand-900">
              Audited
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Financial performance, revenue channels, and customer velocity for {activeBusiness.name}
          </p>
        </div>

        <button
          onClick={() => window.print()}
          className="px-4 py-2 bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 font-bold text-xs rounded-xl flex items-center gap-1.5 shadow-xs"
        >
          <Printer className="w-3.5 h-3.5" />
          <span>Print Financial Report</span>
        </button>
      </div>

      {/* Top KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 bg-white rounded-2xl border border-slate-200 shadow-soft">
          <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Gross Invoiced</span>
          <div className="text-2xl font-mono font-bold text-slate-900 mt-1">
            {currencySymbol}{grossSales.toFixed(2)}
          </div>
          <p className="text-[11px] text-slate-500 mt-1">{receipts.length} total receipts issued</p>
        </div>

        <div className="p-5 bg-white rounded-2xl border border-slate-200 shadow-soft">
          <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Realized Cash Collections</span>
          <div className="text-2xl font-mono font-bold text-emerald-600 mt-1">
            {currencySymbol}{netPaid.toFixed(2)}
          </div>
          <p className="text-[11px] text-emerald-700 mt-1">Cleared and settled payments</p>
        </div>

        <div className="p-5 bg-white rounded-2xl border border-slate-200 shadow-soft">
          <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Pending Balances</span>
          <div className="text-2xl font-mono font-bold text-amber-600 mt-1">
            {currencySymbol}{outstanding.toFixed(2)}
          </div>
          <p className="text-[11px] text-amber-700 mt-1">Awaiting client payment</p>
        </div>

        <div className="p-5 bg-white rounded-2xl border border-slate-200 shadow-soft">
          <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Sales Taxes & Rebates</span>
          <div className="text-xl font-mono font-bold text-slate-800 mt-1">
            Tax: {currencySymbol}{totalTax.toFixed(2)}
          </div>
          <p className="text-[11px] text-slate-500 mt-1">Discounts: {currencySymbol}{totalDiscounts.toFixed(2)}</p>
        </div>
      </div>

      {/* Dual Column Sections */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Payment Channels (6 cols) */}
        <div className="lg:col-span-6 bg-white p-6 rounded-2xl border border-slate-200 shadow-soft space-y-5">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-slate-900">Payment Channel Breakdown</h3>
              <p className="text-xs text-slate-500">Distribution across settlement instruments</p>
            </div>
            <CreditCard className="w-5 h-5 text-slate-400" />
          </div>

          <div className="space-y-4">
            {paymentBreakdown.map((item, idx) => (
              <div key={idx} className="space-y-1.5 text-xs">
                <div className="flex justify-between font-semibold">
                  <span className="text-slate-700">{item.method}</span>
                  <span className="font-mono text-slate-900">
                    {currencySymbol}{item.amount.toFixed(2)} ({item.percentage}%)
                  </span>
                </div>
                <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden">
                  <div
                    className="bg-brand-500 h-full rounded-full"
                    style={{ width: `${Math.max(4, item.percentage)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Top Performing Clients (6 cols) */}
        <div className="lg:col-span-6 bg-white p-6 rounded-2xl border border-slate-200 shadow-soft space-y-5">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-slate-900">Top Revenue Contributing Clients</h3>
              <p className="text-xs text-slate-500">Ranked by cumulative lifetime purchase volume</p>
            </div>
            <Award className="w-5 h-5 text-amber-500" />
          </div>

          <div className="space-y-2.5">
            {topSpenders.map((c, idx) => (
              <div key={idx} className="flex justify-between items-center p-3 rounded-xl bg-slate-50 border border-slate-100 text-xs">
                <div className="flex items-center gap-3">
                  <span className="w-6 h-6 rounded-full bg-brand-100 text-brand-900 font-bold flex items-center justify-center text-[10px]">
                    {idx + 1}
                  </span>
                  <div>
                    <span className="font-bold text-slate-900 block">{c.name}</span>
                    <span className="text-[10px] text-slate-500">{c.count} receipts generated</span>
                  </div>
                </div>
                <span className="font-mono font-bold text-slate-900 text-sm">
                  {currencySymbol}{c.total.toFixed(2)}
                </span>
              </div>
            ))}
          </div>
        </div>

      </div>

      {/* Top Products Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-soft p-6 space-y-4">
        <h3 className="text-base font-bold text-slate-900">Top Velocity Products & Services</h3>
        <div className="divide-y divide-slate-100">
          {topProducts.map((p, idx) => (
            <div key={idx} className="py-3 flex justify-between items-center text-xs">
              <div>
                <span className="font-bold text-slate-900">{p.name}</span>
                <span className="text-slate-400 ml-2 font-mono">({p.qty} units sold)</span>
              </div>
              <span className="font-mono font-bold text-brand-900 text-sm">
                {currencySymbol}{p.revenue.toFixed(2)}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
