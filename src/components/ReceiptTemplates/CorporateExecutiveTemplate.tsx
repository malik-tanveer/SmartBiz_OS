import React from 'react';
import { BusinessProfile, Receipt } from '../../types';

interface TemplateProps {
  business: BusinessProfile;
  receipt: Receipt;
  previewMode?: boolean;
}

export const CorporateExecutiveTemplate: React.FC<TemplateProps> = ({
  business,
  receipt,
  previewMode = false,
}) => {
  const branding = business.brandingSettings;
  const accentColor = receipt.accentColorSnapshot || branding.accentColor || '#0B2E33';
  const currencySymbol = business.currencySymbol || '$';

  return (
    <div 
      id="receipt-content-target" 
      className={`bg-white text-slate-800 font-sans p-8 md:p-10 mx-auto border border-slate-300 transition-all ${
        previewMode ? 'max-w-2xl shadow-sm rounded-lg' : 'max-w-3xl receipt-print-wrapper'
      }`}
    >
      {/* Corporate Header Banner */}
      <div 
        className="text-white p-6 -mx-8 -mt-8 md:-mx-10 md:-mt-10 mb-8 flex flex-col md:flex-row justify-between items-start md:items-center gap-4"
        style={{ backgroundColor: accentColor }}
      >
        <div className="flex items-center gap-4">
          {branding.showLogo && business.logoUrl && (
            <img 
              src={business.logoUrl} 
              alt={business.name} 
              className="h-14 w-auto max-w-[140px] bg-white p-1 rounded object-contain"
            />
          )}
          <div>
            <h1 className="text-xl md:text-2xl font-bold uppercase tracking-wider">{business.name}</h1>
            <p className="text-xs text-slate-200 uppercase tracking-widest">{business.category}</p>
          </div>
        </div>

        <div className="text-left md:text-right">
          <div className="text-xs uppercase tracking-widest text-slate-300 font-semibold">Official Business Receipt</div>
          <div className="text-xl font-mono font-bold">{receipt.receiptNumber}</div>
        </div>
      </div>

      {/* Meta Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 p-4 bg-slate-50 border border-slate-200 rounded text-xs mb-8">
        <div>
          <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Issue Date</span>
          <span className="font-semibold text-slate-800">
            {new Date(receipt.date).toLocaleDateString()}
          </span>
        </div>
        <div>
          <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Payment Status</span>
          <span className={`font-bold ${
            receipt.paymentStatus === 'Paid' ? 'text-emerald-700' : 'text-amber-700'
          }`}>
            {receipt.paymentStatus}
          </span>
        </div>
        <div>
          <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Method</span>
          <span className="font-semibold text-slate-800">{receipt.paymentMethod}</span>
        </div>
        <div>
          <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Currency</span>
          <span className="font-semibold text-slate-800">{business.currency} ({currencySymbol})</span>
        </div>
      </div>

      {/* Parties: Issuer & Client */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8 text-xs">
        <div className="border-l-2 pl-4" style={{ borderColor: accentColor }}>
          <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider block mb-1">Service Provider</span>
          <p className="font-bold text-slate-900 text-sm">{business.name}</p>
          {business.address && <p className="text-slate-600">{business.address}</p>}
          {(business.city || business.country) && (
            <p className="text-slate-600">{[business.city, business.country].filter(Boolean).join(', ')}</p>
          )}
          <p className="text-slate-600">Tel: {business.phone}</p>
          {business.email && <p className="text-slate-600">Email: {business.email}</p>}
          {business.taxNumber && <p className="font-mono text-slate-700 mt-1">Tax Reg #: {business.taxNumber}</p>}
        </div>

        <div className="border-l-2 border-slate-200 pl-4">
          <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider block mb-1">Billed Client</span>
          <p className="font-bold text-slate-900 text-sm">{receipt.customerName || 'Walk-in Customer'}</p>
          {receipt.customerAddress && <p className="text-slate-600">{receipt.customerAddress}</p>}
          {receipt.customerPhone && <p className="text-slate-600">Tel: {receipt.customerPhone}</p>}
          {receipt.customerEmail && <p className="text-slate-600">Email: {receipt.customerEmail}</p>}
        </div>
      </div>

      {/* Table */}
      <div className="mb-6 overflow-x-auto">
        <table className="w-full text-left text-xs border border-slate-200">
          <thead className="bg-slate-100 text-slate-700 uppercase text-[10px] tracking-wider border-b border-slate-200">
            <tr>
              <th className="py-2.5 px-3 font-bold">#</th>
              <th className="py-2.5 px-3 font-bold">Item Description</th>
              {branding.showSku && <th className="py-2.5 px-3 font-bold text-center">Code</th>}
              <th className="py-2.5 px-3 font-bold text-center">Quantity</th>
              <th className="py-2.5 px-3 font-bold text-right">Unit Rate</th>
              {branding.showDiscountColumn && <th className="py-2.5 px-3 font-bold text-right">Discount</th>}
              <th className="py-2.5 px-3 font-bold text-right">Total ({currencySymbol})</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {receipt.items.map((item, idx) => (
              <tr key={item.id} className="hover:bg-slate-50/50">
                <td className="py-2.5 px-3 text-slate-400 text-center font-mono">{idx + 1}</td>
                <td className="py-2.5 px-3">
                  <div className="font-semibold text-slate-900">{item.name}</div>
                  {item.description && <div className="text-[11px] text-slate-500">{item.description}</div>}
                </td>
                {branding.showSku && (
                  <td className="py-2.5 px-3 text-center font-mono text-[11px] text-slate-500">{item.sku || '—'}</td>
                )}
                <td className="py-2.5 px-3 text-center font-semibold text-slate-800">{item.quantity}</td>
                <td className="py-2.5 px-3 text-right font-mono text-slate-600">{currencySymbol}{item.unitPrice.toFixed(2)}</td>
                {branding.showDiscountColumn && (
                  <td className="py-2.5 px-3 text-right font-mono text-slate-500">
                    {item.discount > 0 ? (item.discountType === 'percentage' ? `${item.discount}%` : `${currencySymbol}${item.discount.toFixed(2)}`) : '—'}
                  </td>
                )}
                <td className="py-2.5 px-3 text-right font-mono font-bold text-slate-900">{currencySymbol}{item.total.toFixed(2)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Summary Box */}
      <div className="flex flex-col md:flex-row justify-between items-start gap-8 text-xs mb-8">
        <div className="flex-1 space-y-3">
          {branding.showNotes && (receipt.notes || receipt.terms) && (
            <div className="border border-slate-200 p-3 rounded bg-slate-50 text-slate-600">
              {receipt.notes && (
                <div className="mb-2">
                  <strong className="text-slate-800 block">Statement Notes:</strong>
                  <p className="text-[11px]">{receipt.notes}</p>
                </div>
              )}
              {receipt.terms && (
                <div>
                  <strong className="text-slate-800 block">Commercial Terms:</strong>
                  <p className="text-[11px] text-slate-500">{receipt.terms}</p>
                </div>
              )}
            </div>
          )}
        </div>

        <div className="w-full md:w-72 border border-slate-200 rounded p-4 bg-slate-50 space-y-2">
          <div className="flex justify-between text-slate-600">
            <span>Sub-Total:</span>
            <span className="font-mono font-medium">{currencySymbol}{receipt.subtotal.toFixed(2)}</span>
          </div>

          {(receipt.itemDiscountsTotal > 0 || receipt.overallDiscountTotal > 0) && (
            <div className="flex justify-between text-emerald-700">
              <span>Total Rebates/Discounts:</span>
              <span className="font-mono">-{currencySymbol}{(receipt.itemDiscountsTotal + receipt.overallDiscountTotal).toFixed(2)}</span>
            </div>
          )}

          {receipt.taxTotal > 0 && (
            <div className="flex justify-between text-slate-600">
              <span>Standard Tax ({receipt.taxRate}%):</span>
              <span className="font-mono">+{currencySymbol}{receipt.taxTotal.toFixed(2)}</span>
            </div>
          )}

          {receipt.additionalChargeAmount > 0 && (
            <div className="flex justify-between text-slate-600">
              <span>{receipt.additionalChargeName || 'Ancillary Charges'}:</span>
              <span className="font-mono">+{currencySymbol}{receipt.additionalChargeAmount.toFixed(2)}</span>
            </div>
          )}

          <div className="border-t-2 border-slate-300 pt-2 flex justify-between text-sm font-bold text-slate-900">
            <span>Net Payable:</span>
            <span className="font-mono text-base">{currencySymbol}{receipt.grandTotal.toFixed(2)}</span>
          </div>

          <div className="border-t border-slate-200 pt-2 text-xs flex justify-between text-slate-600">
            <span>Amount Received:</span>
            <span className="font-mono font-semibold text-emerald-700">{currencySymbol}{receipt.amountPaid.toFixed(2)}</span>
          </div>

          {receipt.balanceDue > 0 && (
            <div className="flex justify-between text-rose-700 font-bold">
              <span>Outstanding Due:</span>
              <span className="font-mono">{currencySymbol}{receipt.balanceDue.toFixed(2)}</span>
            </div>
          )}
        </div>
      </div>

      {/* Corporate Signatures & Seal */}
      {branding.showSignature && (
        <div className="grid grid-cols-2 gap-8 pt-8 border-t border-slate-200 text-xs">
          <div>
            <div className="w-32 h-16 border border-dashed border-slate-300 rounded flex items-center justify-center text-[10px] text-slate-400 uppercase font-mono mb-1">
              Official Seal / Stamp
            </div>
          </div>
          <div className="text-right">
            <div className="border-b border-slate-400 pb-10 mb-1 max-w-[200px] ml-auto"></div>
            <p className="text-[10px] uppercase font-bold text-slate-600 tracking-wider">Authorized Officer</p>
            <p className="text-[10px] text-slate-400">{business.owner.fullName}</p>
          </div>
        </div>
      )}

      {/* Footer */}
      <div className="mt-8 text-center text-[10px] text-slate-400 border-t border-slate-100 pt-3">
        {branding.defaultFooterNote}
      </div>
    </div>
  );
};
