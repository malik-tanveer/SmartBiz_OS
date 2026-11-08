import React from 'react';
import { BusinessProfile, Receipt } from '../../types';

interface TemplateProps {
  business: BusinessProfile;
  receipt: Receipt;
  previewMode?: boolean;
}

export const BoutiqueEleganceTemplate: React.FC<TemplateProps> = ({
  business,
  receipt,
  previewMode = false,
}) => {
  const branding = business.brandingSettings;
  const accentColor = receipt.accentColorSnapshot || branding.accentColor || '#4F7C82';
  const currencySymbol = business.currencySymbol || '$';

  return (
    <div 
      id="receipt-content-target" 
      className={`bg-white text-slate-800 font-sans p-8 md:p-10 mx-auto rounded-2xl border border-slate-200 transition-all ${
        previewMode ? 'max-w-2xl shadow-sm' : 'max-w-3xl receipt-print-wrapper'
      }`}
    >
      {/* Soft Tinted Hero Header */}
      <div 
        className="rounded-2xl p-6 md:p-8 mb-8 text-white relative overflow-hidden"
        style={{
          background: `linear-gradient(135deg, ${accentColor} 0%, #0B2E33 100%)`
        }}
      >
        <div className="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
          <div className="space-y-2">
            {branding.showLogo && business.logoUrl && (
              <div className="bg-white/10 p-2 rounded-xl backdrop-blur-sm inline-block mb-1 border border-white/20">
                <img 
                  src={business.logoUrl} 
                  alt={business.name} 
                  className="h-12 w-auto max-w-[150px] object-contain brightness-110"
                />
              </div>
            )}
            <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight">{business.name}</h1>
            {business.tagline && (
              <p className="text-xs text-brand-100 font-light tracking-wide">{business.tagline}</p>
            )}
            <p className="text-xs text-white/80">{business.address} • {business.phone}</p>
          </div>

          <div className="bg-white/15 backdrop-blur-md p-4 rounded-xl border border-white/20 text-left md:text-right space-y-1">
            <span className="text-[10px] uppercase tracking-widest text-white/70 block font-bold">Official Invoice</span>
            <div className="text-lg font-mono font-bold tracking-tight">{receipt.receiptNumber}</div>
            <div className="text-xs text-white/90">
              {new Date(receipt.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
            </div>
          </div>
        </div>
      </div>

      {/* Client card */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
        <div className="bg-slate-50 border border-slate-100 p-4 rounded-xl">
          <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider block mb-1">Honored Client</span>
          <div className="font-bold text-slate-900">{receipt.customerName || 'Walk-in Guest'}</div>
          {receipt.customerPhone && <div className="text-xs text-slate-500 mt-0.5">{receipt.customerPhone}</div>}
          {receipt.customerEmail && <div className="text-xs text-slate-500">{receipt.customerEmail}</div>}
          {receipt.customerAddress && <div className="text-xs text-slate-500">{receipt.customerAddress}</div>}
        </div>

        <div className="bg-slate-50 border border-slate-100 p-4 rounded-xl flex flex-col justify-between">
          <div>
            <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider block mb-1">Payment Status</span>
            <div className="flex items-center gap-2">
              <span className={`w-2 h-2 rounded-full ${receipt.paymentStatus === 'Paid' ? 'bg-emerald-500' : 'bg-amber-500'}`} />
              <span className="text-sm font-bold text-slate-800">{receipt.paymentStatus}</span>
              <span className="text-xs text-slate-400">({receipt.paymentMethod})</span>
            </div>
          </div>
          {business.taxNumber && (
            <div className="text-[11px] text-slate-500 font-mono mt-2">
              Tax ID: <span className="text-slate-700 font-semibold">{business.taxNumber}</span>
            </div>
          )}
        </div>
      </div>

      {/* Items List */}
      <div className="mb-6">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="border-b border-slate-200 text-slate-400 text-[10px] uppercase tracking-wider">
              <th className="pb-3 font-semibold">Service / Selection</th>
              {branding.showSku && <th className="pb-3 font-semibold text-center">Ref</th>}
              <th className="pb-3 font-semibold text-center">Qty</th>
              <th className="pb-3 font-semibold text-right">Price</th>
              {branding.showDiscountColumn && <th className="pb-3 font-semibold text-right">Benefit</th>}
              <th className="pb-3 font-semibold text-right">Total</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {receipt.items.map((item) => (
              <tr key={item.id} className="text-slate-700">
                <td className="py-3.5 pr-2">
                  <div className="font-semibold text-slate-900">{item.name}</div>
                  {item.description && <div className="text-[11px] text-slate-400 mt-0.5">{item.description}</div>}
                </td>
                {branding.showSku && (
                  <td className="py-3.5 px-2 text-center text-slate-400 font-mono text-[11px]">
                    {item.sku || '—'}
                  </td>
                )}
                <td className="py-3.5 px-2 text-center font-medium">{item.quantity}</td>
                <td className="py-3.5 px-2 text-right font-mono text-slate-600">
                  {currencySymbol}{item.unitPrice.toFixed(2)}
                </td>
                {branding.showDiscountColumn && (
                  <td className="py-3.5 px-2 text-right font-mono text-emerald-600">
                    {item.discount > 0 ? `-${item.discountType === 'percentage' ? `${item.discount}%` : `${currencySymbol}${item.discount.toFixed(2)}`}` : '—'}
                  </td>
                )}
                <td className="py-3.5 pl-2 text-right font-mono font-bold text-slate-900">
                  {currencySymbol}{item.total.toFixed(2)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Total Card */}
      <div className="bg-slate-50 border border-slate-100 rounded-2xl p-6 flex flex-col md:flex-row justify-between items-start gap-6 mb-8">
        <div className="space-y-3 flex-1 text-xs text-slate-600">
          {branding.showNotes && (receipt.notes || receipt.terms) && (
            <div>
              {receipt.notes && (
                <p className="italic text-slate-600">"{receipt.notes}"</p>
              )}
              {receipt.terms && (
                <p className="text-[11px] text-slate-400 mt-2">{receipt.terms}</p>
              )}
            </div>
          )}
        </div>

        <div className="w-full md:w-64 space-y-2 text-xs">
          <div className="flex justify-between text-slate-500">
            <span>Subtotal:</span>
            <span className="font-mono text-slate-800">{currencySymbol}{receipt.subtotal.toFixed(2)}</span>
          </div>

          {(receipt.itemDiscountsTotal > 0 || receipt.overallDiscountTotal > 0) && (
            <div className="flex justify-between text-emerald-600">
              <span>Savings:</span>
              <span className="font-mono">-{currencySymbol}{(receipt.itemDiscountsTotal + receipt.overallDiscountTotal).toFixed(2)}</span>
            </div>
          )}

          {receipt.taxTotal > 0 && (
            <div className="flex justify-between text-slate-500">
              <span>Tax ({receipt.taxRate}%):</span>
              <span className="font-mono text-slate-800">+{currencySymbol}{receipt.taxTotal.toFixed(2)}</span>
            </div>
          )}

          {receipt.additionalChargeAmount > 0 && (
            <div className="flex justify-between text-slate-500">
              <span>{receipt.additionalChargeName || 'Service Fee'}:</span>
              <span className="font-mono text-slate-800">+{currencySymbol}{receipt.additionalChargeAmount.toFixed(2)}</span>
            </div>
          )}

          <div 
            className="flex justify-between text-base font-bold text-white p-3 rounded-xl mt-2"
            style={{ backgroundColor: accentColor }}
          >
            <span>Total:</span>
            <span className="font-mono">{currencySymbol}{receipt.grandTotal.toFixed(2)}</span>
          </div>

          <div className="flex justify-between pt-2 text-slate-600 border-t border-slate-200">
            <span>Paid:</span>
            <span className="font-mono font-semibold">{currencySymbol}{receipt.amountPaid.toFixed(2)}</span>
          </div>
          {receipt.balanceDue > 0 && (
            <div className="flex justify-between text-rose-600 font-bold">
              <span>Remaining:</span>
              <span className="font-mono">{currencySymbol}{receipt.balanceDue.toFixed(2)}</span>
            </div>
          )}
        </div>
      </div>

      {/* Signature and Note */}
      <div className="flex flex-col md:flex-row justify-between items-center text-xs text-slate-400 gap-4 pt-4 border-t border-slate-100">
        <p className="text-center md:text-left">{branding.defaultFooterNote}</p>
        {branding.showSignature && (
          <div className="text-center">
            <div className="w-36 border-b border-slate-300 pb-6 mb-1"></div>
            <span className="text-[10px] text-slate-400 uppercase tracking-widest">Client Signature</span>
          </div>
        )}
      </div>
    </div>
  );
};
