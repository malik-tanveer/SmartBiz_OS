import React, { useState, useMemo, useEffect } from 'react';
import { useEscapeKey } from '../hooks/useEscapeKey';
import { useBusiness } from '../context/BusinessContext';

const formatLocalDateInput = (value: Date) => {
  const year = value.getFullYear();
  const month = String(value.getMonth() + 1).padStart(2, '0');
  const day = String(value.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

const formatLocalTimeInput = (value: Date) =>
  `${String(value.getHours()).padStart(2, '0')}:${String(value.getMinutes()).padStart(2, '0')}`;

const toLocalDateTimeIso = (dateValue: string, timeValue: string) => {
  if (!dateValue) return new Date().toISOString();
  const [year, month, day] = dateValue.split('-').map(Number);
  const [hours = 0, minutes = 0] = (timeValue || '00:00').split(':').map(Number);
  return new Date(year, month - 1, day, hours, minutes).toISOString();
};
import { useNavigate } from 'react-router-dom';
import { 
  Customer, 
  PaymentMethod, 
  PaymentStatus, 
  Product, 
  Receipt, 
  ReceiptItem, 
  ReceiptTemplateType 
} from '../types';
import { ReceiptRenderer } from './ReceiptTemplates/ReceiptRenderer';
import { 
  Plus, 
  Trash2, 
  Printer, 
  Download, 
  Share2, 
  Save, 
  Search, 
  UserPlus, 
  Calendar, 
  DollarSign, 
  Percent, 
  Check, 
  Layers, 
  Eye, 
  FileText,
  Sparkles,
  ShoppingBag
} from 'lucide-react';
import confetti from 'canvas-confetti';

interface ReceiptBuilderProps {
  onSavedAndOpen: (receiptId: string) => void;
  editingReceiptId?: string;
}

export const ReceiptBuilder: React.FC<ReceiptBuilderProps> = ({ onSavedAndOpen, editingReceiptId }) => {
  const navigate = useNavigate();
  const { 
    activeBusiness, 
    products, 
    customers, 
    addCustomer, 
    createReceipt,
    updateReceipt,
    adjustStock,
    receipts,
    addToast,
    workspaceBasePath
  } = useBusiness();

  const branding = activeBusiness.brandingSettings;
  const currencySymbol = activeBusiness.currencySymbol || '$';

  // Receipt meta
  const [receiptNumber, setReceiptNumber] = useState<string>(() => {
    const prefix = branding.receiptPrefix || 'REC-';
    const num = branding.nextReceiptNumber || 1001;
    return `${prefix}${num}`;
  });

  const [date, setDate] = useState<string>(() => formatLocalDateInput(new Date()));
  const [issueTime, setIssueTime] = useState<string>(() => formatLocalTimeInput(new Date()));
  const [dueDate, setDueDate] = useState<string>('');

  // Customer state
  const [selectedCustomerId, setSelectedCustomerId] = useState<string>('');
  const [customerName, setCustomerName] = useState<string>('');
  const [customerPhone, setCustomerPhone] = useState<string>('');
  const [customerEmail, setCustomerEmail] = useState<string>('');
  const [customerAddress, setCustomerAddress] = useState<string>('');
  const [isQuickAddCustomerOpen, setIsQuickAddCustomerOpen] = useState(false);
  useEscapeKey(isQuickAddCustomerOpen, () => setIsQuickAddCustomerOpen(false));

  // Line Items
  const [items, setItems] = useState<ReceiptItem[]>([]);

  // Discounts, Taxes, Additional Charges
  const [overallDiscountType, setOverallDiscountType] = useState<'percentage' | 'fixed'>('percentage');
  const [overallDiscountValue, setOverallDiscountValue] = useState<number>(0);
  const [taxRate, setTaxRate] = useState<number>(activeBusiness.defaultTaxRate || 0);
  const [additionalChargeName, setAdditionalChargeName] = useState<string>('');
  const [additionalChargeAmount, setAdditionalChargeAmount] = useState<number>(0);

  // Payment
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('Cash');
  const [paymentStatus, setPaymentStatus] = useState<PaymentStatus>('Paid');
  const [customAmountPaid, setCustomAmountPaid] = useState<string>('');

  // Notes & Snapshot template
  const [notes, setNotes] = useState<string>('');
  const [terms, setTerms] = useState<string>(branding.termsAndConditions || '');
  const [activeTemplate, setActiveTemplate] = useState<ReceiptTemplateType>(branding.template || 'modern-minimalist');
  const [accentColor, setAccentColor] = useState<string>(branding.accentColor || '#4F7C82');

  // Product search filter for picker
  const [productSearch, setProductSearch] = useState('');
  const [productCategoryFilter, setProductCategoryFilter] = useState('All');

  useEffect(() => {
    if (!editingReceiptId) return;
    const existing = receipts.find(receipt => receipt.id === editingReceiptId);
    if (!existing) return;

    const existingDate = new Date(existing.date);
    setReceiptNumber(existing.receiptNumber);
    setDate(formatLocalDateInput(existingDate));
    setIssueTime(formatLocalTimeInput(existingDate));
    setDueDate(existing.dueDate ? formatLocalDateInput(new Date(existing.dueDate)) : '');
    setSelectedCustomerId(existing.customerId || '');
    setCustomerName(existing.customerName || '');
    setCustomerPhone(existing.customerPhone || '');
    setCustomerEmail(existing.customerEmail || '');
    setCustomerAddress(existing.customerAddress || '');
    setItems(existing.items.map(item => ({ ...item })));
    setOverallDiscountType(existing.overallDiscountType);
    setOverallDiscountValue(existing.overallDiscountValue);
    setTaxRate(existing.taxRate);
    setAdditionalChargeName(existing.additionalChargeName || '');
    setAdditionalChargeAmount(existing.additionalChargeAmount || 0);
    setPaymentMethod(existing.paymentMethod);
    setPaymentStatus(existing.paymentStatus);
    setCustomAmountPaid(existing.amountPaid ? String(existing.amountPaid) : '');
    setNotes(existing.notes || '');
    setTerms(existing.terms || '');
    setActiveTemplate(existing.templateSnapshot || branding.template || 'modern-minimalist');
    setAccentColor(existing.accentColorSnapshot || branding.accentColor || '#4F7C82');
  }, [editingReceiptId, receipts, branding.template, branding.accentColor]);

  // Handle selecting existing customer
  const handleSelectCustomer = (custId: string) => {
    setSelectedCustomerId(custId);
    if (!custId) {
      setCustomerName('');
      setCustomerPhone('');
      setCustomerEmail('');
      setCustomerAddress('');
      return;
    }
    const target = customers.find(c => c.id === custId);
    if (target) {
      setCustomerName(target.name);
      setCustomerPhone(target.phone || '');
      setCustomerEmail(target.email || '');
      setCustomerAddress(target.address || '');
    }
  };

  // Quick Walk-in Customer
  const handleSetWalkIn = () => {
    setSelectedCustomerId('');
    setCustomerName('Walk-in Customer');
    setCustomerPhone('');
    setCustomerEmail('');
    setCustomerAddress('');
  };

  // Quick Add new customer inline
  const [newCustName, setNewCustName] = useState('');
  const [newCustPhone, setNewCustPhone] = useState('');
  const [newCustEmail, setNewCustEmail] = useState('');

  const handleSaveQuickCustomer = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCustName.trim()) return;
    const added = addCustomer({
      name: newCustName,
      phone: newCustPhone || undefined,
      email: newCustEmail || undefined,
      group: 'Regular'
    });
    handleSelectCustomer(added.id);
    setIsQuickAddCustomerOpen(false);
    setNewCustName('');
    setNewCustPhone('');
    setNewCustEmail('');
  };

  // Add line item from product catalog
  const handleAddProductItem = (p: Product) => {
    if (!p.isAvailable || (p.type === 'physical' && p.stock < 1)) {
      addToast({ type: 'error', title: 'Unavailable', message: `${p.name} is currently out of stock.` });
      return;
    }
    // Check if already in items
    const existingIndex = items.findIndex(it => it.productId === p.id);
    if (existingIndex >= 0) {
      if (p.type === 'physical' && items[existingIndex].quantity >= p.stock) {
        addToast({ type: 'error', title: 'Stock limit reached', message: `Only ${p.stock} ${p.name} available.` });
        return;
      }
      const updated = [...items];
      updated[existingIndex].quantity += 1;
      updated[existingIndex].total = calculateItemTotal(updated[existingIndex]);
      setItems(updated);
    } else {
      const newItem: ReceiptItem = {
        id: 'item-' + Date.now() + '-' + Math.random().toString(36).substr(2, 4),
        productId: p.id,
        name: p.name,
        sku: p.sku,
        description: p.description,
        quantity: 1,
        unitPrice: p.price,
        costPrice: p.costPrice,
        taxRate: p.taxRate !== undefined ? p.taxRate : taxRate,
        discount: 0,
        discountType: 'percentage',
        total: p.price
      };
      setItems(prev => [...prev, newItem]);
    }
  };

  // Add custom line item
  const handleAddCustomItem = () => {
    const newItem: ReceiptItem = {
      id: 'item-' + Date.now() + '-' + Math.random().toString(36).substr(2, 4),
      name: 'Custom Product / Service',
      quantity: 1,
      unitPrice: 25.00,
      taxRate: taxRate,
      discount: 0,
      discountType: 'percentage',
      total: 25.00
    };
    setItems(prev => [...prev, newItem]);
  };

  // Calculate single item total
  const calculateItemTotal = (item: ReceiptItem): number => {
    const gross = item.quantity * item.unitPrice;
    let disc = 0;
    if (item.discount > 0) {
      disc = item.discountType === 'percentage' 
        ? (gross * item.discount) / 100 
        : Math.min(gross, item.discount);
    }
    return Math.max(0, gross - disc);
  };

  // Update line item property
  const handleUpdateItem = (id: string, updates: Partial<ReceiptItem>) => {
    setItems(prev => prev.map(item => {
      if (item.id === id) {
        const merged = { ...item, ...updates };
        const linkedProduct = merged.productId ? products.find(product => product.id === merged.productId) : undefined;
        if (linkedProduct?.type === 'physical' && merged.quantity > linkedProduct.stock) {
          addToast({ type: 'error', title: 'Stock limit reached', message: `Only ${linkedProduct.stock} ${linkedProduct.name} available.` });
          merged.quantity = Math.max(1, linkedProduct.stock);
        }
        merged.total = calculateItemTotal(merged);
        return merged;
      }
      return item;
    }));
  };

  // Remove line item
  const handleRemoveItem = (id: string) => {
    setItems(prev => prev.filter(item => item.id !== id));
  };

  // Mathematical Totals Calculation
  const subtotal = useMemo(() => {
    return items.reduce((sum, item) => sum + (item.quantity * item.unitPrice), 0);
  }, [items]);

  const itemDiscountsTotal = useMemo(() => {
    return items.reduce((sum, item) => {
      const gross = item.quantity * item.unitPrice;
      const net = item.total;
      return sum + (gross - net);
    }, 0);
  }, [items]);

  const postItemSubtotal = subtotal - itemDiscountsTotal;

  const overallDiscountTotal = useMemo(() => {
    if (overallDiscountValue <= 0) return 0;
    return overallDiscountType === 'percentage'
      ? (postItemSubtotal * overallDiscountValue) / 100
      : Math.min(postItemSubtotal, overallDiscountValue);
  }, [postItemSubtotal, overallDiscountType, overallDiscountValue]);

  const taxableAmount = Math.max(0, postItemSubtotal - overallDiscountTotal);

  const taxTotal = useMemo(() => {
    if (taxRate <= 0) return 0;
    return (taxableAmount * taxRate) / 100;
  }, [taxableAmount, taxRate]);

  const grandTotal = useMemo(() => {
    return taxableAmount + taxTotal + (Number(additionalChargeAmount) || 0);
  }, [taxableAmount, taxTotal, additionalChargeAmount]);

  const amountPaid = useMemo(() => {
    if (paymentStatus === 'Paid') return grandTotal;
    if (paymentStatus === 'Cancelled') return 0;
    if (customAmountPaid !== '') return Math.min(grandTotal, Math.max(0, parseFloat(customAmountPaid) || 0));
    return paymentStatus === 'Pending' ? 0 : grandTotal;
  }, [paymentStatus, grandTotal, customAmountPaid]);

  const balanceDue = Math.max(0, grandTotal - amountPaid);

  // Filtered catalog products for the picker
  const filteredProducts = useMemo(() => {
    return products.filter(p => {
      const matchSearch = p.name.toLowerCase().includes(productSearch.toLowerCase()) || 
                          p.sku.toLowerCase().includes(productSearch.toLowerCase());
      const matchCat = productCategoryFilter === 'All' || p.category === productCategoryFilter;
      const inStock = p.isAvailable && (p.type !== 'physical' || p.stock > 0);
      return matchSearch && matchCat && inStock;
    });
  }, [products, productSearch, productCategoryFilter]);

  const uniqueProductCategories = useMemo(() => {
    const set = new Set(products.map(p => p.category));
    return ['All', ...Array.from(set)];
  }, [products]);

  // Construct draft receipt object for live preview
  const draftReceipt: Receipt = {
    id: 'draft-receipt',
    businessId: activeBusiness.id,
    receiptNumber: receiptNumber || 'REC-1001',
    date: toLocalDateTimeIso(date, issueTime),
    dueDate: dueDate ? new Date(dueDate).toISOString() : undefined,
    customerId: selectedCustomerId || undefined,
    customerName: customerName || 'Walk-in Customer',
    customerPhone: customerPhone || undefined,
    customerEmail: customerEmail || undefined,
    customerAddress: customerAddress || undefined,
    items,
    subtotal,
    itemDiscountsTotal,
    overallDiscountType,
    overallDiscountValue,
    overallDiscountTotal,
    taxRate,
    taxTotal,
    additionalChargeName: additionalChargeName || undefined,
    additionalChargeAmount: Number(additionalChargeAmount) || 0,
    grandTotal,
    paymentMethod,
    paymentStatus,
    amountPaid,
    balanceDue,
    notes: notes || undefined,
    terms: terms || undefined,
    templateSnapshot: activeTemplate,
    accentColorSnapshot: accentColor,
    createdAt: new Date().toISOString()
  };

  // Save receipt
  const handleSaveReceipt = () => {
    if (items.length === 0) {
      window.alert('Please add at least one product or service before generating the receipt.');
      return;
    }
    const existingReceipt = editingReceiptId
      ? receipts.find(receipt => receipt.id === editingReceiptId)
      : undefined;
    const oldQuantities = new Map<string, number>();
    existingReceipt?.items.forEach(item => {
      if (item.productId) oldQuantities.set(item.productId, (oldQuantities.get(item.productId) || 0) + item.quantity);
    });
    const newQuantities = new Map<string, number>();
    items.forEach(item => {
      if (item.productId) newQuantities.set(item.productId, (newQuantities.get(item.productId) || 0) + item.quantity);
    });

    const unavailableItem = items.find(item => {
      if (!item.productId) return false;
      const product = products.find(candidate => candidate.id === item.productId);
      if (!product || !product.isAvailable) return true;
      if (product.type !== 'physical') return false;
      const additionalQuantity =
        (newQuantities.get(item.productId) || 0) - (oldQuantities.get(item.productId) || 0);
      return additionalQuantity > product.stock;
    });
    if (unavailableItem) {
      window.alert(`Cannot complete this sale: ${unavailableItem.name} is no longer available in the requested quantity. Update the cart and try again.`);
      return;
    }
    if (!customerName.trim()) {
      setCustomerName('Walk-in Customer');
    }

    const receiptUpdates = {
      receiptNumber,
      date: toLocalDateTimeIso(date, issueTime),
      dueDate: dueDate ? new Date(dueDate).toISOString() : undefined,
      customerId: selectedCustomerId || undefined,
      customerName: customerName.trim() || 'Walk-in Customer',
      customerPhone: customerPhone || undefined,
      customerEmail: customerEmail || undefined,
      customerAddress: customerAddress || undefined,
      items,
      subtotal,
      itemDiscountsTotal,
      overallDiscountType,
      overallDiscountValue,
      overallDiscountTotal,
      taxRate,
      taxTotal,
      additionalChargeName: additionalChargeName || undefined,
      additionalChargeAmount: Number(additionalChargeAmount) || 0,
      grandTotal,
      paymentMethod,
      paymentStatus,
      amountPaid,
      balanceDue,
      notes: notes || undefined,
      terms: terms || undefined,
      templateSnapshot: activeTemplate,
      accentColorSnapshot: accentColor,
    };

    let savedId: string;
    if (editingReceiptId) {
      updateReceipt(editingReceiptId, receiptUpdates);
      const affectedProductIds = new Set([
        ...Array.from(oldQuantities.keys()),
        ...Array.from(newQuantities.keys())
      ]);
      affectedProductIds.forEach(productId => {
        const delta = (oldQuantities.get(productId) || 0) - (newQuantities.get(productId) || 0);
        if (delta !== 0) adjustStock(productId, delta);
      });
      savedId = editingReceiptId;
    } else {
      savedId = createReceipt(receiptUpdates).id;
    }

    try {
      confetti({ particleCount: 80, spread: 60, origin: { y: 0.6 } });
    } catch (e) {}

    onSavedAndOpen(savedId);
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-[1600px] mx-auto text-left">
      {/* Top Banner & Title */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-slate-200 mb-6">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              {editingReceiptId ? 'Edit Smart Receipt' : 'Smart Receipt Creator'}
            </h1>
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-brand-100 text-brand-900 border border-brand-200">
              Live Preview Engine
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Build and issue customized receipts for {activeBusiness.name}
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate(`${workspaceBasePath}/receipts`)}
            className="px-4 py-2 text-xs font-semibold text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-xl transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleSaveReceipt}
            className="px-6 py-2.5 bg-brand-900 hover:bg-brand-800 text-white font-extrabold text-xs sm:text-sm rounded-xl shadow-premium flex items-center gap-2 transition-all hover:scale-[1.02]"
          >
            <Save className="w-4 h-4 text-brand-200" />
            <span>{editingReceiptId ? 'Update Receipt' : 'Generate & Save Receipt'}</span>
          </button>
        </div>
      </div>

      {/* Main Split Grid (Left: Builder Controls, Right: Live Interactive Preview) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* LEFT COLUMN: Controls & Forms (7 cols) */}
        <div className="lg:col-span-7 space-y-6">
          
          {/* Template & Color Selector Card */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-soft space-y-4">
            <div className="flex justify-between items-center">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                1. Select Receipt Template & Style
              </span>
              <span className="text-[11px] font-semibold text-brand-600">5 Templates Available</span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
              {[
                { id: 'modern-minimalist', name: 'Modern' },
                { id: 'corporate-executive', name: 'Corporate' },
                { id: 'thermal-pos', name: 'Thermal 80mm' },
                { id: 'boutique-elegance', name: 'Boutique' },
                { id: 'industrial-blueprint', name: 'Industrial' },
              ].map((tmpl) => (
                <button
                  key={tmpl.id}
                  type="button"
                  onClick={() => setActiveTemplate(tmpl.id as ReceiptTemplateType)}
                  className={`py-2 px-2.5 rounded-xl text-xs font-bold transition-all text-center border ${
                    activeTemplate === tmpl.id
                      ? 'bg-brand-900 text-white border-brand-900 shadow-xs'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {tmpl.name}
                </button>
              ))}
            </div>

            {/* Accent Color presets */}
            <div className="flex items-center gap-2 pt-1">
              <span className="text-[11px] font-bold text-slate-500">Accent:</span>
              {['#4F7C82', '#0B2E33', '#2563EB', '#059669'].map((color) => (
                <button
                  key={color}
                  type="button"
                  onClick={() => setAccentColor(color)}
                  className={`w-5 h-5 rounded-full transition-transform ${accentColor === color ? 'scale-125 ring-2 ring-slate-400 ring-offset-1' : ''}`}
                  style={{ backgroundColor: color }}
                  title={color}
                />
              ))}
              <input
                type="color"
                value={accentColor}
                onChange={(e) => setAccentColor(e.target.value)}
                className="h-6 w-8 cursor-pointer rounded border border-slate-300 bg-white p-0.5"
                aria-label="Choose a custom receipt accent color"
                title="Custom accent color"
              />
            </div>
          </div>

          {/* Receipt Info & Customer Section */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-soft space-y-5">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400 block">
              2. Receipt Details & Customer
            </span>

            {/* Receipt Number & Date */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">Receipt Number</label>
                <input
                  type="text"
                  value={receiptNumber}
                  onChange={(e) => setReceiptNumber(e.target.value)}
                  className="w-full px-3 py-2 text-xs font-mono font-bold rounded-xl border border-slate-300 focus:ring-2 focus:ring-brand-500/30"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">Issue Date</label>
                <input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:ring-2 focus:ring-brand-500/30"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">Issue Time</label>
                <input
                  type="time"
                  value={issueTime}
                  onChange={(e) => setIssueTime(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:ring-2 focus:ring-brand-500/30"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">Due Date (Optional)</label>
                <input
                  type="date"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:ring-2 focus:ring-brand-500/30"
                />
              </div>
            </div>

            {/* Customer Selector & Quick Add */}
            <div className="pt-2 border-t border-slate-100">
              <div className="flex items-center justify-between mb-2">
                <label className="text-xs font-bold text-slate-800">Customer</label>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleSetWalkIn}
                    className="text-[11px] font-semibold text-brand-600 hover:text-brand-800 bg-brand-50 px-2.5 py-1 rounded-lg"
                  >
                    Walk-in Customer
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsQuickAddCustomerOpen(!isQuickAddCustomerOpen)}
                    className="text-[11px] font-semibold text-brand-900 hover:bg-slate-100 px-2.5 py-1 rounded-lg flex items-center gap-1 border border-slate-200"
                  >
                    <UserPlus className="w-3.5 h-3.5" />
                    <span>+ Quick New</span>
                  </button>
                </div>
              </div>

              {/* Quick Customer Add inline form */}
              {isQuickAddCustomerOpen && (
                <div className="p-3 mb-3 bg-brand-50 border border-brand-200 rounded-xl space-y-2 animate-in fade-in">
                  <span className="text-xs font-bold text-brand-900 block">Register Client Rapidly</span>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    <input
                      type="text"
                      placeholder="Client Full Name *"
                      value={newCustName}
                      onChange={(e) => setNewCustName(e.target.value)}
                      className="px-2.5 py-1.5 text-xs rounded-lg border border-slate-300 bg-white"
                    />
                    <input
                      type="tel"
                      placeholder="Phone Number"
                      value={newCustPhone}
                      onChange={(e) => setNewCustPhone(e.target.value)}
                      className="px-2.5 py-1.5 text-xs rounded-lg border border-slate-300 bg-white"
                    />
                    <input
                      type="email"
                      placeholder="Email Address"
                      value={newCustEmail}
                      onChange={(e) => setNewCustEmail(e.target.value)}
                      className="px-2.5 py-1.5 text-xs rounded-lg border border-slate-300 bg-white"
                    />
                  </div>
                  <div className="flex justify-end gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => setIsQuickAddCustomerOpen(false)}
                      className="px-2.5 py-1 text-xs text-slate-500"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={handleSaveQuickCustomer}
                      className="px-3 py-1 bg-brand-900 text-white rounded-lg text-xs font-bold"
                    >
                      Add & Select
                    </button>
                  </div>
                </div>
              )}

              {/* Existing Customer Dropdown */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <select
                  value={selectedCustomerId}
                  onChange={(e) => handleSelectCustomer(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:ring-2 focus:ring-brand-500/30 font-medium"
                >
                  <option value="">-- Choose Existing Customer --</option>
                  {customers.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name} {c.phone ? `(${c.phone})` : ''}
                    </option>
                  ))}
                </select>

                <input
                  type="text"
                  placeholder="Or enter Customer Name"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:ring-2 focus:ring-brand-500/30"
                />
              </div>

              {/* Phone & Address optional fields */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-3">
                <input
                  type="text"
                  placeholder="Customer Phone (optional)"
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:ring-2 focus:ring-brand-500/30"
                />
                <input
                  type="text"
                  placeholder="Customer Address / Location (optional)"
                  value={customerAddress}
                  onChange={(e) => setCustomerAddress(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:ring-2 focus:ring-brand-500/30"
                />
              </div>
            </div>
          </div>

          {/* Line Items Section (Products & Services) */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-soft space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-slate-400 block">
                  3. Line Items & Products
                </span>
                <span className="text-[11px] text-slate-500">Pick from catalog or add custom services</span>
              </div>
              <button
                type="button"
                onClick={handleAddCustomItem}
                className="px-3 py-1.5 text-xs font-bold bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl flex items-center gap-1.5 transition-colors self-start sm:self-auto"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>+ Custom Item</span>
              </button>
            </div>

            {/* Quick Catalog Bar */}
            {products.length > 0 && (
              <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 space-y-2">
                <div className="flex items-center gap-2">
                  <div className="relative flex-1">
                    <input
                      type="text"
                      placeholder="Quick search products to add..."
                      value={productSearch}
                      onChange={(e) => setProductSearch(e.target.value)}
                      className="w-full pl-8 pr-3 py-1.5 text-xs rounded-lg border border-slate-300 bg-white"
                    />
                    <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2" />
                  </div>
                  <select
                    value={productCategoryFilter}
                    onChange={(e) => setProductCategoryFilter(e.target.value)}
                    className="px-2.5 py-1.5 text-xs rounded-lg border border-slate-300 bg-white"
                  >
                    {uniqueProductCategories.map((cat, i) => (
                      <option key={i} value={cat}>{cat}</option>
                    ))}
                  </select>
                </div>

                {/* Horizontal chips of top matching items */}
                <div className="flex flex-wrap gap-1.5 max-h-24 overflow-y-auto pt-1">
                  {filteredProducts.slice(0, 8).map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => handleAddProductItem(p)}
                      className="px-2.5 py-1 bg-white hover:bg-brand-50 border border-slate-200 hover:border-brand-300 rounded-lg text-xs font-semibold text-slate-700 flex items-center gap-1 transition-all"
                    >
                      <Plus className="w-3 h-3 text-brand-500" />
                      <span>{p.name}</span>
                      <span className="font-mono text-slate-400">({currencySymbol}{p.price})</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Line Items Table */}
            <div className="space-y-3 pt-2">
              {items.length === 0 && (
                <p className="text-center text-xs text-slate-500 py-4">
                  No products selected. Add a product or custom item to get started.
                </p>
              )}
              {items.map((item, index) => (
                <div 
                  key={item.id} 
                  className="p-3.5 rounded-xl border border-slate-200 bg-slate-50/50 space-y-2 hover:border-slate-300 transition-colors"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1 space-y-1">
                      <input
                        type="text"
                        value={item.name}
                        onChange={(e) => handleUpdateItem(item.id, { name: e.target.value })}
                        placeholder="Item Name"
                        className="w-full px-2.5 py-1.5 text-xs font-bold rounded-lg border border-slate-300 bg-white"
                      />
                      <input
                        type="text"
                        value={item.description || ''}
                        onChange={(e) => handleUpdateItem(item.id, { description: e.target.value })}
                        placeholder="Description (optional)"
                        className="w-full px-2.5 py-1 text-[11px] text-slate-600 rounded-lg border border-slate-200 bg-white"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => handleRemoveItem(item.id)}
                      className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg transition-colors"
                      title="Remove line item"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  {/* Quantity, Unit Price, Discount, Total */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 items-center text-xs pt-1">
                    <div>
                      <span className="text-[10px] text-slate-400 font-bold block mb-0.5">Quantity</span>
                      <div className="flex items-center">
                        <button
                          type="button"
                          onClick={() => handleUpdateItem(item.id, { quantity: Math.max(1, item.quantity - 1) })}
                          className="px-2 py-1 bg-slate-200 rounded-l-lg hover:bg-slate-300"
                        >
                          -
                        </button>
                        <input
                          type="number"
                          min="1"
                          value={item.quantity}
                          onChange={(e) => handleUpdateItem(item.id, { quantity: Math.max(1, parseInt(e.target.value) || 1) })}
                          className="w-12 text-center py-1 text-xs border-y border-slate-300 bg-white font-semibold"
                        />
                        <button
                          type="button"
                          onClick={() => handleUpdateItem(item.id, { quantity: item.quantity + 1 })}
                          className="px-2 py-1 bg-slate-200 rounded-r-lg hover:bg-slate-300"
                        >
                          +
                        </button>
                      </div>
                    </div>

                    <div>
                      <span className="text-[10px] text-slate-400 font-bold block mb-0.5">Price ({currencySymbol})</span>
                      <input
                        type="number"
                        step="0.01"
                        value={item.unitPrice}
                        onChange={(e) => handleUpdateItem(item.id, { unitPrice: Math.max(0, parseFloat(e.target.value) || 0) })}
                        className="w-full px-2 py-1 text-xs font-mono font-semibold rounded-lg border border-slate-300 bg-white"
                      />
                    </div>

                    <div>
                      <span className="text-[10px] text-slate-400 font-bold block mb-0.5">Item Disc. (%)</span>
                      <input
                        type="number"
                        min="0"
                        max="100"
                        value={item.discount}
                        onChange={(e) => handleUpdateItem(item.id, { discount: Math.max(0, parseFloat(e.target.value) || 0) })}
                        className="w-full px-2 py-1 text-xs font-mono rounded-lg border border-slate-300 bg-white"
                      />
                    </div>

                    <div className="text-right">
                      <span className="text-[10px] text-slate-400 font-bold block mb-0.5">Line Total</span>
                      <span className="font-mono font-bold text-slate-900 text-sm">
                        {currencySymbol}{item.total.toFixed(2)}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Taxes, Discounts, Extra Charges & Payment */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-soft space-y-4">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400 block">
              4. Adjustments & Settlement
            </span>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {/* Overall Discount */}
              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">Overall Discount</label>
                <div className="flex">
                  <input
                    type="number"
                    min="0"
                    value={overallDiscountValue}
                    onChange={(e) => setOverallDiscountValue(Math.max(0, parseFloat(e.target.value) || 0))}
                    className="w-full px-2.5 py-1.5 text-xs rounded-l-xl border border-slate-300 font-mono"
                  />
                  <button
                    type="button"
                    onClick={() => setOverallDiscountType(overallDiscountType === 'percentage' ? 'fixed' : 'percentage')}
                    className="px-2.5 py-1.5 bg-slate-100 hover:bg-slate-200 rounded-r-xl border-y border-r border-slate-300 text-xs font-bold text-slate-700"
                  >
                    {overallDiscountType === 'percentage' ? '%' : currencySymbol.trim()}
                  </button>
                </div>
              </div>

              {/* Tax Rate */}
              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">Tax Rate (%)</label>
                <input
                  type="number"
                  min="0"
                  step="0.1"
                  value={taxRate}
                  onChange={(e) => setTaxRate(Math.max(0, parseFloat(e.target.value) || 0))}
                  className="w-full px-2.5 py-1.5 text-xs rounded-xl border border-slate-300 font-mono"
                />
              </div>

              {/* Additional Charge */}
              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">
                  Additional Charge ({currencySymbol})
                </label>
                <div className="space-y-1">
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    placeholder="0.00"
                    value={additionalChargeAmount || ''}
                    onChange={(e) => setAdditionalChargeAmount(Math.max(0, parseFloat(e.target.value) || 0))}
                    className="w-full px-2.5 py-1.5 text-xs rounded-xl border border-slate-300 font-mono"
                  />
                  <input
                    type="text"
                    placeholder="Fee Name (e.g. Delivery / Shipping)"
                    value={additionalChargeName}
                    onChange={(e) => setAdditionalChargeName(e.target.value)}
                    className="w-full px-2 py-1 text-[10px] rounded-lg border border-slate-200"
                  />
                </div>
              </div>
            </div>

            {/* Payment Method & Payment Status */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 border-t border-slate-100">
              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">Payment Method</label>
                <select
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value as PaymentMethod)}
                  className="w-full px-2.5 py-2 text-xs rounded-xl border border-slate-300 font-medium"
                >
                  <option value="Cash">Cash</option>
                  <option value="Credit Card">Credit Card</option>
                  <option value="Debit Card">Debit Card</option>
                  <option value="Bank Transfer">Bank Transfer</option>
                  <option value="Mobile / UPI / Wallet">Mobile / UPI / Wallet</option>
                  <option value="Store Credit">Store Credit</option>
                  <option value="Unpaid">Unpaid</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">Payment Status</label>
                <select
                  value={paymentStatus}
                  onChange={(e) => setPaymentStatus(e.target.value as PaymentStatus)}
                  className="w-full px-2.5 py-2 text-xs rounded-xl border border-slate-300 font-bold"
                >
                  <option value="Paid">Paid (Full)</option>
                  <option value="Partially Paid">Partially Paid</option>
                  <option value="Pending">Pending / Unpaid</option>
                  <option value="Cancelled">Cancelled</option>
                </select>
              </div>

              {paymentStatus === 'Partially Paid' && (
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">Amount Paid ({currencySymbol})</label>
                  <input
                    type="number"
                    step="0.01"
                    placeholder="Deposit / Partial Paid"
                    value={customAmountPaid}
                    onChange={(e) => setCustomAmountPaid(e.target.value)}
                    className="w-full px-2.5 py-2 text-xs rounded-xl border border-slate-300 font-mono"
                  />
                </div>
              )}
            </div>

            {/* Notes & Terms */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-slate-100">
              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">Customer Notes</label>
                <textarea
                  rows={2}
                  placeholder="Special instructions or thank you message..."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full px-2.5 py-1.5 text-xs rounded-xl border border-slate-300"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">Terms & Policy</label>
                <textarea
                  rows={2}
                  placeholder="Warranty terms, return policy..."
                  value={terms}
                  onChange={(e) => setTerms(e.target.value)}
                  className="w-full px-2.5 py-1.5 text-xs rounded-xl border border-slate-300"
                />
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: Real-Time Live Preview (5 cols) */}
        <div className="lg:col-span-5 sticky top-24 space-y-4">
          <div className="flex items-center justify-between px-1">
            <div className="flex items-center gap-2">
              <Eye className="w-4 h-4 text-brand-500" />
              <span className="text-xs font-bold uppercase tracking-wider text-slate-700">
                Live Receipt Preview
              </span>
            </div>
            <div className="text-[10px] font-bold text-slate-400 font-mono">
              UPDATES IN REAL-TIME
            </div>
          </div>

          {/* Render Target Container */}
          <div className="bg-slate-100 p-3 sm:p-4 rounded-2xl border border-slate-200 overflow-x-auto shadow-inner max-h-[800px] overflow-y-auto">
            <ReceiptRenderer
              business={activeBusiness}
              receipt={draftReceipt}
              overrideTemplate={activeTemplate}
              previewMode={true}
            />
          </div>

          {/* Quick Actions Bar */}
          <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-soft flex items-center justify-between gap-3">
            <div>
              <span className="text-[10px] text-slate-400 font-bold block uppercase">Grand Total</span>
              <span className="text-xl font-mono font-extrabold text-slate-900">
                {currencySymbol}{grandTotal.toFixed(2)}
              </span>
            </div>

            <button
              onClick={handleSaveReceipt}
              className="px-6 py-3 bg-brand-900 hover:bg-brand-800 text-white font-extrabold text-xs sm:text-sm rounded-xl shadow-premium flex items-center gap-2 transition-all hover:scale-[1.02]"
            >
              <Save className="w-4 h-4 text-brand-200" />
              <span>{editingReceiptId ? 'Update & View Receipt' : 'Save & View Receipt'}</span>


            </button>
          </div>
        </div>

      </div>
    </div>
  );
};
