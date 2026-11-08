import React, { useState } from 'react';
import { useBusiness } from '../context/BusinessContext';
import { ReceiptRenderer } from './ReceiptTemplates/ReceiptRenderer';
import { CURRENCY_OPTIONS } from '../data/categories';
import { ReceiptTemplateType, LogoPosition, Receipt } from '../types';
import { 
  Palette, 
  Save, 
  Eye, 
  Sparkles, 
  Check, 
  Settings2, 
  Building2, 
  Layers, 
  Image as ImageIcon 
} from 'lucide-react';

export const ReceiptCustomizer: React.FC = () => {
  const { 
    activeBusiness, 
    updateBrandingSettings, 
    updateBusinessProfile,
    receipts 
  } = useBusiness();

  const branding = activeBusiness.brandingSettings;

  // Local state for live editing
  const [template, setTemplate] = useState<ReceiptTemplateType>(branding.template || 'modern-minimalist');
  const [accentColor, setAccentColor] = useState<string>(branding.accentColor || '#4F7C82');
  const [logoPosition, setLogoPosition] = useState<LogoPosition>(branding.logoPosition || 'left');
  const [showLogo, setShowLogo] = useState<boolean>(branding.showLogo ?? true);
  const [showSku, setShowSku] = useState<boolean>(branding.showSku ?? true);
  const [showTaxColumn, setShowTaxColumn] = useState<boolean>(branding.showTaxColumn ?? true);
  const [showDiscountColumn, setShowDiscountColumn] = useState<boolean>(branding.showDiscountColumn ?? true);
  const [showNotes, setShowNotes] = useState<boolean>(branding.showNotes ?? true);
  const [showSignature, setShowSignature] = useState<boolean>(branding.showSignature ?? true);
  const [showQrCode, setShowQrCode] = useState<boolean>(branding.showQrCode ?? true);
  const [receiptPrefix, setReceiptPrefix] = useState<string>(branding.receiptPrefix || 'REC-');
  const [nextReceiptNumber, setNextReceiptNumber] = useState<number>(branding.nextReceiptNumber || 1001);
  const [defaultFooterNote, setDefaultFooterNote] = useState<string>(branding.defaultFooterNote || '');
  const [termsAndConditions, setTermsAndConditions] = useState<string>(branding.termsAndConditions || '');

  // Currency & Tax settings
  const [currency, setCurrency] = useState<string>(activeBusiness.currency || 'USD');
  const [defaultTaxRate, setDefaultTaxRate] = useState<number>(activeBusiness.defaultTaxRate || 0);

  // Sample or latest receipt for preview
  const previewReceipt: Receipt = receipts[0] || {
    id: 'sample-preview-receipt',
    businessId: activeBusiness.id,
    receiptNumber: `${receiptPrefix}${nextReceiptNumber}`,
    date: new Date().toISOString(),
    customerName: 'Sarah Jenkins',
    customerPhone: '+1 (555) 782-9011',
    customerEmail: 's.jenkins@example.com',
    customerAddress: '42 Wallaby Way, Sydney',
    items: [
      {
        id: 'sample-it-1',
        name: 'Premium Diagnostic Assessment',
        sku: 'SRV-DIA-01',
        quantity: 1,
        unitPrice: 75.00,
        taxRate: defaultTaxRate,
        discount: 5.00,
        discountType: 'fixed',
        total: 70.00
      },
      {
        id: 'sample-it-2',
        name: 'Immune Defense Care Kit',
        sku: 'PRD-IMM-09',
        quantity: 2,
        unitPrice: 22.50,
        taxRate: defaultTaxRate,
        discount: 0,
        discountType: 'percentage',
        total: 45.00
      }
    ],
    subtotal: 120.00,
    itemDiscountsTotal: 5.00,
    overallDiscountType: 'percentage',
    overallDiscountValue: 0,
    overallDiscountTotal: 0,
    taxRate: defaultTaxRate,
    taxTotal: (115.00 * defaultTaxRate) / 100,
    additionalChargeAmount: 0,
    grandTotal: 115.00 + ((115.00 * defaultTaxRate) / 100),
    paymentMethod: 'Credit Card',
    paymentStatus: 'Paid',
    amountPaid: 115.00 + ((115.00 * defaultTaxRate) / 100),
    balanceDue: 0,
    notes: 'Sample statement notes for live template customization.',
    terms: termsAndConditions,
    createdAt: new Date().toISOString()
  };

  // Preview Business Profile snapshot
  const previewBusinessSnapshot = {
    ...activeBusiness,
    currency,
    currencySymbol: CURRENCY_OPTIONS.find(c => c.code === currency)?.symbol || '$',
    defaultTaxRate,
    brandingSettings: {
      ...branding,
      template,
      accentColor,
      logoPosition,
      showLogo,
      showSku,
      showTaxColumn,
      showDiscountColumn,
      showNotes,
      showSignature,
      showQrCode,
      receiptPrefix,
      nextReceiptNumber,
      defaultFooterNote,
      termsAndConditions,
    }
  };

  const handleSaveAll = () => {
    updateBrandingSettings({
      template,
      accentColor,
      logoPosition,
      showLogo,
      showSku,
      showTaxColumn,
      showDiscountColumn,
      showNotes,
      showSignature,
      showQrCode,
      receiptPrefix,
      nextReceiptNumber,
      defaultFooterNote,
      termsAndConditions,
    });

    const curr = CURRENCY_OPTIONS.find(c => c.code === currency);
    updateBusinessProfile({
      currency,
      currencySymbol: curr?.symbol || '$',
      defaultTaxRate
    });
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-[1600px] mx-auto space-y-6 text-left">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              Receipt Designer & Templates
            </h1>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-brand-100 text-brand-900">
              Real-time Staging
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Customize typography, branding colors, receipt templates, numbering, and legal terms
          </p>
        </div>

        <button
          onClick={handleSaveAll}
          className="px-6 py-2.5 bg-brand-900 hover:bg-brand-800 text-white font-bold text-xs sm:text-sm rounded-xl shadow-premium flex items-center gap-2 transition-all self-start sm:self-auto hover:scale-[1.02]"
        >
          <Save className="w-4 h-4 text-brand-200" />
          <span>Save Branding Settings</span>
        </button>
      </div>

      {/* Main Split Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Controls Column (6 cols) */}
        <div className="lg:col-span-6 space-y-6">
          
          {/* Template Selection */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-soft space-y-4">
            <div className="flex justify-between items-center">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                1. Professional Layout Template
              </span>
              <span className="text-xs font-semibold text-brand-600">5 Distinct Styles</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {[
                { 
                  id: 'modern-minimalist', 
                  title: 'Modern Minimalist', 
                  desc: 'Crisp sans-serif, sleek accent line, versatile for all retail & clinics' 
                },
                { 
                  id: 'corporate-executive', 
                  title: 'Corporate Executive', 
                  desc: 'Formal letterhead banner, authorized officer line & official seal box' 
                },
                { 
                  id: 'thermal-pos', 
                  title: 'POS Thermal (80mm)', 
                  desc: 'Monospace register receipt with dashed lines, barcode & register slip' 
                },
                { 
                  id: 'boutique-elegance', 
                  title: 'Boutique Elegance', 
                  desc: 'Gradient hero card, rounded luxury aesthetics for fashion & spas' 
                },
                { 
                  id: 'industrial-blueprint', 
                  title: 'Industrial Blueprint', 
                  desc: 'High-contrast heavy borders for contracting, hardware & engineering' 
                },
              ].map((tmpl) => (
                <button
                  key={tmpl.id}
                  type="button"
                  onClick={() => setTemplate(tmpl.id as ReceiptTemplateType)}
                  className={`p-3.5 rounded-xl border text-left transition-all relative ${
                    template === tmpl.id
                      ? 'bg-brand-900 text-white border-brand-900 shadow-soft'
                      : 'bg-white text-slate-800 border-slate-200 hover:border-brand-300'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs font-bold">{tmpl.title}</span>
                    {template === tmpl.id && <Check className="w-4 h-4 text-brand-200" />}
                  </div>
                  <p className={`text-[11px] leading-relaxed ${template === tmpl.id ? 'text-brand-200' : 'text-slate-500'}`}>
                    {tmpl.desc}
                  </p>
                </button>
              ))}
            </div>
          </div>

          {/* Color & Logo Options */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-soft space-y-4">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400 block">
              2. Brand Palette & Logo Positioning
            </span>

            {/* Accent Color */}
            <div className="space-y-2">
              <label className="block text-xs font-bold text-slate-700">Brand Accent Color</label>
              <div className="flex items-center gap-3">
                <input
                  type="color"
                  value={accentColor}
                  onChange={(e) => setAccentColor(e.target.value)}
                  className="w-10 h-10 rounded-xl border border-slate-300 p-0.5 cursor-pointer"
                />
                <div className="flex flex-wrap gap-2">
                  {[
                    { code: '#4F7C82', name: 'Brand Primary' },
                    { code: '#0B2E33', name: 'Midnight Dark' },
                    { code: '#93B1B5', name: 'Slate Teal' },
                    { code: '#B8E3E9', name: 'Ice Blue' },
                    { code: '#2563EB', name: 'Classic Blue' },
                    { code: '#059669', name: 'Emerald' },
                    { code: '#DC2626', name: 'Crimson' }
                  ].map((c) => (
                    <button
                      key={c.code}
                      type="button"
                      onClick={() => setAccentColor(c.code)}
                      className={`px-2.5 py-1 rounded-lg text-xs font-mono font-semibold text-slate-700 border flex items-center gap-1.5 ${accentColor === c.code ? 'border-slate-800 bg-slate-100' : 'border-slate-200'}`}
                    >
                      <span className="w-3 h-3 rounded-full" style={{ backgroundColor: c.code }} />
                      <span>{c.code}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Logo Position */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-slate-100">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Logo Placement</label>
                <select
                  value={logoPosition}
                  onChange={(e) => setLogoPosition(e.target.value as LogoPosition)}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300"
                >
                  <option value="left">Left Aligned</option>
                  <option value="center">Centered</option>
                  <option value="right">Right Aligned</option>
                  <option value="hidden">Hide Logo</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Currency Code</label>
                <select
                  value={currency}
                  onChange={(e) => setCurrency(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 font-medium"
                >
                  {CURRENCY_OPTIONS.map((c) => (
                    <option key={c.code} value={c.code}>
                      {c.code} — {c.name} ({c.symbol.trim()})
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Display Elements & Columns Toggles */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-soft space-y-3">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400 block">
              3. Receipt Visible Elements
            </span>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <label className="flex items-center gap-2 cursor-pointer p-2 rounded-lg hover:bg-slate-50">
                <input
                  type="checkbox"
                  checked={showLogo}
                  onChange={(e) => setShowLogo(e.target.checked)}
                  className="rounded text-brand-600 focus:ring-brand-500 w-4 h-4"
                />
                <span className="font-semibold text-slate-700">Display Logo</span>
              </label>

              <label className="flex items-center gap-2 cursor-pointer p-2 rounded-lg hover:bg-slate-50">
                <input
                  type="checkbox"
                  checked={showSku}
                  onChange={(e) => setShowSku(e.target.checked)}
                  className="rounded text-brand-600 focus:ring-brand-500 w-4 h-4"
                />
                <span className="font-semibold text-slate-700">Display Item SKU</span>
              </label>

              <label className="flex items-center gap-2 cursor-pointer p-2 rounded-lg hover:bg-slate-50">
                <input
                  type="checkbox"
                  checked={showTaxColumn}
                  onChange={(e) => setShowTaxColumn(e.target.checked)}
                  className="rounded text-brand-600 focus:ring-brand-500 w-4 h-4"
                />
                <span className="font-semibold text-slate-700">Tax Breakdown</span>
              </label>

              <label className="flex items-center gap-2 cursor-pointer p-2 rounded-lg hover:bg-slate-50">
                <input
                  type="checkbox"
                  checked={showDiscountColumn}
                  onChange={(e) => setShowDiscountColumn(e.target.checked)}
                  className="rounded text-brand-600 focus:ring-brand-500 w-4 h-4"
                />
                <span className="font-semibold text-slate-700">Discount Column</span>
              </label>

              <label className="flex items-center gap-2 cursor-pointer p-2 rounded-lg hover:bg-slate-50">
                <input
                  type="checkbox"
                  checked={showSignature}
                  onChange={(e) => setShowSignature(e.target.checked)}
                  className="rounded text-brand-600 focus:ring-brand-500 w-4 h-4"
                />
                <span className="font-semibold text-slate-700">Signature Block</span>
              </label>

              <label className="flex items-center gap-2 cursor-pointer p-2 rounded-lg hover:bg-slate-50">
                <input
                  type="checkbox"
                  checked={showQrCode}
                  onChange={(e) => setShowQrCode(e.target.checked)}
                  className="rounded text-brand-600 focus:ring-brand-500 w-4 h-4"
                />
                <span className="font-semibold text-slate-700">Verification QR</span>
              </label>
            </div>
          </div>

          {/* Numbering & Legal Footer */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-soft space-y-4">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400 block">
              4. Numbering Format & Footer Terms
            </span>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Receipt Prefix</label>
                <input
                  type="text"
                  value={receiptPrefix}
                  onChange={(e) => setReceiptPrefix(e.target.value)}
                  placeholder="e.g. INV- / REC-"
                  className="w-full px-3 py-2 text-xs font-mono font-bold rounded-xl border border-slate-300"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Next Number</label>
                <input
                  type="number"
                  value={nextReceiptNumber}
                  onChange={(e) => setNextReceiptNumber(parseInt(e.target.value) || 1000)}
                  className="w-full px-3 py-2 text-xs font-mono font-bold rounded-xl border border-slate-300"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Default Footer Message</label>
              <input
                type="text"
                value={defaultFooterNote}
                onChange={(e) => setDefaultFooterNote(e.target.value)}
                placeholder="Thank you for your business!"
                className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Standard Terms & Conditions</label>
              <textarea
                rows={2}
                value={termsAndConditions}
                onChange={(e) => setTermsAndConditions(e.target.value)}
                placeholder="Return policies, guarantees..."
                className="w-full px-3 py-1.5 text-xs rounded-xl border border-slate-300"
              />
            </div>
          </div>

        </div>

        {/* Live Preview Column (6 cols) */}
        <div className="lg:col-span-6 sticky top-24 space-y-4">
          <div className="flex items-center justify-between px-1">
            <div className="flex items-center gap-2">
              <Eye className="w-4 h-4 text-brand-500" />
              <span className="text-xs font-bold uppercase tracking-wider text-slate-700">
                Live Receipt Preview
              </span>
            </div>
            <span className="text-[10px] font-bold text-brand-700 bg-brand-50 px-2.5 py-0.5 rounded-full border border-brand-200">
              Template: {template}
            </span>
          </div>

          <div className="bg-slate-100 p-4 rounded-3xl border border-slate-200 shadow-inner max-h-[820px] overflow-y-auto">
            <ReceiptRenderer
              business={previewBusinessSnapshot}
              receipt={previewReceipt}
              overrideTemplate={template}
              previewMode={true}
            />
          </div>
        </div>

      </div>
    </div>
  );
};
