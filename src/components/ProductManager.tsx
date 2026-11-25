import React, { useState, useMemo, useRef } from 'react';
import { useEscapeKey } from '../hooks/useEscapeKey';
import { useDialogFocus } from '../hooks/useDialogFocus';
import { useBusiness } from '../context/BusinessContext';
import { Product, ProductType } from '../types';
import { RefreshButton } from './RefreshButton';
import { 
  Package, 
  Plus, 
  Search, 
  Edit3, 
  Trash2, 
  AlertTriangle, 
  CheckCircle2, 
  X, 
  Upload, 
  Filter, 
  DollarSign, 
  Layers,
  Sparkles,
  ArrowUpDown
} from 'lucide-react';

export const ProductManager: React.FC = () => {
  const { 
    activeBusiness, 
    products, 
    addProduct, 
    updateProduct, 
    deleteProduct, 
    adjustStock,
    addToast,
    currentUser
  } = useBusiness();

  const canManageCatalog = currentUser?.role !== 'employee';

  const currencySymbol = activeBusiness.currencySymbol || '$';

  // Filters & Search
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [availabilityFilter, setAvailabilityFilter] = useState<'All' | 'in-stock' | 'low-stock' | 'out-of-stock'>('All');

  // Modal State (Add or Edit)
  const [isModalOpen, setIsModalOpen] = useState(false);
  const dialogRef = useRef<HTMLDivElement>(null);
  useEscapeKey(isModalOpen, () => setIsModalOpen(false));
  useDialogFocus(isModalOpen, dialogRef);
  const [editingProductId, setEditingProductId] = useState<string | null>(null);

  // Form Fields
  const [formName, setFormName] = useState('');
  const [formSku, setFormSku] = useState('');
  const [formCategory, setFormCategory] = useState('');
  const [formType, setFormType] = useState<ProductType>('physical');
  const [formDescription, setFormDescription] = useState('');
  const [formPrice, setFormPrice] = useState<number>(0);
  const [formCostPrice, setFormCostPrice] = useState<number>(0);
  const [formTaxRate, setFormTaxRate] = useState<number>(activeBusiness.defaultTaxRate);
  const [formStock, setFormStock] = useState<number>(10);
  const [formLowStockThreshold, setFormLowStockThreshold] = useState<number>(5);
  const [formIsAvailable, setFormIsAvailable] = useState<boolean>(true);
  const [formUnit, setFormUnit] = useState<string>('pcs');
  const [formImageUrl, setFormImageUrl] = useState<string>('');

  // Categories list
  const existingCategories = useMemo(() => {
    const set = new Set(products.map(p => p.category).filter(Boolean));
    if (set.size === 0) return ['General Products', 'Services'];
    return Array.from(set);
  }, [products]);

  // Open modal for creating new item
  const handleOpenAddModal = () => {
    setEditingProductId(null);
    setFormName('');
    setFormSku('SKU-' + Math.floor(1000 + Math.random() * 9000));
    setFormCategory(existingCategories[0] || 'General');
    setFormType('physical');
    setFormDescription('');
    setFormPrice(19.99);
    setFormCostPrice(9.50);
    setFormTaxRate(activeBusiness.defaultTaxRate);
    setFormStock(25);
    setFormLowStockThreshold(5);
    setFormIsAvailable(true);
    setFormUnit('pcs');
    setFormImageUrl('');
    setIsModalOpen(true);
  };

  // Open modal for editing existing item
  const handleOpenEditModal = (p: Product) => {
    setEditingProductId(p.id);
    setFormName(p.name);
    setFormSku(p.sku);
    setFormCategory(p.category);
    setFormType(p.type);
    setFormDescription(p.description || '');
    setFormPrice(p.price);
    setFormCostPrice(p.costPrice || 0);
    setFormTaxRate(p.taxRate !== undefined ? p.taxRate : activeBusiness.defaultTaxRate);
    setFormStock(p.stock);
    setFormLowStockThreshold(p.lowStockThreshold);
    setFormIsAvailable(p.isAvailable);
    setFormUnit(p.unit || 'pcs');
    setFormImageUrl(p.imageUrl || '');
    setIsModalOpen(true);
  };

  // Handle image upload reader
  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          setFormImageUrl(event.target.result as string);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  // Submit modal form
  const handleSaveProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName.trim()) return;

    if (editingProductId) {
      updateProduct(editingProductId, {
        name: formName.trim(),
        sku: formSku.trim() || 'SKU-000',
        category: formCategory.trim() || 'General',
        type: formType,
        description: formDescription.trim() || undefined,
        price: Number(formPrice) || 0,
        costPrice: Number(formCostPrice) || 0,
        taxRate: Number(formTaxRate) || 0,
        stock: formType === 'physical' ? Number(formStock) || 0 : 50,
        lowStockThreshold: Number(formLowStockThreshold) || 5,
        isAvailable: formIsAvailable,
        unit: formUnit || 'pcs',
        imageUrl: formImageUrl || undefined
      });
    } else {
      addProduct({
        name: formName.trim(),
        sku: formSku.trim() || 'SKU-000',
        category: formCategory.trim() || 'General',
        type: formType,
        description: formDescription.trim() || undefined,
        price: Number(formPrice) || 0,
        costPrice: Number(formCostPrice) || 0,
        taxRate: Number(formTaxRate) || 0,
        stock: formType === 'physical' ? Number(formStock) || 0 : 50,
        lowStockThreshold: Number(formLowStockThreshold) || 5,
        isAvailable: formIsAvailable,
        unit: formUnit || 'pcs',
        imageUrl: formImageUrl || undefined
      });
    }

    setIsModalOpen(false);
  };

  // Filtered products
  const filteredProducts = useMemo(() => {
    return products.filter(p => {
      const matchSearch = p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          p.sku.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          p.category.toLowerCase().includes(searchTerm.toLowerCase());
      if (!matchSearch) return false;

      if (selectedCategory !== 'All' && p.category !== selectedCategory) {
        return false;
      }

      if (availabilityFilter === 'in-stock' && (p.stock <= 0 || !p.isAvailable)) return false;
      if (availabilityFilter === 'low-stock' && (p.stock > p.lowStockThreshold || p.type !== 'physical')) return false;
      if (availabilityFilter === 'out-of-stock' && p.stock > 0) return false;

      return true;
    });
  }, [products, searchTerm, selectedCategory, availabilityFilter]);

  // Inventory Valuation metrics
  const inventoryMetrics = useMemo(() => {
    let totalStockItems = 0;
    let totalValuation = 0;
    let lowCount = 0;

    products.forEach(p => {
      if (p.type === 'physical') {
        totalStockItems += p.stock;
        totalValuation += (p.stock * p.price);
        if (p.stock <= p.lowStockThreshold) lowCount++;
      }
    });

    return { totalStockItems, totalValuation, lowCount };
  }, [products]);

  const handleImportJson = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    try {
      const parsed = JSON.parse(await file.text());
      const rows = Array.isArray(parsed) ? parsed : parsed.products;
      if (!Array.isArray(rows)) throw new Error('JSON must contain an array of products.');
      const valid = rows.filter((row: any) => row && typeof row.name === 'string' && Number.isFinite(Number(row.price)));
      if (!valid.length) throw new Error('No valid products found. Each product needs a name and numeric price.');
      valid.forEach((row: any) => addProduct({
        name: row.name.trim(), sku: String(row.sku || `SKU-${Date.now()}`), category: String(row.category || 'General'),
        type: ['physical', 'service', 'digital'].includes(row.type) ? row.type : 'physical',
        description: row.description ? String(row.description) : undefined, price: Number(row.price),
        costPrice: Number(row.costPrice || 0), taxRate: Number(row.taxRate || 0), stock: Number(row.stock || 0),
        lowStockThreshold: Number(row.lowStockThreshold || 5), isAvailable: row.isAvailable !== false,
        imageUrl: row.imageUrl ? String(row.imageUrl) : undefined, unit: String(row.unit || 'pcs')
      }));
      addToast({ type: 'success', title: 'Products imported', message: `${valid.length} products were added.` });
    } catch (error: any) {
      addToast({ type: 'error', title: 'Import failed', message: error?.message || 'Could not read this JSON file.' });
    }
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-6 text-left">
      {/* Top Header & Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-200">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              Products & Services
            </h1>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-slate-100 text-slate-700">
              {products.length} Items
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Manage your inventory, prices, cost margins, and service catalog
          </p>
        </div>

        <div className="flex flex-wrap gap-2 self-start sm:self-auto">
          <RefreshButton sectionLabel="Products & Inventory" className="py-2.5" />
          {canManageCatalog && <label className="px-4 py-2.5 bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 font-bold text-xs sm:text-sm rounded-xl flex items-center gap-2 cursor-pointer">
            <Upload className="w-4 h-4" /><span>Import JSON</span>
            <input type="file" accept="application/json,.json" className="hidden" onChange={handleImportJson} />
          </label>}
          {canManageCatalog && <button onClick={handleOpenAddModal} className="px-4 py-2.5 bg-brand-900 hover:bg-brand-800 text-white font-bold text-xs sm:text-sm rounded-xl shadow-soft flex items-center gap-2">
            <Plus className="w-4 h-4 text-brand-200" /><span>Add New Product / Service</span>
          </button>}
        </div>
      </div>

      {/* Metrics Highlights Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-4 bg-white rounded-2xl border border-slate-200 shadow-soft">
          <span className="text-[10px] uppercase font-bold text-slate-400 block tracking-wider">Catalog Size</span>
          <div className="text-xl font-bold font-mono text-slate-900 mt-1">{products.length} Products & Services</div>
        </div>
        <div className="p-4 bg-white rounded-2xl border border-slate-200 shadow-soft">
          <span className="text-[10px] uppercase font-bold text-slate-400 block tracking-wider">Total Retail Valuation</span>
          <div className="text-xl font-bold font-mono text-slate-900 mt-1">
            {currencySymbol}{inventoryMetrics.totalValuation.toFixed(2)}
          </div>
        </div>
        <div className="p-4 bg-white rounded-2xl border border-slate-200 shadow-soft">
          <span className="text-[10px] uppercase font-bold text-slate-400 block tracking-wider">Stock Status</span>
          <div className="text-xl font-bold font-mono mt-1 flex items-center gap-2">
            {inventoryMetrics.lowCount > 0 ? (
              <span className="text-rose-600 flex items-center gap-1.5 text-base">
                <AlertTriangle className="w-4 h-4" />
                {inventoryMetrics.lowCount} Low Stock Alert
              </span>
            ) : (
              <span className="text-emerald-600 flex items-center gap-1.5 text-base">
                <CheckCircle2 className="w-4 h-4" />
                All Stock Healthy
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-soft flex flex-col sm:flex-row gap-3 items-center">
        <div className="relative flex-1 w-full">
          <input
            type="text"
            placeholder="Search items by name, SKU, category..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-4 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-brand-500/30"
          />
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="px-3 py-2 text-xs rounded-xl border border-slate-300 font-medium bg-white flex-1 sm:flex-initial"
          >
            <option value="All">All Categories</option>
            {existingCategories.map((c, i) => (
              <option key={i} value={c}>{c}</option>
            ))}
          </select>

          <select
            value={availabilityFilter}
            onChange={(e) => setAvailabilityFilter(e.target.value as any)}
            className="px-3 py-2 text-xs rounded-xl border border-slate-300 font-medium bg-white flex-1 sm:flex-initial"
          >
            <option value="All">All Statuses</option>
            <option value="in-stock">In Stock Only</option>
            <option value="low-stock">Low Stock Alerts</option>
            <option value="out-of-stock">Out of Stock</option>
          </select>
        </div>
      </div>

      {/* Products Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-soft overflow-hidden">
        {filteredProducts.length > 0 ? (
          <>
          <div className="hidden overflow-x-auto md:block">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-500 uppercase text-[10px] tracking-wider border-b border-slate-200">
                <tr>
                  <th className="py-3.5 px-4 font-bold">Item Details</th>
                  <th className="py-3.5 px-4 font-bold">SKU</th>
                  <th className="py-3.5 px-4 font-bold">Category</th>
                  <th className="py-3.5 px-4 font-bold">Type</th>
                  <th className="py-3.5 px-4 font-bold text-right">Price</th>
                  <th className="py-3.5 px-4 font-bold text-center">Stock Level</th>
                  <th className="py-3.5 px-4 font-bold text-center">Status</th>
                  <th className="py-3.5 px-4 font-bold text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredProducts.map((p) => {
                  const isLow = p.type === 'physical' && p.stock <= p.lowStockThreshold;
                  const isOut = p.type === 'physical' && p.stock === 0;

                  return (
                    <tr key={p.id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-xl bg-slate-100 border border-slate-200 flex items-center justify-center font-bold text-slate-500 shrink-0 overflow-hidden">
                            {p.imageUrl ? (
                              <img src={p.imageUrl} alt="" className="w-full h-full object-cover" />
                            ) : (
                              <Package className="w-4 h-4 text-slate-400" />
                            )}
                          </div>
                          <div>
                            <span className="font-bold text-slate-900 block">{p.name}</span>
                            {p.description && (
                              <span className="text-[11px] text-slate-400 line-clamp-1 max-w-xs">{p.description}</span>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="py-3.5 px-4 font-mono text-slate-600 font-medium">
                        {p.sku}
                      </td>
                      <td className="py-3.5 px-4 text-slate-700">
                        <span className="px-2 py-0.5 bg-slate-100 rounded-md text-[11px] font-medium">
                          {p.category}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-slate-600 capitalize">
                        {p.type}
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono font-bold text-slate-900">
                        {currencySymbol}{p.price.toFixed(2)}
                      </td>
                      <td className="py-3.5 px-4 text-center">
                        {p.type === 'physical' ? (
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              onClick={() => adjustStock(p.id, -1)}
                              className="w-5 h-5 bg-slate-100 hover:bg-slate-200 rounded text-slate-600 flex items-center justify-center font-bold text-xs"
                              title="Decrease stock by 1"
                            >
                              -
                            </button>
                            <span className={`font-mono font-bold px-2 py-0.5 rounded text-xs ${
                              isOut ? 'bg-rose-100 text-rose-800' :
                              isLow ? 'bg-amber-100 text-amber-800' :
                              'text-slate-800'
                            }`}>
                              {p.stock}
                            </span>
                            <button
                              onClick={() => adjustStock(p.id, 1)}
                              className="w-5 h-5 bg-slate-100 hover:bg-slate-200 rounded text-slate-600 flex items-center justify-center font-bold text-xs"
                              title="Increase stock by 1"
                            >
                              +
                            </button>
                          </div>
                        ) : (
                          <span className="font-mono font-bold px-2 py-0.5 rounded text-xs text-slate-800">
                            {p.stock}
                          </span>
                        )}
                      </td>
                      <td className="py-3.5 px-4 text-center">
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          isOut ? 'bg-rose-50 text-rose-700 border border-rose-200' :
                          isLow ? 'bg-amber-50 text-amber-700 border border-amber-200' :
                          'bg-emerald-50 text-emerald-700 border border-emerald-200'
                        }`}>
                          {isOut ? 'Out of Stock' : isLow ? 'Low Stock' : 'Available'}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-center">
                        <div className="flex items-center justify-center gap-1">
                          {canManageCatalog && <>
                          <button
                            onClick={() => handleOpenEditModal(p)}
                            className="p-1.5 text-slate-600 hover:text-brand-900 hover:bg-slate-100 rounded-lg"
                            title="Edit Product"
                          >
                            <Edit3 className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => {
                              if (confirm(`Remove "${p.name}" from catalog?`)) {
                                deleteProduct(p.id);
                              }
                            }}
                            className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg"
                            title="Delete Product"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                          </>}
                          {!canManageCatalog && <span className="text-[10px] text-slate-400">Stock only</span>}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <div className="space-y-3 p-3 md:hidden">
            {filteredProducts.map(p => {
              const isLow = p.type === 'physical' && p.stock <= p.lowStockThreshold;
              const isOut = p.type === 'physical' && p.stock === 0;
              return <article key={p.id} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
                <div className="flex items-start gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-slate-200 bg-slate-100">
                    {p.imageUrl ? <img src={p.imageUrl} alt="" className="h-full w-full object-cover" /> : <Package className="h-4 w-4 text-slate-400" />}
                  </div>
                  <div className="min-w-0 flex-1">
                    <h3 className="break-words text-sm font-bold text-slate-900">{p.name}</h3>
                    <p className="mt-0.5 truncate text-[11px] text-slate-500">SKU {p.sku} · {p.category}</p>
                  </div>
                  <span className={`shrink-0 rounded-full border px-2 py-1 text-[10px] font-bold ${isOut ? 'border-rose-200 bg-rose-50 text-rose-700' : isLow ? 'border-amber-200 bg-amber-50 text-amber-700' : 'border-emerald-200 bg-emerald-50 text-emerald-700'}`}>
                    {isOut ? 'Out' : isLow ? 'Low' : 'Available'}
                  </span>
                </div>
                <div className="mt-4 grid grid-cols-2 gap-3 border-t border-slate-100 pt-3 text-xs">
                  <div><span className="block text-[10px] font-semibold uppercase text-slate-400">Price</span><strong className="mt-0.5 block font-mono text-slate-900">{currencySymbol}{p.price.toFixed(2)}</strong></div>
                  <div><span className="block text-[10px] font-semibold uppercase text-slate-400">{p.type === 'physical' ? 'Stock' : 'Type'}</span>
                    {p.type === 'physical' ? <div className="mt-1 inline-flex items-center gap-2"><button onClick={() => adjustStock(p.id, -1)} aria-label={`Decrease ${p.name} stock`} className="h-7 w-7 rounded-lg bg-slate-100 font-bold text-slate-700">−</button><strong className="min-w-5 text-center font-mono text-slate-900">{p.stock}</strong><button onClick={() => adjustStock(p.id, 1)} aria-label={`Increase ${p.name} stock`} className="h-7 w-7 rounded-lg bg-slate-100 font-bold text-slate-700">+</button></div> : <strong className="mt-0.5 block capitalize text-slate-800">{p.type}</strong>}
                  </div>
                </div>
                <div className="mt-3 flex gap-2 border-t border-slate-100 pt-3">
                  {canManageCatalog && <>
                  <button onClick={() => handleOpenEditModal(p)} className="flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-slate-200 py-2 text-xs font-bold text-slate-700"><Edit3 className="h-3.5 w-3.5" />Edit</button>
                  <button onClick={() => { if (confirm(`Remove "${p.name}" from catalog?`)) deleteProduct(p.id); }} className="flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-rose-200 py-2 text-xs font-bold text-rose-700"><Trash2 className="h-3.5 w-3.5" />Delete</button>
                  </>}
                </div>
              </article>;
            })}
          </div>
          </>
        ) : (
          <div className="p-12 text-center space-y-3">
            <Package className="w-12 h-12 text-slate-300 mx-auto" />
            <h4 className="text-base font-bold text-slate-800">No Catalog Items Found</h4>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">
              Add your merchandise, retail goods, or billable hourly services.
            </p>
            {canManageCatalog && <button
              onClick={handleOpenAddModal}
              className="px-4 py-2 bg-brand-900 text-white rounded-xl text-xs font-bold"
            >
              Add First Product
            </button>}
          </div>
        )}
      </div>

      {/* Add / Edit Product Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div ref={dialogRef} role="dialog" aria-modal="true" aria-labelledby="product-dialog-title" tabIndex={-1} className="bg-white rounded-3xl max-w-xl w-full shadow-2xl border border-slate-200 overflow-hidden text-left animate-in fade-in zoom-in-95">
            <div className="bg-brand-900 text-white p-5 flex justify-between items-center">
              <div>
                <h3 id="product-dialog-title" className="text-base font-bold">
                  {editingProductId ? 'Edit Product / Service' : 'Add New Product or Service'}
                </h3>
                <p className="text-xs text-brand-200">
                  Update inventory catalog for {activeBusiness.name}
                </p>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-white/70 hover:text-white p-1 rounded-lg"
                aria-label="Close product form"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveProduct} className="p-6 space-y-4">
              {/* Product Name */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Product / Service Name <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  placeholder="e.g. PureWay Vitamin C 1000mg"
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:ring-2 focus:ring-brand-500/30 font-semibold"
                />
              </div>

              {/* SKU & Category & Type */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">SKU / Code</label>
                  <input
                    type="text"
                    value={formSku}
                    onChange={(e) => setFormSku(e.target.value)}
                    placeholder="e.g. SKU-101"
                    className="w-full px-2.5 py-1.5 text-xs font-mono rounded-xl border border-slate-300"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">Category</label>
                  <input
                    type="text"
                    value={formCategory}
                    onChange={(e) => setFormCategory(e.target.value)}
                    placeholder="Category"
                    className="w-full px-2.5 py-1.5 text-xs rounded-xl border border-slate-300"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">Item Type</label>
                  <select
                    value={formType}
                    onChange={(e) => setFormType(e.target.value as ProductType)}
                    className="w-full px-2.5 py-1.5 text-xs rounded-xl border border-slate-300"
                  >
                    <option value="physical">Physical Product</option>
                    <option value="service">Service / Hourly</option>
                    <option value="digital">Digital Product</option>
                  </select>
                </div>
              </div>

              {/* Description */}
              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">Description</label>
                <textarea
                  rows={2}
                  value={formDescription}
                  onChange={(e) => setFormDescription(e.target.value)}
                  placeholder="Key features, specifications, dosage..."
                  className="w-full px-3 py-1.5 text-xs rounded-xl border border-slate-300"
                />
              </div>

              {/* Price, Cost Price, Tax */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">
                    Selling Price ({currencySymbol}) <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    value={formPrice}
                    onChange={(e) => setFormPrice(Math.max(0, parseFloat(e.target.value) || 0))}
                    className="w-full px-2.5 py-1.5 text-xs font-mono font-bold rounded-xl border border-slate-300"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">
                    Cost Price ({currencySymbol})
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    value={formCostPrice}
                    onChange={(e) => setFormCostPrice(Math.max(0, parseFloat(e.target.value) || 0))}
                    className="w-full px-2.5 py-1.5 text-xs font-mono rounded-xl border border-slate-300"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">Item Tax (%)</label>
                  <input
                    type="number"
                    step="0.1"
                    value={formTaxRate}
                    onChange={(e) => setFormTaxRate(Math.max(0, parseFloat(e.target.value) || 0))}
                    className="w-full px-2.5 py-1.5 text-xs font-mono rounded-xl border border-slate-300"
                  />
                </div>
              </div>

              {/* Stock controls (if physical) */}
              {formType === 'physical' && (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-3 bg-slate-50 border border-slate-200 rounded-xl">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">Current Stock</label>
                    <input
                      type="number"
                      value={formStock}
                      onChange={(e) => setFormStock(Math.max(0, parseInt(e.target.value) || 0))}
                      className="w-full px-2.5 py-1.5 text-xs font-mono rounded-lg border border-slate-300 bg-white font-bold"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">Low Stock Threshold</label>
                    <input
                      type="number"
                      value={formLowStockThreshold}
                      onChange={(e) => setFormLowStockThreshold(Math.max(0, parseInt(e.target.value) || 0))}
                      className="w-full px-2.5 py-1.5 text-xs font-mono rounded-lg border border-slate-300 bg-white"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">Unit of Measure</label>
                    <input
                      type="text"
                      value={formUnit}
                      onChange={(e) => setFormUnit(e.target.value)}
                      placeholder="pcs / kg / box"
                      className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-slate-300 bg-white"
                    />
                  </div>
                </div>
              )}

              {/* Image upload */}
              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">Product Image (optional)</label>
                <div className="flex items-center gap-3">
                  {formImageUrl && (
                    <img src={formImageUrl} alt="" className="w-10 h-10 rounded-lg object-cover border" />
                  )}
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageUpload}
                    className="text-xs text-slate-500"
                  />
                </div>
              </div>

              <div className="pt-4 flex justify-end gap-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 hover:text-slate-800"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 bg-brand-900 hover:bg-brand-800 text-white text-xs font-bold rounded-xl shadow-soft"
                >
                  {editingProductId ? 'Save Changes' : 'Create Product'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
