import React from 'react';
import { Link } from 'react-router-dom';
import { INITIAL_BUSINESS, INITIAL_CUSTOMERS, INITIAL_PRODUCTS, INITIAL_RECEIPTS } from '../data/initialData';
import { PublicNavbar } from './PublicNavbar';
import { PublicFooter } from './PublicFooter';

export const DemoWorkspace: React.FC = () => {
  const sales = INITIAL_RECEIPTS.reduce((sum, receipt) => sum + receipt.grandTotal, 0);
  const paid = INITIAL_RECEIPTS.reduce((sum, receipt) => sum + receipt.amountPaid, 0);
  const bars = [34, 58, 44, 76, 51, 88, 67];

  return <div className="min-h-screen bg-slate-50 text-slate-800">
    <PublicNavbar />
    <main className="max-w-7xl mx-auto p-4 sm:p-8 space-y-7">
      <div className="flex flex-wrap justify-between items-center gap-4">
        <div><p className="text-xs uppercase tracking-widest font-bold text-brand-600">Interactive preview · Read only</p><h1 className="text-3xl font-extrabold text-slate-900 mt-1">{INITIAL_BUSINESS.name} Workspace</h1><p className="text-sm text-slate-500">Software Company · Sample data to explore SmartBiz OS</p></div>
        <Link to="/signup" className="px-5 py-3 rounded-xl bg-brand-900 text-white font-bold text-sm">Create your workspace</Link>
      </div>
      <section className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[['Sales', sales], ['Collected', paid], ['Receipts', INITIAL_RECEIPTS.length], ['Clients', INITIAL_CUSTOMERS.length]].map(([label, value]) => <div key={String(label)} className="bg-white border border-slate-200 rounded-2xl p-5"><p className="text-xs text-slate-500">{label}</p><strong className="block text-2xl mt-2 text-slate-900">{label === 'Sales' || label === 'Collected' ? `${INITIAL_BUSINESS.currencySymbol}${Number(value).toLocaleString()}` : value}</strong></div>)}
      </section>
      <section className="grid lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2 bg-white border border-slate-200 rounded-2xl p-6"><h2 className="font-bold text-slate-900">Weekly sales overview</h2><div className="h-56 flex items-end gap-3 pt-6">{bars.map((height, i) => <div key={i} className="flex-1 h-full flex flex-col justify-end items-center gap-2"><div className="w-full max-w-14 rounded-t-lg bg-gradient-to-t from-brand-900 to-brand-400" style={{height: `${height}%`}}/><span className="text-xs text-slate-400">{['M','T','W','T','F','S','S'][i]}</span></div>)}</div></div>
        <div className="bg-white border border-slate-200 rounded-2xl p-6"><h2 className="font-bold text-slate-900 mb-4">Popular services</h2>{INITIAL_PRODUCTS.slice(0,5).map(product => <div key={product.id} className="py-3 border-b border-slate-100 flex justify-between gap-3 text-sm"><span className="text-slate-600">{product.name}</span><b>{INITIAL_BUSINESS.currencySymbol}{product.price}</b></div>)}</div>
      </section>
      <section className="bg-white border border-slate-200 rounded-2xl overflow-hidden"><div className="p-5 border-b border-slate-100"><h2 className="font-bold text-slate-900">Recent receipts</h2></div><div className="overflow-x-auto"><table className="w-full text-sm text-left"><thead className="bg-slate-50 text-slate-500"><tr><th className="p-4">Receipt</th><th className="p-4">Client</th><th className="p-4">Date</th><th className="p-4 text-right">Total</th></tr></thead><tbody>{INITIAL_RECEIPTS.slice(0,6).map(receipt => <tr key={receipt.id} className="border-t border-slate-100"><td className="p-4 font-semibold">{receipt.receiptNumber}</td><td className="p-4">{receipt.customerName}</td><td className="p-4">{new Date(receipt.date).toLocaleDateString()}</td><td className="p-4 text-right">{INITIAL_BUSINESS.currencySymbol}{receipt.grandTotal.toFixed(2)}</td></tr>)}</tbody></table></div></section>
    </main>
    <PublicFooter />
  </div>;
};
