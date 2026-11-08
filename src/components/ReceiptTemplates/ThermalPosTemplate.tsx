import React from 'react';
import { BusinessProfile, Receipt } from '../../types';

interface TemplateProps {
  business: BusinessProfile;
  receipt: Receipt;
  previewMode?: boolean;
}

export const ThermalPosTemplate: React.FC<TemplateProps> = ({
  business,
  receipt,
  previewMode = false,
}) => {
  const branding = business.brandingSettings;
  const currencySymbol = business.currencySymbol || '$';

  return (
    <div 
      id="receipt-content-target" 
      className={`bg-white text-slate-900 font-mono p-6 md:p-8 mx-auto border border-dashed border-slate-300 transition-all ${
        previewMode ? 'max-w-md shadow-sm rounded' : 'max-w-sm receipt-print-wrapper'
      }`}
      style={{ fontSize: '12px', lineHeight: '1.4' }}
    >
      {/* Top Header */}
      <div className="text-center space-y-1 mb-4">
        {branding.showLogo && business.logoUrl && (
          <div className="flex justify-center mb-2">
            <img 
              src={business.logoUrl} 
              alt={business.name} 
              className="h-12 w-auto max-w-[120px] object-contain grayscale"
            />
          </div>
        )}
        <h1 className="text-base font-bold uppercase tracking-wide">{business.name}</h1>
        {business.tagline && <p className="text-[10px] text-slate-600">{business.tagline}</p>}
        {business.address && <p className="text-[11px] text-slate-600">{business.address}</p>}
        {(business.city || business.country) && (
          <p className="text-[11px] text-slate-600">{[business.city, business.country].filter(Boolean).join(', ')}</p>
        )}
        <p className="text-[11px] text-slate-600">TEL: {business.phone}</p>
        {business.taxNumber && <p className="text-[10px] text-slate-600 font-bold">TAX ID: {business.taxNumber}</p>}
      </div>

      {/* Dashed line */}
      <div className="border-b border-dashed border-slate-400 my-3"></div>

      {/* Transaction Details */}
      <div className="text-[11px] space-y-0.5">
        <div className="flex justify-between">
          <span>RECEIPT:</span>
          <span className="font-bold">{receipt.receiptNumber}</span>
        </div>
        <div className="flex justify-between">
          <span>DATE:</span>
          <span>{new Date(receipt.date).toLocaleDateString()} {new Date(receipt.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
        </div>
        <div className="flex justify-between">
          <span>CUSTOMER:</span>
          <span>{receipt.customerName || 'WALK-IN'}</span>
        </div>
        {receipt.customerPhone && (
          <div className="flex justify-between">
            <span>PHONE:</span>
            <span>{receipt.customerPhone}</span>
          </div>
        )}
        <div className="flex justify-between">
          <span>CASHIER/REG:</span>
          <span>01 / MAIN</span>
        </div>
      </div>

      {/* Dashed line */}
      <div className="border-b border-dashed border-slate-400 my-3"></div>

      {/* Items List */}
      <div className="space-y-2">
        <div className="flex justify-between text-[11px] font-bold border-b border-slate-300 pb-1">
          <span className="w-6/12">ITEM</span>
          <span className="w-2/12 text-center">QTY</span>
          <span className="w-4/12 text-right">PRICE</span>
        </div>

        {receipt.items.map((item) => (
          <div key={item.id} className="text-[11px] py-0.5">
            <div className="font-bold">{item.name}</div>
            <div className="flex justify-between text-slate-700">
              <span className="text-[10px] text-slate-500">
                {item.quantity} x {currencySymbol}{item.unitPrice.toFixed(2)}
                {item.discount > 0 && ` (Disc -${item.discountType === 'percentage' ? `${item.discount}%` : `${currencySymbol}${item.discount.toFixed(2)}`})`}
              </span>
              <span className="font-bold text-slate-900">{currencySymbol}{item.total.toFixed(2)}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Dashed line */}
      <div className="border-b border-dashed border-slate-400 my-3"></div>

      {/* Calculations */}
      <div className="space-y-1 text-[11px]">
        <div className="flex justify-between">
          <span>SUBTOTAL:</span>
          <span>{currencySymbol}{receipt.subtotal.toFixed(2)}</span>
        </div>

        {(receipt.itemDiscountsTotal > 0 || receipt.overallDiscountTotal > 0) && (
          <div className="flex justify-between">
            <span>DISCOUNTS:</span>
            <span>-{currencySymbol}{(receipt.itemDiscountsTotal + receipt.overallDiscountTotal).toFixed(2)}</span>
          </div>
        )}

        {receipt.taxTotal > 0 && (
          <div className="flex justify-between">
            <span>TAX ({receipt.taxRate}%):</span>
            <span>+{currencySymbol}{receipt.taxTotal.toFixed(2)}</span>
          </div>
        )}

        {receipt.additionalChargeAmount > 0 && (
          <div className="flex justify-between">
            <span>{receipt.additionalChargeName || 'SURCHARGE'}:</span>
            <span>+{currencySymbol}{receipt.additionalChargeAmount.toFixed(2)}</span>
          </div>
        )}

        {/* Double border for total */}
        <div className="border-t-2 border-b-2 border-slate-800 py-1.5 my-1 flex justify-between font-bold text-sm">
          <span>TOTAL:</span>
          <span>{currencySymbol}{receipt.grandTotal.toFixed(2)}</span>
        </div>

        <div className="flex justify-between">
          <span>PAID ({receipt.paymentMethod.toUpperCase()}):</span>
          <span>{currencySymbol}{receipt.amountPaid.toFixed(2)}</span>
        </div>

        {receipt.balanceDue > 0 ? (
          <div className="flex justify-between font-bold text-rose-600">
            <span>BALANCE DUE:</span>
            <span>{currencySymbol}{receipt.balanceDue.toFixed(2)}</span>
          </div>
        ) : (
          <div className="flex justify-between text-slate-600">
            <span>CHANGE:</span>
            <span>{currencySymbol}{(Math.max(0, receipt.amountPaid - receipt.grandTotal)).toFixed(2)}</span>
          </div>
        )}
      </div>

      {/* Dashed line */}
      <div className="border-b border-dashed border-slate-400 my-3"></div>

      {/* Thermal Barcode & QR Simulation */}
      <div className="text-center py-2 space-y-2">
        {/* CSS Barcode simulation */}
        <div className="flex justify-center items-center h-10 gap-[2px] overflow-hidden px-4">
          {[4,2,3,1,5,2,4,3,1,2,5,3,2,4,1,3,2,5,4,2,1,3,4,2,5,3,1,2,4].map((h, i) => (
            <div 
              key={i} 
              className="bg-black w-[2px]" 
              style={{ height: `${h * 7}px` }}
            />
          ))}
        </div>
        <div className="text-[10px] tracking-widest font-mono text-slate-700">
          *{receipt.receiptNumber.replace(/[^A-Za-z0-9]/g, '')}*
        </div>
      </div>

      {/* Footer Notes */}
      <div className="text-center text-[10px] text-slate-600 space-y-1 mt-2">
        <p className="font-bold">{branding.defaultFooterNote}</p>
        {receipt.terms && <p className="text-[9px] text-slate-500">{receipt.terms}</p>}
        <p className="text-[9px] uppercase tracking-wider pt-2 text-slate-400">THANK YOU FOR YOUR VISIT</p>
      </div>
    </div>
  );
};
