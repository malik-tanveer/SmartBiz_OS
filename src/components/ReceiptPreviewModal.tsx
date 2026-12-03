import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useEscapeKey } from '../hooks/useEscapeKey';
import { useDialogFocus } from '../hooks/useDialogFocus';
import { useBusiness } from '../context/BusinessContext';
import { ReceiptRenderer } from './ReceiptTemplates/ReceiptRenderer';
import { ReceiptTemplateType } from '../types';
import { 
  X, 
  Printer, 
  Download, 
  Share2, 
  CheckCircle, 
  Clock, 
  Trash2, 
  Copy, 
  Layers, 
  Loader2,
  Pencil
} from 'lucide-react';

interface ReceiptPreviewModalProps {
  receiptId: string | null;
  onClose: () => void;
  onOpenShareModal: (receiptId: string) => void;
}

export const ReceiptPreviewModal: React.FC<ReceiptPreviewModalProps> = ({
  receiptId,
  onClose,
  onOpenShareModal,
}) => {
  const navigate = useNavigate();
  const { 
    activeBusiness, 
    receipts, 
    markReceiptStatus, 
    deleteReceipt,
    addToast,
    currentUser,
    workspaceBasePath
  } = useBusiness();
  const canManageReceipts = currentUser?.role !== 'employee';

  const [overrideTemplate, setOverrideTemplate] = useState<ReceiptTemplateType | undefined>(undefined);
  const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);
  const printAreaRef = useRef<HTMLDivElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  useEscapeKey(Boolean(receiptId), onClose);
  useDialogFocus(Boolean(receiptId), dialogRef);

  if (!receiptId) return null;

  const receipt = receipts.find(r => r.id === receiptId);
  if (!receipt) return null;

  // Print function
  const handlePrint = () => {
    window.print();
  };

  // PDF Download function using html2canvas & jsPDF
  const handleDownloadPdf = async () => {
    const element = document.getElementById('receipt-content-target');
    if (!element) return;

    try {
      setIsGeneratingPdf(true);
      const [{ default: html2canvas }, { jsPDF }] = await Promise.all([
        import('html2canvas'),
        import('jspdf'),
      ]);
      addToast({
        type: 'info',
        title: 'Generating PDF',
        message: `Rendering high-resolution PDF for Receipt #${receipt.receiptNumber}...`
      });

      const canvas = await html2canvas(element, {
        scale: 2,
        useCORS: true,
        logging: false,
        backgroundColor: '#ffffff'
      });

      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4'
      });

      const imgWidth = 210; // A4 width mm
      const pageHeight = 297; // A4 height mm
      const imgHeight = (canvas.height * imgWidth) / canvas.width;
      let heightLeft = imgHeight;
      let position = 0;

      pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
      heightLeft -= pageHeight;

      while (heightLeft >= 0) {
        position = heightLeft - imgHeight;
        pdf.addPage();
        pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
        heightLeft -= pageHeight;
      }

      pdf.save(`Receipt-${receipt.receiptNumber}.pdf`);

      addToast({
        type: 'success',
        title: 'PDF Downloaded',
        message: `Receipt #${receipt.receiptNumber} saved to your device.`
      });
    } catch (err) {
      console.error('PDF error', err);
      addToast({
        type: 'error',
        title: 'PDF Generation Failed',
        message: 'Could not export PDF. You can also use the Print button to Save as PDF.'
      });
    } finally {
      setIsGeneratingPdf(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/70 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6 print:p-0 print:bg-white">
      <div ref={dialogRef} role="dialog" aria-modal="true" aria-labelledby="receipt-viewer-title" tabIndex={-1} className="bg-white rounded-3xl max-w-4xl w-full shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[95vh] print:max-h-none print:shadow-none print:border-none print:rounded-none">
        
        {/* Modal Top Control Bar (Hidden when printing) */}
        <div className="bg-slate-900 text-white p-4 sm:px-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3 no-print">
          <div className="flex items-center gap-3">
            <span className="font-mono font-bold text-sm bg-white/10 px-2.5 py-1 rounded-lg">
              {receipt.receiptNumber}
            </span>
            <div>
              <h2 id="receipt-viewer-title" className="text-sm font-bold text-white">Receipt Viewer</h2>
              <span className="text-[11px] text-slate-400">
                {receipt.customerName} • {new Date(receipt.date).toLocaleDateString()}
              </span>
            </div>
          </div>

          {/* Action buttons */}
          <div className="flex items-center gap-2 flex-wrap">
            {/* Template Switcher */}
            <select
              value={overrideTemplate || receipt.templateSnapshot || activeBusiness.brandingSettings.template}
              onChange={(e) => setOverrideTemplate(e.target.value as ReceiptTemplateType)}
              className="bg-white/10 hover:bg-white/20 text-white text-xs font-semibold px-2.5 py-1.5 rounded-xl border border-white/20 focus:outline-none"
            >
              <option value="modern-minimalist" className="text-slate-900">Template: Modern Minimalist</option>
              <option value="corporate-executive" className="text-slate-900">Template: Corporate Executive</option>
              <option value="thermal-pos" className="text-slate-900">Template: POS Thermal (80mm)</option>
              <option value="boutique-elegance" className="text-slate-900">Template: Boutique Elegance</option>
              <option value="industrial-blueprint" className="text-slate-900">Template: Industrial Blueprint</option>
            </select>

            {/* Print Button */}
            <button
              onClick={handlePrint}
              className="px-3 py-1.5 bg-white/10 hover:bg-white/20 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors border border-white/20"
              title="Print Receipt"
            >
              <Printer className="w-3.5 h-3.5 text-brand-200" />
              <span>Print</span>
            </button>

            {/* Download PDF Button */}
            <button
              onClick={handleDownloadPdf}
              disabled={isGeneratingPdf}
              className="px-3.5 py-1.5 bg-brand-500 hover:bg-brand-400 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors shadow-soft"
              title="Download PDF"
            >
              {isGeneratingPdf ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Download className="w-3.5 h-3.5" />
              )}
              <span>PDF</span>
            </button>

            {/* Share Button */}
            <button
              onClick={() => onOpenShareModal(receipt.id)}
              className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors"
              title="Share Receipt (WhatsApp/Email)"
            >
              <Share2 className="w-3.5 h-3.5" />
              <span>Share</span>
            </button>

            {canManageReceipts && <button
              onClick={() => {
                onClose();
                navigate(`${workspaceBasePath}/receipts/${receipt.id}/edit`);
              }}
              className="px-3 py-1.5 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors"
              title="Edit Receipt"
            >
              <Pencil className="w-3.5 h-3.5" />
              <span>Edit</span>
            </button>}

            {/* Close Button */}
            <button
              onClick={onClose}
              className="p-1.5 text-white/70 hover:text-white rounded-lg hover:bg-white/10 ml-1"
              aria-label="Close receipt preview"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Status & Payment Quick Bar (No print) */}
        <div className="bg-slate-50 border-b border-slate-200 px-6 py-2.5 flex items-center justify-between text-xs no-print">
          <div className="flex items-center gap-3">
            <span className="text-slate-500 font-semibold">Payment Status:</span>
            <span className={`px-2.5 py-0.5 rounded-full font-bold text-[11px] ${
              receipt.paymentStatus === 'Paid' ? 'bg-emerald-100 text-emerald-800' :
              receipt.paymentStatus === 'Pending' ? 'bg-amber-100 text-amber-800' :
              'bg-blue-100 text-blue-800'
            }`}>
              {receipt.paymentStatus}
            </span>
          </div>

          {canManageReceipts && <div className="flex items-center gap-2">
            {receipt.paymentStatus !== 'Paid' && (
              <button
                onClick={() => markReceiptStatus(receipt.id, 'Paid')}
                className="text-xs font-bold text-emerald-700 hover:text-emerald-800 bg-emerald-50 hover:bg-emerald-100 px-2.5 py-1 rounded-lg border border-emerald-200 flex items-center gap-1"
              >
                <CheckCircle className="w-3.5 h-3.5" />
                <span>Mark as Paid</span>
              </button>
            )}
            {receipt.paymentStatus === 'Paid' && (
              <button
                onClick={() => markReceiptStatus(receipt.id, 'Pending')}
                className="text-xs font-semibold text-amber-700 hover:text-amber-800 bg-amber-50 hover:bg-amber-100 px-2.5 py-1 rounded-lg border border-amber-200 flex items-center gap-1"
              >
                <Clock className="w-3.5 h-3.5" />
                <span>Mark as Pending</span>
              </button>
            )}
          </div>}
        </div>

        {/* Scrollable Receipt Body */}
        <div className="p-4 sm:p-8 overflow-y-auto bg-slate-100/70 flex-1 print:p-0 print:bg-white print:overflow-visible">
          <ReceiptRenderer
            business={activeBusiness}
            receipt={receipt}
            overrideTemplate={overrideTemplate}
            previewMode={false}
          />
        </div>

        {/* Modal Footer Controls */}
        <div className="p-4 bg-white border-t border-slate-200 flex items-center justify-between no-print">
          {canManageReceipts && <button
            onClick={() => {
              if (confirm('Are you sure you want to delete this receipt record?')) {
                deleteReceipt(receipt.id);
                onClose();
              }
            }}
            className="text-xs font-semibold text-rose-600 hover:text-rose-800 flex items-center gap-1 px-3 py-1.5 rounded-lg hover:bg-rose-50 transition-colors"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Delete Record</span>
          </button>}

          <button
            onClick={onClose}
            className="px-5 py-2 bg-slate-900 text-white rounded-xl text-xs font-bold hover:bg-slate-800"
          >
            Close Viewer
          </button>
        </div>

      </div>
    </div>
  );
};
