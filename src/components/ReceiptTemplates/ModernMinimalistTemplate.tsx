import React from 'react';
import { BusinessProfile, Receipt } from '../../types';

interface TemplateProps {
  business: BusinessProfile;
  receipt: Receipt;
  previewMode?: boolean;
}

export const ModernMinimalistTemplate: React.FC<TemplateProps> = ({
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
      className={`bg-white text-slate-800 font-sans p-8 md:p-10 mx-auto transition-all ${
        previewMode ? 'max-w-2xl shadow-sm rounded-xl border border-slate-200' : 'max-w-3xl receipt-print-wrapper'
      }`}
    >
      {/* Top Accent Header Line */}
      <div 
        className="h-2 rounded-full mb-8 w-full"
        style={{ backgroundColor: accentColor }}
      />

      {/* Header Info */}
      <div className={`flex flex-col md:flex-row justify-between items-start gap-6 pb-8 border-b border-slate-100 ${
        branding.logoPosition === 'center' ? 'md:items-center text-center md:flex-col' : ''
      }`}>
        <div className={`space-y-2 ${branding.logoPosition === 'right' ? 'md:order-2' : ''}`}>
          {branding.showLogo && business.logoUrl && (
            <div className={`mb-3 ${branding.logoPosition === 'center' ? 'mx-auto' : ''}`}>
              <img 
                src={business.logoUrl} 
                alt={business.name} 
                className="h-16 w-auto max-w-[180px] object-contain rounded-md"
              />
            </div>
          )}
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">{business.name}</h1>
          {business.tagline && (
            <p className="text-xs text-slate-500 font-medium">{business.tagline}</p>
          )}
          <div className="text-xs text-slate-500 space-y-0.5 leading-relaxed pt-1">
            {business.address && <p>{business.address}</p>}
            {(business.city || business.country) && (
              <p>{[business.city, business.country].filter(Boolean).join(', ')}</p>
            )}
            <p>{business.phone} {business.email && `• ${business.email}`}</p>
            {business.taxNumber && (
              <p className="font-mono text-slate-600 font-medium">Tax ID / VAT: {business.taxNumber}</p>
            )}
          </div>
        </div>

        <div className={`text-left md:text-right space-y-2 ${branding.logoPosition === 'right' ? 'md:order-1' : ''}`}>
          <div className="inline-block px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider text-white" style={{ backgroundColor: accentColor }}>
            {receipt.paymentStatus === 'Paid' ? 'Receipt • Paid' : `Receipt • ${receipt.paymentStatus}`}
          </div>
          <div className="pt-2">
            <p className="text-xs uppercase text-slate-400 font-bold tracking-wider">Receipt No.</p>
            <p className="text-lg font-mono font-bold text-slate-900">{receipt.receiptNumber}</p>
          </div>
          <div>
            <p className="text-xs uppercase text-slate-400 font-bold tracking-wider">Date of Issue</p>
            <p className="text-xs text-slate-700 font-medium">
              {new Date(receipt.date).toLocaleDateString('en-US', {
                year: 'numeric',
                month: 'short',
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit'
              })}
            </p>
          </div>
          {receipt.dueDate && (
            <div>
              <p className="text-xs uppercase text-slate-400 font-bold tracking-wider">Due Date</p>
              <p className="text-xs text-amber-600 font-medium">
                {new Date(receipt.dueDate).toLocaleDateString('en-US', {
                  year: 'numeric',
                  month: 'short',
                  day: 'numeric'
                })}
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Bill To & Payment Method */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 py-6 border-b border-slate-100 text-xs">
        <div>
          <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-2">Billed To</span>
          <p className="text-sm font-bold text-slate-900">{receipt.customerName || 'Walk-in Customer'}</p>
          {receipt.customerPhone && <p className="text-slate-600 mt-0.5">{receipt.customerPhone}</p>}
          {receipt.customerEmail && <p className="text-slate-600 mt-0.5">{receipt.customerEmail}</p>}
          {receipt.customerAddress && <p className="text-slate-600 mt-0.5">{receipt.customerAddress}</p>}
        </div>
        <div className="md:text-right">
          <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-2">Payment Details</span>
          <p className="text-slate-700 font-semibold">Method: <span className="text-slate-900">{receipt.paymentMethod}</span></p>
          <p className="text-slate-700 font-semibold mt-1">Status: 
            <span className={`ml-1.5 px-2 py-0.5 rounded text-[11px] font-bold ${
              receipt.paymentStatus === 'Paid' ? 'bg-emerald-50 text-emerald-700' :
              receipt.paymentStatus === 'Pending' ? 'bg-amber-50 text-amber-700' :
              'bg-blue-50 text-blue-700'
            }`}>
              {receipt.paymentStatus}
            </span>
          </p>
        </div>
      </div>

      {/* Line Items Table */}
      <div className="py-6">
        <table className="w-full text-left text-xs border-collapse">
          <thead>
            <tr className="border-b-2 border-slate-200 text-slate-400 uppercase text-[10px] tracking-wider">
              <th className="py-2.5 font-bold">Item & Description</th>
              {branding.showSku && <th className="py-2.5 font-bold text-center">SKU</th>}
              <th className="py-2.5 font-bold text-center">Qty</th>
              <th className="py-2.5 font-bold text-right">Price</th>
              {branding.showDiscountColumn && <th className="py-2.5 font-bold text-right">Disc.</th>}
              {branding.showTaxColumn && <th className="py-2.5 font-bold text-right">Tax</th>}
              <th className="py-2.5 font-bold text-right">Amount</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {receipt.items.map((item) => (
              <tr key={item.id} className="text-slate-700">
                <td className="py-3 pr-2">
                  <div className="font-semibold text-slate-900">{item.name}</div>
                  {item.description && (
                    <div className="text-[11px] text-slate-500 mt-0.5">{item.description}</div>
                  )}
                </td>
                {branding.showSku && (
                  <td className="py-3 px-2 text-center font-mono text-[11px] text-slate-500">
                    {item.sku || '—'}
                  </td>
                )}
                <td className="py-3 px-2 text-center font-semibold text-slate-800">{item.quantity}</td>
                <td className="py-3 px-2 text-right text-slate-600 font-mono">
                  {currencySymbol}{item.unitPrice.toFixed(2)}
                </td>
                {branding.showDiscountColumn && (
                  <td className="py-3 px-2 text-right text-slate-500 font-mono">
                    {item.discount > 0 
                      ? `${item.discountType === 'percentage' ? `${item.discount}%` : `${currencySymbol}${item.discount.toFixed(2)}`}`
                      : '—'}
                  </td>
                )}
                {branding.showTaxColumn && (
                  <td className="py-3 px-2 text-right text-slate-500 font-mono">
                    {item.taxRate > 0 ? `${item.taxRate}%` : '0%'}
                  </td>
                )}
                <td className="py-3 pl-2 text-right font-bold text-slate-900 font-mono">
                  {currencySymbol}{item.total.toFixed(2)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Calculations Breakdown */}
      <div className="border-t border-slate-200 pt-4 flex flex-col md:flex-row justify-between items-start gap-6 text-xs">
        <div className="space-y-4 max-w-sm">
          {branding.showNotes && (receipt.notes || receipt.terms) && (
            <div className="bg-slate-50 p-3.5 rounded-lg border border-slate-100 text-slate-600 space-y-1.5">
              {receipt.notes && (
                <div>
                  <span className="font-bold text-slate-700 block text-[11px]">Notes:</span>
                  <p className="text-[11px] leading-relaxed">{receipt.notes}</p>
                </div>
              )}
              {receipt.terms && (
                <div>
                  <span className="font-bold text-slate-700 block text-[11px]">Terms & Conditions:</span>
                  <p className="text-[11px] leading-relaxed text-slate-500">{receipt.terms}</p>
                </div>
              )}
            </div>
          )}

          {branding.showQrCode && (
            <div className="flex items-center gap-3 pt-2">
              <div className="w-14 h-14 bg-slate-100 border border-slate-200 rounded p-1 flex items-center justify-center">
                {/* Simulated digital verification QR code */}
                <div className="w-full h-full border border-slate-400 grid grid-cols-3 gap-0.5 p-0.5">
                  <div className="bg-slate-800"></div>
                  <div className="bg-slate-300"></div>
                  <div className="bg-slate-800"></div>
                  <div className="bg-slate-300"></div>
                  <div className="bg-slate-800"></div>
                  <div className="bg-slate-300"></div>
                  <div className="bg-slate-800"></div>
                  <div className="bg-slate-300"></div>
                  <div className="bg-slate-800"></div>
                </div>
              </div>
              <div className="text-[10px] text-slate-400">
                <span className="font-bold text-slate-600 block">Digital Verification</span>
                Scan to verify receipt authenticity and digital invoice record.
              </div>
            </div>
          )}
        </div>

        {/* Totals Summary */}
        <div className="w-full md:w-64 space-y-2">
          <div className="flex justify-between text-slate-600 py-1">
            <span>Subtotal:</span>
            <span className="font-mono font-medium">{currencySymbol}{receipt.subtotal.toFixed(2)}</span>
          </div>

          {(receipt.itemDiscountsTotal > 0 || receipt.overallDiscountTotal > 0) && (
            <div className="flex justify-between text-emerald-600 py-1">
              <span>Total Discounts:</span>
              <span className="font-mono font-medium">-{currencySymbol}{(receipt.itemDiscountsTotal + receipt.overallDiscountTotal).toFixed(2)}</span>
            </div>
          )}

          {receipt.taxTotal > 0 && (
            <div className="flex justify-between text-slate-600 py-1">
              <span>Estimated Tax ({receipt.taxRate}%):</span>
              <span className="font-mono font-medium">+{currencySymbol}{receipt.taxTotal.toFixed(2)}</span>
            </div>
          )}

          {receipt.additionalChargeAmount > 0 && (
            <div className="flex justify-between text-slate-600 py-1">
              <span>{receipt.additionalChargeName || 'Additional Fee'}:</span>
              <span className="font-mono font-medium">+{currencySymbol}{receipt.additionalChargeAmount.toFixed(2)}</span>
            </div>
          )}

          <div 
            className="flex justify-between text-base font-bold text-white p-3 rounded-lg mt-3"
            style={{ backgroundColor: accentColor }}
          >
            <span>Grand Total:</span>
            <span className="font-mono">{currencySymbol}{receipt.grandTotal.toFixed(2)}</span>
          </div>

          <div className="pt-2 border-t border-slate-100 space-y-1">
            <div className="flex justify-between text-slate-600">
              <span>Amount Paid:</span>
              <span className="font-mono font-semibold text-slate-900">{currencySymbol}{receipt.amountPaid.toFixed(2)}</span>
            </div>
            {receipt.balanceDue > 0 && (
              <div className="flex justify-between text-rose-600 font-bold">
                <span>Balance Due:</span>
                <span className="font-mono">{currencySymbol}{receipt.balanceDue.toFixed(2)}</span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Footer and Signature */}
      <div className="mt-10 pt-6 border-t border-slate-100 flex flex-col md:flex-row justify-between items-end gap-6 text-[11px] text-slate-400">
        <div className="space-y-1 max-w-md">
          <p className="font-semibold text-slate-600">{branding.defaultFooterNote}</p>
          <p className="text-[10px]">Powered by SmartBiz OS • Professional Business Management</p>
        </div>

        {branding.showSignature && (
          <div className="text-center w-48">
            <div className="border-b border-slate-300 pb-8 mb-1"></div>
            <p className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">Authorized Signature</p>
          </div>
        )}
      </div>
    </div>
  );
};
