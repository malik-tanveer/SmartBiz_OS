import React from 'react';
import { BusinessProfile, Receipt } from '../../types';

interface TemplateProps {
  business: BusinessProfile;
  receipt: Receipt;
  previewMode?: boolean;
}

export const IndustrialBlueprintTemplate: React.FC<TemplateProps> = ({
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
      className={`bg-white text-slate-900 font-mono p-8 md:p-10 mx-auto border-2 border-slate-900 transition-all ${
        previewMode ? 'max-w-2xl shadow-none' : 'max-w-3xl receipt-print-wrapper'
      }`}
      style={{ fontSize: '11px' }}
    >
      {/* Heavy Industrial Header Box */}
      <div className="border-b-2 border-slate-900 pb-6 mb-6 flex flex-col md:flex-row justify-between items-start gap-4">
        <div>
          {branding.showLogo && business.logoUrl && (
            <img 
              src={business.logoUrl} 
              alt={business.name} 
              className="h-12 w-auto max-w-[140px] mb-2 object-contain"
            />
          )}
          <h1 className="text-xl font-bold uppercase tracking-wider text-slate-900">{business.name}</h1>
          <p className="text-[10px] text-slate-600 uppercase font-sans">{business.category}</p>
          <div className="text-[10px] text-slate-600 mt-2 space-y-0.5 font-sans">
            <p>{business.address} | {business.city}</p>
            <p>TEL: {business.phone} | TAX/NTN: {business.taxNumber || 'N/A'}</p>
          </div>
        </div>

        <div className="border-2 border-slate-900 p-3 bg-slate-50 min-w-[200px]">
          <div className="text-[10px] uppercase font-bold text-slate-500">TRANSACTION RECORD</div>
          <div className="text-base font-bold text-slate-900">{receipt.receiptNumber}</div>
          <div className="text-[10px] text-slate-600 mt-1">DATE: {new Date(receipt.date).toISOString().split('T')[0]}</div>
          <div className="text-[10px] uppercase font-bold mt-1" style={{ color: accentColor }}>
            STATUS: {receipt.paymentStatus}
          </div>
        </div>
      </div>

      {/* Grid Specs */}
      <div className="grid grid-cols-2 border border-slate-900 mb-6 divide-x divide-slate-900">
        <div className="p-3">
          <span className="text-[9px] uppercase font-bold text-slate-500 block mb-1">CLIENT BILLING TARGET</span>
          <p className="font-bold text-xs">{receipt.customerName || 'GENERAL CLIENT'}</p>
          {receipt.customerAddress && <p className="text-slate-600 text-[10px]">{receipt.customerAddress}</p>}
          {receipt.customerPhone && <p className="text-slate-600 text-[10px]">PHONE: {receipt.customerPhone}</p>}
        </div>
        <div className="p-3">
          <span className="text-[9px] uppercase font-bold text-slate-500 block mb-1">DISPATCH & SETTLEMENT</span>
          <p className="text-[10px]">TERMS: {receipt.paymentMethod.toUpperCase()}</p>
          <p className="text-[10px]">DUE: {receipt.dueDate ? receipt.dueDate.split('T')[0] : 'UPON RECEIPT'}</p>
        </div>
      </div>

      {/* Structured Table */}
      <table className="w-full text-left border-2 border-slate-900 mb-6 border-collapse">
        <thead>
          <tr className="bg-slate-900 text-white text-[10px] uppercase">
            <th className="p-2 border-r border-slate-700">CODE</th>
            <th className="p-2 border-r border-slate-700">ITEM SPECIFICATION</th>
            <th className="p-2 border-r border-slate-700 text-center">QTY</th>
            <th className="p-2 border-r border-slate-700 text-right">UNIT ({currencySymbol})</th>
            <th className="p-2 text-right">EXTENDED</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-300">
          {receipt.items.map((item) => (
            <tr key={item.id}>
              <td className="p-2 border-r border-slate-300 font-bold text-slate-600">{item.sku || 'N/A'}</td>
              <td className="p-2 border-r border-slate-300">
                <span className="font-bold">{item.name}</span>
                {item.description && <span className="block text-[10px] text-slate-500">{item.description}</span>}
              </td>
              <td className="p-2 border-r border-slate-300 text-center font-bold">{item.quantity}</td>
              <td className="p-2 border-r border-slate-300 text-right">{item.unitPrice.toFixed(2)}</td>
              <td className="p-2 text-right font-bold">{item.total.toFixed(2)}</td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* Bottom Summary Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start mb-6">
        <div className="border border-slate-900 p-3 text-[10px] space-y-2">
          <div>
            <span className="font-bold block uppercase text-slate-600">ENGINEERING / OPS NOTES:</span>
            <p>{receipt.notes || 'None recorded.'}</p>
          </div>
          {receipt.terms && (
            <div className="border-t border-slate-200 pt-2 text-slate-500">
              <span className="font-bold block uppercase">POLICY:</span>
              <p>{receipt.terms}</p>
            </div>
          )}
        </div>

        <div className="border-2 border-slate-900 divide-y divide-slate-900">
          <div className="flex justify-between p-2">
            <span>SUBTOTAL:</span>
            <span>{currencySymbol}{receipt.subtotal.toFixed(2)}</span>
          </div>
          {receipt.taxTotal > 0 && (
            <div className="flex justify-between p-2">
              <span>TAX ({receipt.taxRate}%):</span>
              <span>+{currencySymbol}{receipt.taxTotal.toFixed(2)}</span>
            </div>
          )}
          {receipt.additionalChargeAmount > 0 && (
            <div className="flex justify-between p-2">
              <span>{receipt.additionalChargeName || 'HANDLING'}:</span>
              <span>+{currencySymbol}{receipt.additionalChargeAmount.toFixed(2)}</span>
            </div>
          )}
          <div className="flex justify-between p-2.5 bg-slate-900 text-white font-bold text-sm">
            <span>TOTAL DUE:</span>
            <span>{currencySymbol}{receipt.grandTotal.toFixed(2)}</span>
          </div>
          <div className="flex justify-between p-2 bg-slate-100 font-bold">
            <span>SETTLED:</span>
            <span>{currencySymbol}{receipt.amountPaid.toFixed(2)}</span>
          </div>
        </div>
      </div>

      {/* Blueprint Footer */}
      <div className="flex justify-between items-end border-t border-slate-900 pt-4 text-[9px] text-slate-500 uppercase">
        <div>{branding.defaultFooterNote}</div>
        {branding.showSignature && (
          <div className="text-right">
            <div className="w-32 border-b border-slate-900 mb-1"></div>
            <span>STAMP & VERIFIED</span>
          </div>
        )}
      </div>
    </div>
  );
};
