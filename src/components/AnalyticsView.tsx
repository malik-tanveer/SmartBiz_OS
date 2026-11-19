import React, { useMemo, useState } from 'react';
import { useBusiness } from '../context/BusinessContext';
import { Printer, TrendingUp, Users, Package, Receipt, CreditCard, Award, BarChart3 } from 'lucide-react';
import { Bar, Doughnut, Line } from 'react-chartjs-2';
import { ArcElement, BarElement, CategoryScale, Chart as ChartJS, Filler, Legend, LinearScale, LineElement, PointElement, Tooltip } from 'chart.js';

ChartJS.register(ArcElement, BarElement, CategoryScale, Filler, Legend, LinearScale, LineElement, PointElement, Tooltip);

const money = (value: number, symbol: string) => `${symbol}${value.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

export const AnalyticsView: React.FC = () => {
  const { activeBusiness, receipts, products, customers } = useBusiness();
  const [chartType, setChartType] = useState<'line' | 'bar'>('line');
  const [rangeDays, setRangeDays] = useState(14);
  const currencySymbol = activeBusiness.currencySymbol || '$';
  const grossSales = receipts.reduce((sum, receipt) => sum + receipt.grandTotal, 0);
  const netPaid = receipts.reduce((sum, receipt) => sum + receipt.amountPaid, 0);
  const outstanding = receipts.reduce((sum, receipt) => sum + receipt.balanceDue, 0);
  const totalTax = receipts.reduce((sum, receipt) => sum + receipt.taxTotal, 0);
  const discounts = receipts.reduce((sum, receipt) => sum + receipt.itemDiscountsTotal + receipt.overallDiscountTotal, 0);

  const salesByDay = useMemo(() => Array.from({ length: rangeDays }, (_, index) => {
    const date = new Date();
    date.setHours(0, 0, 0, 0);
    date.setDate(date.getDate() - (rangeDays - 1 - index));
    const dayReceipts = receipts.filter(receipt => new Date(receipt.date).toDateString() === date.toDateString());
    return {
      label: date.toLocaleDateString(undefined, { day: 'numeric', month: 'short' }),
      gross: dayReceipts.reduce((sum, receipt) => sum + receipt.grandTotal, 0),
      paid: dayReceipts.reduce((sum, receipt) => sum + receipt.amountPaid, 0)
    };
  }), [receipts, rangeDays]);
  const maxSales = Math.max(1, ...salesByDay.map(day => day.gross));

  const productStats = useMemo(() => {
    const map = new Map<string, { name: string; quantity: number; revenue: number }>();
    receipts.forEach(receipt => receipt.items.forEach(item => {
      const key = item.productId || item.name;
      const current = map.get(key) || { name: item.name, quantity: 0, revenue: 0 };
      current.quantity += item.quantity;
      current.revenue += item.total;
      map.set(key, current);
    }));
    return [...map.values()].sort((a, b) => b.revenue - a.revenue).slice(0, 8);
  }, [receipts]);

  const customerStats = useMemo(() => {
    const map = new Map<string, { name: string; spend: number; orders: number }>();
    customers.forEach(customer => map.set(customer.id, { name: customer.name, spend: 0, orders: 0 }));
    receipts.forEach(receipt => {
      const key = receipt.customerId || receipt.customerName || 'walk-in';
      const current = map.get(key) || { name: receipt.customerName || 'Walk-in', spend: 0, orders: 0 };
      current.spend += receipt.grandTotal;
      current.orders += 1;
      map.set(key, current);
    });
    return [...map.values()].sort((a, b) => b.spend - a.spend).slice(0, 8);
  }, [customers, receipts]);

  const paymentBreakdown = useMemo(() => {
    const map = new Map<string, number>();
    receipts.forEach(receipt => map.set(receipt.paymentMethod, (map.get(receipt.paymentMethod) || 0) + receipt.amountPaid));
    return [...map.entries()].map(([method, amount]) => ({ method, amount, percentage: netPaid ? amount / netPaid * 100 : 0 })).sort((a, b) => b.amount - a.amount);
  }, [receipts, netPaid]);
  const chartColors = ['#0b2e33', '#4f7c82', '#14b8a6', '#f59e0b', '#8b5cf6', '#ef4444', '#0ea5e9', '#84cc16'];
  const commonOptions = { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false }, tooltip: { callbacks: { label: (item: any) => money(Number(item.raw || 0), currencySymbol) } } }, scales: { x: { grid: { display: false } }, y: { beginAtZero: true, grid: { color: 'rgba(148,163,184,.18)' } } } };

  return <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-6 text-left">
    <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
      <div><div className="flex items-center gap-2"><h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">Business Analytics</h1><BarChart3 className="w-5 h-5 text-brand-600"/></div><p className="text-sm text-slate-500 mt-1">Sales, product performance, customers and payment insights for {activeBusiness.name}.</p></div>
      <button onClick={() => window.print()} className="px-4 py-2 bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 font-bold text-xs rounded-xl flex items-center gap-2"><Printer className="w-4 h-4"/>Print Report</button>
    </header>

    <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
      {[
        { title: 'Gross Sales', value: money(grossSales, currencySymbol), note: `${receipts.length} receipts`, icon: TrendingUp, color: 'text-brand-700' },
        { title: 'Collected', value: money(netPaid, currencySymbol), note: 'Payments received', icon: CreditCard, color: 'text-emerald-600' },
        { title: 'Outstanding', value: money(outstanding, currencySymbol), note: `${receipts.filter(r => r.balanceDue > 0).length} receipts due`, icon: Receipt, color: 'text-amber-600' },
        { title: 'Customers / Products', value: `${customers.length} / ${products.length}`, note: `Tax ${money(totalTax, currencySymbol)} · Discounts ${money(discounts, currencySymbol)}`, icon: Users, color: 'text-violet-600' }
      ].map(metric => <article key={metric.title} className="bg-white border border-slate-200 rounded-2xl p-5 shadow-soft"><div className="flex justify-between items-center"><span className="text-xs uppercase tracking-wide font-bold text-slate-500">{metric.title}</span><metric.icon className={`w-5 h-5 ${metric.color}`}/></div><strong className="block text-xl sm:text-2xl text-slate-900 mt-3">{metric.value}</strong><p className="text-xs text-slate-500 mt-1">{metric.note}</p></article>)}
    </section>

    <section className="grid lg:grid-cols-3 gap-5">
      <article className="lg:col-span-2 bg-white border border-slate-200 rounded-2xl p-5 sm:p-6">
        <div className="flex flex-wrap justify-between items-center gap-3 mb-5"><div><h2 className="font-bold text-slate-900">Sales Trend</h2><p className="text-xs text-slate-500 mt-1">Gross sales and collected payments</p></div><div className="flex gap-2"><select aria-label="Sales chart type" value={chartType} onChange={e => setChartType(e.target.value as 'line' | 'bar')} className="rounded-lg border border-slate-300 px-2 py-1.5 text-xs"><option value="line">Line chart</option><option value="bar">Bar chart</option></select><select aria-label="Sales date range" value={rangeDays} onChange={e => setRangeDays(Number(e.target.value))} className="rounded-lg border border-slate-300 px-2 py-1.5 text-xs"><option value={7}>7 days</option><option value={14}>14 days</option><option value={30}>30 days</option><option value={90}>90 days</option></select></div></div>
        <div className="h-64">{chartType === 'line' ? <Line data={{ labels: salesByDay.map(day => day.label), datasets: [{ label: 'Gross Sales', data: salesByDay.map(day => day.gross), borderColor: '#0b2e33', backgroundColor: 'rgba(79,124,130,.14)', fill: true, tension: .35 }, { label: 'Collected', data: salesByDay.map(day => day.paid), borderColor: '#14b8a6', backgroundColor: '#14b8a6', tension: .35 }] }} options={{ ...commonOptions, plugins: { ...commonOptions.plugins, legend: { display: true, position: 'bottom' as const } } }} /> : <Bar data={{ labels: salesByDay.map(day => day.label), datasets: [{ label: 'Gross Sales', data: salesByDay.map(day => day.gross), backgroundColor: '#4f7c82' }, { label: 'Collected', data: salesByDay.map(day => day.paid), backgroundColor: '#14b8a6' }] }} options={{ ...commonOptions, plugins: { ...commonOptions.plugins, legend: { display: true, position: 'bottom' as const } } }} />}</div>
        {!receipts.length && <p className="text-center text-xs text-slate-500 mt-2">Create receipts to see your sales trend here.</p>}
      </article>
      <article className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6"><h2 className="font-bold text-slate-900">Payment Mix</h2><p className="text-xs text-slate-500 mt-1">Collected sales by payment method</p><div className="h-48 mt-4">{paymentBreakdown.length ? <Doughnut data={{ labels: paymentBreakdown.map(item => item.method), datasets: [{ data: paymentBreakdown.map(item => item.amount), backgroundColor: chartColors, borderWidth: 2, borderColor: '#fff' }] }} options={{ responsive: true, maintainAspectRatio: false, plugins: { legend: { position: 'bottom' }, tooltip: { callbacks: { label: (item: any) => `${item.label}: ${money(Number(item.raw || 0), currencySymbol)}` } } } }} /> : <p className="text-center text-xs text-slate-500 pt-16">Payment data will appear after sales.</p>}</div></article>
    </section>

    <section className="grid lg:grid-cols-2 gap-5">
      <article className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6"><div className="flex items-center gap-2 mb-5"><Package className="w-4 h-4 text-brand-600"/><div><h2 className="font-bold text-slate-900">Product & Service Performance</h2><p className="text-xs text-slate-500">Revenue and quantity sold</p></div></div><div className="h-72">{productStats.length ? <Bar data={{ labels: productStats.map(item => item.name), datasets: [{ label: 'Revenue', data: productStats.map(item => item.revenue), backgroundColor: '#4f7c82', borderRadius: 6 }] }} options={{ ...commonOptions, indexAxis: 'y' as const, plugins: { ...commonOptions.plugins, legend: { display: false } }, scales: { x: { beginAtZero: true, grid: { color: 'rgba(148,163,184,.18)' } }, y: { grid: { display: false } } } }} /> : <p className="text-center text-xs text-slate-500 pt-24">No sold products yet.</p>}</div></article>
      <article className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6"><div className="flex items-center gap-2 mb-5"><Award className="w-4 h-4 text-amber-500"/><div><h2 className="font-bold text-slate-900">Customer Activity</h2><p className="text-xs text-slate-500">Lifetime spend by customer</p></div></div><div className="h-72">{customerStats.length ? <Bar data={{ labels: customerStats.map(item => item.name), datasets: [{ label: 'Customer spend', data: customerStats.map(item => item.spend), backgroundColor: '#f59e0b', borderRadius: 6 }] }} options={{ ...commonOptions, indexAxis: 'y' as const, scales: { x: { beginAtZero: true, grid: { color: 'rgba(148,163,184,.18)' } }, y: { grid: { display: false } } } }} /> : <p className="text-center text-xs text-slate-500 pt-24">Add clients or issue receipts to see customer activity.</p>}</div></article>
    </section>
  </div>;
};
