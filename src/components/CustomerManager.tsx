import React, { useState, useMemo, useRef } from 'react';
import { useEscapeKey } from '../hooks/useEscapeKey';
import { useDialogFocus } from '../hooks/useDialogFocus';
import { useBusiness } from '../context/BusinessContext';
import { Customer } from '../types';
import { RefreshButton } from './RefreshButton';
import { 
  Users, 
  Plus, 
  Search, 
  Phone, 
  Mail, 
  MapPin, 
  Edit3, 
  Trash2, 
  Receipt as ReceiptIcon, 
  X,
  Eye,
  Upload
} from 'lucide-react';

interface CustomerManagerProps {
  onOpenReceipt: (id: string) => void;
}

export const CustomerManager: React.FC<CustomerManagerProps> = ({ onOpenReceipt }) => {
  const { 
    activeBusiness, 
    customers, 
    receipts, 
    addCustomer, 
    updateCustomer, 
    deleteCustomer,
    currentUser,
    setCurrentView,
    addToast
  } = useBusiness();

  const currencySymbol = activeBusiness.currencySymbol || '$';

  // Search
  const [searchTerm, setSearchTerm] = useState('');
  const [groupFilter, setGroupFilter] = useState('All');

  // Customer Add/Edit Modal
  const [isModalOpen, setIsModalOpen] = useState(false);
  const editDialogRef = useRef<HTMLDivElement>(null);
  useEscapeKey(isModalOpen, () => setIsModalOpen(false));
  useDialogFocus(isModalOpen, editDialogRef);
  const [editingCustomerId, setEditingCustomerId] = useState<string | null>(null);

  // Form
  const [formName, setFormName] = useState('');
  const [formPhone, setFormPhone] = useState('');
  const [formEmail, setFormEmail] = useState('');
  const [formAddress, setFormAddress] = useState('');
  const [formGroup, setFormGroup] = useState<Customer['group']>('Regular');
  const [formNotes, setFormNotes] = useState('');

  // Selected customer for detailed view drawer
  const [viewingCustomerId, setViewingCustomerId] = useState<string | null>(null);
  const profileDialogRef = useRef<HTMLDivElement>(null);
  useDialogFocus(Boolean(viewingCustomerId), profileDialogRef);

  // Compute spend stats per customer
  const customerStats = useMemo(() => {
    const stats: { [id: string]: { totalSpend: number; receiptCount: number; lastDate?: string } } = {};
    
    customers.forEach(c => {
      stats[c.id] = { totalSpend: 0, receiptCount: 0 };
    });

    receipts.forEach(r => {
      if (r.customerId && stats[r.customerId]) {
        stats[r.customerId].totalSpend += r.grandTotal;
        stats[r.customerId].receiptCount += 1;
        if (!stats[r.customerId].lastDate || new Date(r.date) > new Date(stats[r.customerId].lastDate!)) {
          stats[r.customerId].lastDate = r.date;
        }
      }
    });

    return stats;
  }, [customers, receipts]);

  // Open add modal
  const handleOpenAddModal = () => {
    setEditingCustomerId(null);
    setFormName('');
    setFormPhone('');
    setFormEmail('');
    setFormAddress('');
    setFormGroup('Regular');
    setFormNotes('');
    setIsModalOpen(true);
  };

  // Open edit modal
  const handleOpenEditModal = (c: Customer) => {
    setEditingCustomerId(c.id);
    setFormName(c.name);
    setFormPhone(c.phone || '');
    setFormEmail(c.email || '');
    setFormAddress(c.address || '');
    setFormGroup(c.group || 'Regular');
    setFormNotes(c.notes || '');
    setIsModalOpen(true);
  };

  // Submit customer form
  const handleSaveCustomer = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName.trim() || !formEmail.trim() || !formAddress.trim()) return;

    if (editingCustomerId) {
      updateCustomer(editingCustomerId, {
        name: formName.trim(),
        phone: formPhone.trim() || undefined,
        email: formEmail.trim(),
        address: formAddress.trim(),
        group: formGroup,
        notes: formNotes.trim() || undefined,
      });
    } else {
      addCustomer({
        name: formName.trim(),
        phone: formPhone.trim() || undefined,
        email: formEmail.trim(),
        address: formAddress.trim(),
        group: formGroup,
        notes: formNotes.trim() || undefined,
      });
    }

    setIsModalOpen(false);
  };

  // Filtered customer list
  const filteredCustomers = useMemo(() => {
    return customers.filter(c => {
      const matchSearch = 
        c.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (c.phone && c.phone.includes(searchTerm)) ||
        (c.email && c.email.toLowerCase().includes(searchTerm.toLowerCase()));
      if (!matchSearch) return false;

      if (groupFilter !== 'All' && c.group !== groupFilter) {
        return false;
      }

      return true;
    });
  }, [customers, searchTerm, groupFilter]);

  // Viewing customer details
  const viewingCustomer = customers.find(c => c.id === viewingCustomerId);
  useEscapeKey(Boolean(viewingCustomerId), () => setViewingCustomerId(null));
  const viewingCustomerReceipts = receipts.filter(r => r.customerId === viewingCustomerId);

  const handleImportJson = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    try {
      const parsed = JSON.parse(await file.text());
      const rows = Array.isArray(parsed) ? parsed : parsed.customers;
      if (!Array.isArray(rows)) throw new Error('JSON must contain an array of customers.');
      const valid = rows.filter((row: any) => row && typeof row.name === 'string' && row.name.trim());
      if (!valid.length) throw new Error('No valid customers found. Each customer needs a name.');
      valid.forEach((row: any) => addCustomer({
        name: row.name.trim(), phone: row.phone ? String(row.phone) : undefined,
        email: row.email ? String(row.email) : undefined, address: row.address ? String(row.address) : undefined,
        group: ['Regular', 'VIP', 'Wholesale', 'Corporate', 'Walk-in'].includes(row.group) ? row.group : 'Regular',
        notes: row.notes ? String(row.notes) : undefined
      }));
      addToast({ type: 'success', title: 'Customers imported', message: `${valid.length} customers were added.` });
    } catch (error: any) {
      addToast({ type: 'error', title: 'Import failed', message: error?.message || 'Could not read this JSON file.' });
    }
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-6 text-left">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-200">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              Customer Directory
            </h1>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-slate-100 text-slate-700">
              {customers.length} Registered
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Maintain client records, track lifetime purchase history, and manage outstanding balances
          </p>
        </div>

        <div className="flex flex-wrap gap-2 self-start sm:self-auto">
          <RefreshButton sectionLabel="Customer Directory" className="py-2.5" />
          <label className="px-4 py-2.5 bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 font-bold text-xs sm:text-sm rounded-xl flex items-center gap-2 cursor-pointer">
            <Upload className="w-4 h-4" /><span>Import JSON</span>
            <input type="file" accept="application/json,.json" className="hidden" onChange={handleImportJson} />
          </label>
          <button onClick={handleOpenAddModal} className="px-4 py-2.5 bg-brand-900 hover:bg-brand-800 text-white font-bold text-xs sm:text-sm rounded-xl shadow-soft flex items-center gap-2 self-start sm:self-auto">
            <Plus className="w-4 h-4 text-brand-200" /><span>Add New Customer</span>
          </button>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-soft flex flex-col sm:flex-row gap-3 items-center">
        <div className="relative flex-1 w-full">
          <input
            type="text"
            placeholder="Search customer by full name, phone number, or email..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-4 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-brand-500/30"
          />
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
        </div>

        <select
          value={groupFilter}
          onChange={(e) => setGroupFilter(e.target.value)}
          className="px-3 py-2 text-xs rounded-xl border border-slate-300 font-medium bg-white w-full sm:w-auto"
        >
          <option value="All">All Groups</option>
          <option value="Regular">Regular</option>
          <option value="VIP">VIP</option>
          <option value="Corporate">Corporate</option>
          <option value="Wholesale">Wholesale</option>
          <option value="Walk-in">Walk-in</option>
        </select>
      </div>

      {/* Customers Cards / Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-soft overflow-hidden">
        {filteredCustomers.length > 0 ? (
          <>
          <div className="hidden overflow-x-auto md:block">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-500 uppercase text-[10px] tracking-wider border-b border-slate-200">
                <tr>
                  <th className="py-3.5 px-4 font-bold">Client Name</th>
                  <th className="py-3.5 px-4 font-bold">Group / Tier</th>
                  <th className="py-3.5 px-4 font-bold">Contact Info</th>
                  <th className="py-3.5 px-4 font-bold">Address</th>
                  <th className="py-3.5 px-4 font-bold text-center">Receipts</th>
                  <th className="py-3.5 px-4 font-bold text-right">Lifetime Spend</th>
                  <th className="py-3.5 px-4 font-bold text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredCustomers.map((c) => {
                  const stats = customerStats[c.id] || { totalSpend: 0, receiptCount: 0 };
                  const isVip = c.group === 'VIP';

                  return (
                    <tr key={c.id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="py-4 px-4">
                        <div className="flex items-center gap-3">
                          <div className={`w-9 h-9 rounded-full flex items-center justify-center font-bold text-xs uppercase shrink-0 ${
                            isVip ? 'bg-amber-100 text-amber-800 border border-amber-300' : 'bg-brand-100 text-brand-900'
                          }`}>
                            {c.name.substring(0, 2)}
                          </div>
                          <div>
                            <span className="font-bold text-slate-900 block">{c.name}</span>
                            {c.notes && (
                              <span className="text-[10px] text-slate-400 line-clamp-1 max-w-xs">{c.notes}</span>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="py-4 px-4">
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          isVip ? 'bg-amber-100 text-amber-800' :
                          c.group === 'Corporate' ? 'bg-purple-100 text-purple-800' :
                          'bg-slate-100 text-slate-700'
                        }`}>
                          {c.group || 'Regular'}
                        </span>
                      </td>
                      <td className="py-4 px-4 text-slate-600 space-y-0.5">
                        {c.phone ? (
                          <div className="flex items-center gap-1.5 text-slate-700 font-medium">
                            <Phone className="w-3 h-3 text-slate-400" />
                            <span>{c.phone}</span>
                          </div>
                        ) : (
                          <span className="text-slate-400 italic">No phone</span>
                        )}
                        {c.email && (
                          <div className="flex items-center gap-1.5 text-[11px] text-slate-500">
                            <Mail className="w-3 h-3 text-slate-400" />
                            <span>{c.email}</span>
                          </div>
                        )}
                      </td>
                      <td className="py-4 px-4 text-slate-600 max-w-xs truncate">
                        {c.address ? (
                          <div className="flex items-center gap-1.5 truncate">
                            <MapPin className="w-3 h-3 text-slate-400 shrink-0" />
                            <span className="truncate">{c.address}</span>
                          </div>
                        ) : (
                          <span className="text-slate-400 italic">—</span>
                        )}
                      </td>
                      <td className="py-4 px-4 text-center font-mono font-bold text-slate-800">
                        {stats.receiptCount}
                      </td>
                      <td className="py-4 px-4 text-right font-mono font-bold text-slate-900 text-sm">
                        {currencySymbol}{stats.totalSpend.toFixed(2)}
                      </td>
                      <td className="py-4 px-4 text-center">
                        <div className="flex items-center justify-center gap-1">
                          <button
                            onClick={() => setViewingCustomerId(c.id)}
                            className="p-1.5 text-slate-600 hover:text-brand-900 hover:bg-slate-100 rounded-lg"
                            title="View Customer Profile & Receipts"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleOpenEditModal(c)}
                            className="p-1.5 text-slate-600 hover:text-brand-900 hover:bg-slate-100 rounded-lg"
                            title="Edit Customer"
                          >
                            <Edit3 className="w-4 h-4" />
                          </button>
                          {currentUser?.role !== 'employee' && <button
                            onClick={() => {
                              if (confirm(`Remove "${c.name}" from your customer directory?`)) {
                                deleteCustomer(c.id);
                              }
                            }}
                            className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg"
                            title="Delete Customer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <div className="space-y-3 p-3 md:hidden">
            {filteredCustomers.map(c => {
              const stats = customerStats[c.id] || { totalSpend: 0, receiptCount: 0 };
              const isVip = c.group === 'VIP';
              return <article key={c.id} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
                <div className="flex items-start gap-3">
                  <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-xs font-bold uppercase ${isVip ? 'border border-amber-300 bg-amber-100 text-amber-800' : 'bg-brand-100 text-brand-900'}`}>{c.name.substring(0, 2)}</div>
                  <div className="min-w-0 flex-1"><h3 className="break-words text-sm font-bold text-slate-900">{c.name}</h3><span className="mt-1 inline-flex rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-600">{c.group || 'Regular'}</span></div>
                  <div className="text-right"><span className="block text-[10px] uppercase text-slate-400">Lifetime spend</span><strong className="font-mono text-sm text-slate-900">{currencySymbol}{stats.totalSpend.toFixed(2)}</strong></div>
                </div>
                <div className="mt-3 space-y-1 border-t border-slate-100 pt-3 text-xs text-slate-600">
                  {c.phone && <p className="break-all">{c.phone}</p>}
                  {c.email && <p className="break-all">{c.email}</p>}
                  {c.address && <p className="break-words text-slate-500">{c.address}</p>}
                  <p className="text-[11px] text-slate-500">{stats.receiptCount} receipt{stats.receiptCount === 1 ? '' : 's'}</p>
                </div>
                <div className="mt-3 grid grid-cols-3 gap-2 border-t border-slate-100 pt-3">
                  <button onClick={() => setViewingCustomerId(c.id)} aria-label={`View ${c.name} profile`} className="flex items-center justify-center gap-1 rounded-lg border border-slate-200 py-2 text-[11px] font-bold text-slate-700"><Eye className="h-3.5 w-3.5" />View</button>
                  <button onClick={() => handleOpenEditModal(c)} aria-label={`Edit ${c.name}`} className="flex items-center justify-center gap-1 rounded-lg border border-slate-200 py-2 text-[11px] font-bold text-slate-700"><Edit3 className="h-3.5 w-3.5" />Edit</button>
                  {currentUser?.role !== 'employee' && <button onClick={() => { if (confirm(`Remove "${c.name}" from your customer directory?`)) deleteCustomer(c.id); }} aria-label={`Delete ${c.name}`} className="flex items-center justify-center gap-1 rounded-lg border border-rose-200 py-2 text-[11px] font-bold text-rose-700"><Trash2 className="h-3.5 w-3.5" />Delete</button>}
                </div>
              </article>;
            })}
          </div>
          </>
        ) : (
          <div className="p-12 text-center space-y-3">
            <Users className="w-12 h-12 text-slate-300 mx-auto" />
            <h4 className="text-base font-bold text-slate-800">No Customers Found</h4>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">
              Add your clients to save their information and associate receipts with them.
            </p>
            <button
              onClick={handleOpenAddModal}
              className="px-4 py-2 bg-brand-900 text-white rounded-xl text-xs font-bold"
            >
              Add First Customer
            </button>
          </div>
        )}
      </div>

      {/* Add / Edit Customer Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div ref={editDialogRef} role="dialog" aria-modal="true" aria-labelledby="customer-edit-title" tabIndex={-1} className="bg-white rounded-3xl max-w-lg w-full shadow-2xl border border-slate-200 overflow-hidden text-left animate-in fade-in zoom-in-95">
            <div className="bg-brand-900 text-white p-5 flex justify-between items-center">
              <div>
                <h3 id="customer-edit-title" className="text-base font-bold">
                  {editingCustomerId ? 'Edit Customer' : 'Add New Customer'}
                </h3>
                <p className="text-xs text-brand-200">
                  Customer directory for {activeBusiness.name}
                </p>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-white/70 hover:text-white p-1 rounded-lg"
                aria-label="Close customer form"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveCustomer} className="p-6 space-y-4">
              {/* Full Name */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Full Name <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  placeholder="e.g. Ahmed Khan"
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:ring-2 focus:ring-brand-500/30 font-semibold"
                />
              </div>

              {/* Phone (Optional) & Email (Required) */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Phone Number <span className="text-slate-400 font-normal">(optional)</span>
                  </label>
                  <input
                    type="tel"
                    value={formPhone}
                    onChange={(e) => setFormPhone(e.target.value)}
                    placeholder="+92 300 1234567"
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Email Address <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="email"
                    required
                    value={formEmail}
                    onChange={(e) => setFormEmail(e.target.value)}
                    placeholder="ahmed@example.com"
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300"
                  />
                </div>
              </div>

              {/* Address (Required) */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Address / City <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={formAddress}
                  onChange={(e) => setFormAddress(e.target.value)}
                  placeholder="House 12, Gulberg III, Lahore"
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300"
                />
              </div>

              {/* Customer Tier / Group */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Client Tier / Group
                </label>
                <select
                  value={formGroup}
                  onChange={(e) => setFormGroup(e.target.value as any)}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 font-medium"
                >
                  <option value="Regular">Regular Customer</option>
                  <option value="VIP">VIP Client (Preferred)</option>
                  <option value="Corporate">Corporate Account</option>
                  <option value="Wholesale">Wholesale Buyer</option>
                  <option value="Walk-in">Walk-in</option>
                </select>
              </div>

              {/* Notes */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Notes & Preferences <span className="text-slate-400 font-normal">(optional)</span>
                </label>
                <textarea
                  rows={2}
                  value={formNotes}
                  onChange={(e) => setFormNotes(e.target.value)}
                  placeholder="Payment preferences, delivery notes, special discounts..."
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300"
                />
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
                  {editingCustomerId ? 'Update Customer' : 'Save Customer'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Customer Profile & Purchase History Modal */}
      {viewingCustomer && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div ref={profileDialogRef} role="dialog" aria-modal="true" aria-labelledby="customer-profile-title" tabIndex={-1} className="bg-white rounded-3xl max-w-2xl w-full shadow-2xl border border-slate-200 overflow-hidden text-left animate-in fade-in zoom-in-95">
            <div className="bg-brand-900 text-white p-6 relative">
              <button
                onClick={() => setViewingCustomerId(null)}
                className="absolute top-5 right-5 text-white/70 hover:text-white p-1 rounded-lg"
                aria-label="Close customer profile"
              >
                <X className="w-5 h-5" />
              </button>
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-white/10 border border-white/20 flex items-center justify-center font-bold text-lg text-white">
                  {viewingCustomer.name.substring(0, 2).toUpperCase()}
                </div>
                <div>
                  <h3 id="customer-profile-title" className="text-lg font-bold">{viewingCustomer.name}</h3>
                  <p className="text-xs text-brand-200">
                    {viewingCustomer.group || 'Regular'} Client • {viewingCustomerReceipts.length} past receipts
                  </p>
                </div>
              </div>
            </div>

            <div className="p-6 space-y-6">
              {/* Summary Metrics */}
              <div className="grid grid-cols-2 gap-4">
                <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl">
                  <span className="text-[10px] uppercase font-bold text-slate-400 block">Total Lifetime Spend</span>
                  <div className="text-xl font-bold font-mono text-slate-900 mt-0.5">
                    {currencySymbol}
                    {viewingCustomerReceipts.reduce((sum, r) => sum + r.grandTotal, 0).toFixed(2)}
                  </div>
                </div>
                <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl">
                  <span className="text-[10px] uppercase font-bold text-slate-400 block">Contact Info</span>
                  <div className="text-xs text-slate-700 mt-0.5 space-y-0.5">
                    <p>{viewingCustomer.phone || 'No phone recorded'}</p>
                    <p>{viewingCustomer.email || 'No email recorded'}</p>
                  </div>
                </div>
              </div>

              {/* Past Receipts List */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                    Receipt History
                  </span>
                  <span className="text-xs text-slate-400">
                    {viewingCustomerReceipts.length} transactions
                  </span>
                </div>

                {viewingCustomerReceipts.length > 0 ? (
                  <div className="divide-y divide-slate-100 border border-slate-200 rounded-xl max-h-56 overflow-y-auto">
                    {viewingCustomerReceipts.map((r) => (
                      <div key={r.id} className="p-3 flex items-center justify-between text-xs hover:bg-slate-50">
                        <div>
                          <span className="font-mono font-bold text-slate-900">{r.receiptNumber}</span>
                          <span className="text-slate-400 ml-2">{new Date(r.date).toLocaleDateString()}</span>
                          <span className="text-slate-500 block text-[11px]">{r.items.length} items • {r.paymentMethod}</span>
                        </div>
                        <div className="flex items-center gap-3">
                          <span className="font-mono font-bold text-slate-900">
                            {currencySymbol}{r.grandTotal.toFixed(2)}
                          </span>
                          <button
                            onClick={() => {
                              setViewingCustomerId(null);
                              onOpenReceipt(r.id);
                            }}
                            className="px-2.5 py-1 text-slate-700 hover:text-brand-900 bg-slate-100 hover:bg-slate-200 rounded-lg text-xs font-semibold flex items-center gap-1"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            <span>View</span>
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-slate-400 italic">No receipts recorded for this customer yet.</p>
                )}
              </div>

              <div className="flex justify-end pt-2">
                <button
                  onClick={() => setViewingCustomerId(null)}
                  className="px-5 py-2 bg-slate-900 text-white rounded-xl text-xs font-bold"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
