import React, { useRef, useState } from 'react';
import { useEscapeKey } from '../hooks/useEscapeKey';
import { useDialogFocus } from '../hooks/useDialogFocus';
import { useBusiness } from '../context/BusinessContext';
import { 
  X, 
  Share2, 
  Copy, 
  Check, 
  Mail, 
  MessageSquare, 
  ExternalLink 
} from 'lucide-react';

interface ShareReceiptModalProps {
  receiptId: string | null;
  onClose: () => void;
}

export const ShareReceiptModal: React.FC<ShareReceiptModalProps> = ({
  receiptId,
  onClose,
}) => {
  const { activeBusiness, receipts, addToast } = useBusiness();
  const [copied, setCopied] = useState(false);
  const dialogRef = useRef<HTMLDivElement>(null);
  useEscapeKey(Boolean(receiptId), onClose);
  useDialogFocus(Boolean(receiptId), dialogRef);

  if (!receiptId) return null;

  const receipt = receipts.find(r => r.id === receiptId);
  if (!receipt) return null;

  const currencySymbol = activeBusiness.currencySymbol || '$';

  // Format message text
  const itemsText = receipt.items
    .map(i => `• ${i.name} (x${i.quantity}) - ${currencySymbol}${i.total.toFixed(2)}`)
    .join('\n');

  const shareText = `*RECEIPT FROM ${activeBusiness.name.toUpperCase()}*\n` +
    `Receipt #: ${receipt.receiptNumber}\n` +
    `Date: ${new Date(receipt.date).toLocaleDateString()}\n` +
    `Billed To: ${receipt.customerName}\n\n` +
    `*Items:*\n${itemsText}\n\n` +
    `*Grand Total:* ${currencySymbol}${receipt.grandTotal.toFixed(2)}\n` +
    `*Payment Status:* ${receipt.paymentStatus} (${receipt.paymentMethod})\n\n` +
    `${activeBusiness.brandingSettings.defaultFooterNote}\n` +
    `${activeBusiness.phone} | ${activeBusiness.email || ''}`;

  const encodedMessage = encodeURIComponent(shareText);
  const whatsAppUrl = `https://wa.me/${receipt.customerPhone ? receipt.customerPhone.replace(/[^0-9]/g, '') : ''}?text=${encodedMessage}`;
  const mailtoUrl = `mailto:${receipt.customerEmail || ''}?subject=Receipt ${receipt.receiptNumber} from ${activeBusiness.name}&body=${encodedMessage}`;

  const handleCopyText = () => {
    navigator.clipboard.writeText(shareText);
    setCopied(true);
    addToast({
      type: 'success',
      title: 'Copied to Clipboard',
      message: 'Receipt summary text copied. Ready to paste in any app.'
    });
    setTimeout(() => setCopied(false), 2500);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div ref={dialogRef} role="dialog" aria-modal="true" aria-labelledby="share-receipt-title" tabIndex={-1} className="bg-white rounded-3xl max-w-lg w-full shadow-2xl border border-slate-200 overflow-hidden text-left animate-in fade-in zoom-in-95">
        
        {/* Header */}
        <div className="bg-brand-900 text-white p-6 relative">
          <button
            onClick={onClose}
            className="absolute top-5 right-5 text-white/70 hover:text-white p-1 rounded-lg hover:bg-white/10"
            aria-label="Close share receipt dialog"
          >
            <X className="w-5 h-5" />
          </button>
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-white/10 border border-white/20">
              <Share2 className="w-6 h-6 text-brand-200" />
            </div>
            <div>
              <h3 id="share-receipt-title" className="text-lg font-bold">Share Receipt</h3>
              <p className="text-xs text-brand-200">
                Receipt #{receipt.receiptNumber} • {receipt.customerName}
              </p>
            </div>
          </div>
        </div>

        {/* Modal Body */}
        <div className="p-6 space-y-5">
          {/* Action Channels */}
          <div className="grid grid-cols-2 gap-3">
            {/* WhatsApp */}
            <a
              href={whatsAppUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="p-3.5 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 rounded-2xl flex flex-col items-center justify-center gap-1.5 text-center transition-all group"
            >
              <div className="w-10 h-10 rounded-full bg-emerald-600 text-white flex items-center justify-center shadow-xs">
                <MessageSquare className="w-5 h-5" />
              </div>
              <span className="text-xs font-bold text-emerald-900">Send WhatsApp</span>
              <span className="text-[10px] text-emerald-700">Pre-formatted text</span>
            </a>

            {/* Email */}
            <a
              href={mailtoUrl}
              className="p-3.5 bg-blue-50 hover:bg-blue-100 border border-blue-200 rounded-2xl flex flex-col items-center justify-center gap-1.5 text-center transition-all group"
            >
              <div className="w-10 h-10 rounded-full bg-blue-600 text-white flex items-center justify-center shadow-xs">
                <Mail className="w-5 h-5" />
              </div>
              <span className="text-xs font-bold text-blue-900">Email Receipt</span>
              <span className="text-[10px] text-blue-700">Open Email Client</span>
            </a>
          </div>

          {/* Formatted Text Preview */}
          <div className="space-y-1.5">
            <div className="flex justify-between items-center text-xs">
              <span className="font-bold text-slate-700">Message Preview:</span>
              <button
                onClick={handleCopyText}
                className="text-brand-600 hover:text-brand-900 font-bold flex items-center gap-1"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? 'Copied!' : 'Copy Text'}</span>
              </button>
            </div>

            <textarea
              readOnly
              rows={8}
              value={shareText}
              className="w-full p-3 font-mono text-[11px] bg-slate-50 border border-slate-200 rounded-xl text-slate-700 focus:outline-none resize-none leading-relaxed"
            />
          </div>

          <div className="pt-2 flex justify-end">
            <button
              onClick={onClose}
              className="px-5 py-2.5 bg-slate-900 text-white text-xs font-bold rounded-xl hover:bg-slate-800"
            >
              Done
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};
