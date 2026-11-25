import React, { useCallback, useEffect, useState } from 'react';
import { useBusiness } from '../context/BusinessContext';
import { BUSINESS_CATEGORIES, CURRENCY_OPTIONS } from '../data/categories';
import { BusinessCategory, TeamInvitation, TeamRole } from '../types';
import { RefreshButton } from './RefreshButton';
import { 
  Building2, 
  User, 
  Upload, 
  Save, 
  Download, 
  RotateCcw, 
  Trash2, 
  ShieldAlert, 
  CheckCircle2, 
  Mail, 
  Phone, 
  MapPin, 
  FileText 
} from 'lucide-react';

interface BusinessSettingsViewProps {
  onOpenFirebaseSync?: () => void;
}

export const BusinessSettingsView: React.FC<BusinessSettingsViewProps> = ({ onOpenFirebaseSync }) => {
  const { 
    activeBusiness, 
    updateBusinessProfile, 
    resetToSampleData, 
    clearAllData,
    deleteBusiness,
    businesses,
    products,
    customers,
    receipts,
    addToast,
    firebaseProjectId,
    currentUser,
    getTeamInvitations,
    inviteTeamMember,
    revokeTeamInvitation,
    activities,
    refreshWorkspace
  } = useBusiness();

  const [teamInvitations, setTeamInvitations] = useState<TeamInvitation[]>([]);
  const [inviteName, setInviteName] = useState('');
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteRole, setInviteRole] = useState<TeamRole>('employee');
  const [inviteError, setInviteError] = useState('');
  const [inviteLink, setInviteLink] = useState('');
  const [isInviting, setIsInviting] = useState(false);

  const loadTeamInvitations = useCallback(async () => {
    if (currentUser?.role !== 'owner') return;
    try {
      const list = await getTeamInvitations();
      setTeamInvitations(list);
      setInviteError('');
    } catch (error: any) {
      setInviteError(error?.message || 'Could not load team invitations.');
    }
  }, [currentUser?.role, getTeamInvitations]);

  useEffect(() => {
    void loadTeamInvitations();
  }, [loadTeamInvitations, activeBusiness.id]);

  const handleInvite = async (event: React.FormEvent) => {
    event.preventDefault();
    setInviteError('');
    setInviteLink('');
    setIsInviting(true);
    try {
      const invitation = await inviteTeamMember({ fullName: inviteName, email: inviteEmail, role: inviteRole });
      setTeamInvitations(prev => [invitation, ...prev]);
      setInviteLink(`${window.location.origin}/join/${invitation.id}`);
      setInviteName('');
      setInviteEmail('');
    } catch (error: any) {
      setInviteError(error?.message || 'Could not create the invitation.');
    } finally {
      setIsInviting(false);
    }
  };

  // Profile fields
  const [name, setName] = useState(activeBusiness.name);
  const [tagline, setTagline] = useState(activeBusiness.tagline || '');
  const [category, setCategory] = useState<BusinessCategory>(activeBusiness.category);
  const [customCategory, setCustomCategory] = useState(activeBusiness.customCategory || '');
  const [phone, setPhone] = useState(activeBusiness.phone);
  const [email, setEmail] = useState(activeBusiness.email || '');
  const [address, setAddress] = useState(activeBusiness.address || '');
  const [city, setCity] = useState(activeBusiness.city || '');
  const [country, setCountry] = useState(activeBusiness.country || '');
  const [taxNumber, setTaxNumber] = useState(activeBusiness.taxNumber || '');
  const [logoUrl, setLogoUrl] = useState(activeBusiness.logoUrl || '/brand-logo.jpg');
  const [currency, setCurrency] = useState(activeBusiness.currency);
  const [defaultTaxRate, setDefaultTaxRate] = useState(activeBusiness.defaultTaxRate);

  // Owner fields
  const [ownerName, setOwnerName] = useState(activeBusiness.owner.fullName);
  const [ownerPhone, setOwnerPhone] = useState(activeBusiness.owner.phone);
  const [ownerEmail, setOwnerEmail] = useState(activeBusiness.owner.email);
  const [ownerRole, setOwnerRole] = useState(activeBusiness.owner.role || 'Business Owner');

  useEffect(() => {
    setName(activeBusiness.name);
    setTagline(activeBusiness.tagline || '');
    setCategory(activeBusiness.category);
    setCustomCategory(activeBusiness.customCategory || '');
    setPhone(activeBusiness.phone);
    setEmail(activeBusiness.email || '');
    setAddress(activeBusiness.address || '');
    setCity(activeBusiness.city || '');
    setCountry(activeBusiness.country || '');
    setTaxNumber(activeBusiness.taxNumber || '');
    setLogoUrl(activeBusiness.logoUrl || '/brand-logo.jpg');
    setCurrency(activeBusiness.currency);
    setDefaultTaxRate(activeBusiness.defaultTaxRate);
    setOwnerName(activeBusiness.owner.fullName);
    setOwnerPhone(activeBusiness.owner.phone);
    setOwnerEmail(activeBusiness.owner.email);
    setOwnerRole(activeBusiness.owner.role || 'Business Owner');
  }, [activeBusiness]);

  // Handle Logo Upload
  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          setLogoUrl(event.target.result as string);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  // Save changes
  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    const curr = CURRENCY_OPTIONS.find(c => c.code === currency) || CURRENCY_OPTIONS[0];

    updateBusinessProfile({
      name: name.trim(),
      tagline: tagline.trim() || undefined,
      category,
      customCategory: category === 'Other' ? customCategory.trim() : undefined,
      phone: phone.trim(),
      email: email.trim() || undefined,
      address: address.trim() || undefined,
      city: city.trim() || undefined,
      country: country.trim() || undefined,
      taxNumber: taxNumber.trim() || undefined,
      logoUrl,
      currency: curr.code,
      currencySymbol: curr.symbol,
      defaultTaxRate: Number(defaultTaxRate) || 0,
      owner: {
        fullName: ownerName.trim(),
        phone: ownerPhone.trim(),
        email: ownerEmail.trim(),
        role: ownerRole.trim()
      }
    });
  };

  // Export full business data JSON backup
  const handleExportBackup = () => {
    const backupData = {
      business: activeBusiness,
      products,
      customers,
      receipts,
      exportedAt: new Date().toISOString(),
      system: 'SmartBiz OS',
    };

    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(backupData, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', `${activeBusiness.name.replace(/[^A-Za-z0-9]/g, '_')}_Backup.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();

    addToast({
      type: 'success',
      title: 'Backup Downloaded',
      message: 'All business records successfully archived.'
    });
  };

  const getReportData = () => ({
    business: activeBusiness,
    products,
    customers,
    receipts,
    exportedAt: new Date().toISOString(),
    system: 'SmartBiz OS',
  });

  const downloadReport = (content: string, mimeType: string, extension: string) => {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `${activeBusiness.name.replace(/[^A-Za-z0-9]/g, '_')}_Report.${extension}`;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    URL.revokeObjectURL(url);
  };

  const reportRecord = (value: unknown): Record<string, unknown> =>
    value && typeof value === 'object' && !Array.isArray(value) ? value as Record<string, unknown> : {};

  const reportValue = (value: unknown): string => {
    if (value == null || value === '') return '';
    if (typeof value === 'boolean') return value ? 'Yes' : 'No';
    return typeof value === 'object' ? JSON.stringify(value) : String(value);
  };

  const reportField = (record: Record<string, unknown>, names: string[]) => {
    const key = Object.keys(record).find(candidate => names.includes(candidate.toLowerCase()));
    return key ? record[key] : '';
  };

  const reportLabel = (key: string) => key
    .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
    .replace(/[_-]+/g, ' ')
    .replace(/^\w/, char => char.toUpperCase());

  const handleExportPdf = () => {
    const report = getReportData();
    const popup = window.open('', '_blank');
    if (!popup) {
      addToast({ type: 'error', title: 'Could not open report', message: 'Allow pop-ups to print or save this report as PDF.' });
      return;
    }
    const escapeHtml = (value: unknown) => {
      const text = reportValue(value) || '—';
      return text.replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char] || char));
    };
    const sections = [
      ['Business details', [reportRecord(report.business)]],
      ['Products', report.products],
      ['Customers', report.customers],
      ['Receipts', report.receipts],
    ] as const;
    const receiptRecords = report.receipts.map(reportRecord);
    const pendingCount = receiptRecords.filter(record => /pending|unpaid|due/i.test(String(reportField(record, ['status', 'state'])))).length;
    const salesTotal = receiptRecords.reduce((sum, record) => {
      const amount = Number(reportField(record, ['amount', 'total', 'grandtotal']));
      return sum + (Number.isFinite(amount) ? amount : 0);
    }, 0);
    const sectionsHtml = sections.map(([title, values]) => {
      const items = values.map(reportRecord);
      const recordsHtml = items.map((item, index) => {
        const identity = reportField(item, ['name', 'title', 'id']);
        const heading = title === 'Business details' ? activeBusiness.name : `${title.slice(0, -1)} ${reportValue(identity) || index + 1}`;
        const rows = Object.entries(item)
          .filter(([key, value]) => value != null && value !== '' && !/(?:image|logo|photo|picture|avatar|url|uri)/i.test(key))
          .map(([key, value]) => `<tr><th>${escapeHtml(reportLabel(key))}</th><td>${escapeHtml(value)}</td></tr>`)
          .join('');
        return `<article><h3>${escapeHtml(heading)}</h3><table><tbody>${rows || '<tr><td>No details available.</td></tr>'}</tbody></table></article>`;
      }).join('');
      return `<section><h2>${title} <span>(${items.length})</span></h2>${recordsHtml || '<p class="empty">No records available.</p>'}</section>`;
    }).join('');
    const contact = [activeBusiness.phone, activeBusiness.email].filter(Boolean).join(' · ');
    const location = [activeBusiness.address, activeBusiness.city, activeBusiness.country].filter(Boolean).join(', ');
    popup.document.write(`<!doctype html><html><head><meta charset="utf-8"><title>${escapeHtml(activeBusiness.name)} — Business report</title><style>
      *{box-sizing:border-box}body{font:13px Arial,Helvetica,sans-serif;color:#1f2937;margin:0;background:#f8fafc}.page{max-width:900px;margin:28px auto;background:#fff;padding:36px 42px;border:1px solid #e5e7eb}
      header{display:flex;align-items:center;gap:20px;padding-bottom:22px;border-bottom:3px solid #0f766e}.logo{width:82px;height:82px;object-fit:contain;border:1px solid #e5e7eb;border-radius:10px;padding:5px}.brand h1{font-size:25px;margin:0 0 6px;color:#111827}.brand p{margin:3px 0;color:#4b5563}.subtitle{font-size:14px;color:#0f766e!important;font-weight:700}
      .generated{color:#6b7280;font-size:11px;margin:14px 0 20px}.summary{display:grid;grid-template-columns:repeat(4,1fr);gap:10px;margin:18px 0}.metric{border:1px solid #dbe3e7;background:#f8fafc;border-radius:8px;padding:12px}.metric strong{display:block;font-size:19px;color:#0f766e;margin-bottom:4px}.metric span{font-size:11px;color:#4b5563}.sales{margin:10px 0 28px}
      h2{font-size:17px;margin:28px 0 12px;padding-bottom:7px;border-bottom:1px solid #cbd5e1;color:#111827}h2 span{font-size:13px;color:#64748b}article{margin:0 0 14px;break-inside:avoid}h3{font-size:13px;margin:0;padding:8px 10px;background:#f1f5f9;border:1px solid #dbe3e7;border-bottom:0}table{width:100%;border-collapse:collapse;table-layout:fixed}td,th{border:1px solid #dbe3e7;padding:7px 9px;text-align:left;overflow-wrap:anywhere;vertical-align:top}th{width:30%;font-weight:600;background:#fbfdff;color:#475569}.empty{color:#64748b;font-style:italic}.footer{border-top:1px solid #e5e7eb;margin-top:30px;padding-top:12px;color:#6b7280;font-size:10px}
      @media print{body{background:#fff}.page{max-width:none;margin:0;border:0;padding:12mm}h2{break-after:avoid}article{break-inside:avoid}}
      @media(max-width:600px){.page{margin:0;padding:20px}.summary{grid-template-columns:repeat(2,1fr)}}
      </style></head><body><main class="page"><header><div class="brand"><h1>${escapeHtml(activeBusiness.name)}</h1><p class="subtitle">Business report</p>${location ? `<p>${escapeHtml(location)}</p>` : ''}${contact ? `<p>${escapeHtml(contact)}</p>` : ''}</div></header>
      <p class="generated">Generated ${escapeHtml(new Date(report.exportedAt).toLocaleString())}</p>
      <div class="summary"><div class="metric"><strong>${report.products.length}</strong><span>Products</span></div><div class="metric"><strong>${report.customers.length}</strong><span>Customers</span></div><div class="metric"><strong>${report.receipts.length}</strong><span>Receipts / sales</span></div><div class="metric"><strong>${pendingCount}</strong><span>Pending / unpaid receipts</span></div></div>
      <div class="metric sales"><strong>${escapeHtml(activeBusiness.currencySymbol || activeBusiness.currency || '')} ${salesTotal.toFixed(2)}</strong><span>Total recorded receipt value</span></div>
      ${sectionsHtml}<div class="footer">${escapeHtml(activeBusiness.name)} · Business records · ${escapeHtml(report.system)}</div></main>
      <script>window.onload=()=>window.print();</script></body></html>`);
    popup.document.close();
    addToast({ type: 'success', title: 'Report Ready', message: 'Use the print dialog to save the report as a PDF.' });
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-5xl mx-auto space-y-8 text-left">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-200">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              Business Profile & Settings
            </h1>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-slate-100 text-slate-700">
              Workspace #{activeBusiness.id}
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Manage your legal entity information, tax registration, branding, and data backups
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
          <RefreshButton
            sectionLabel="Settings & Team"
            onRefresh={() => refreshWorkspace({ label: 'Settings & Team', onAfterRefresh: loadTeamInvitations })}
            className="py-2.5"
          />
          <button
            onClick={handleSaveProfile}
            className="px-6 py-2.5 bg-brand-900 hover:bg-brand-800 text-white font-bold text-xs sm:text-sm rounded-xl shadow-soft hover:shadow-premium flex items-center gap-2 transition-all"
          >
            <Save className="w-4 h-4 text-brand-200" />
            <span>Save Changes</span>
          </button>
        </div>
      </div>

      <form onSubmit={handleSaveProfile} className="space-y-6">
        
        {/* Business Identity & Logo */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-soft space-y-5">
          <div className="flex items-center gap-2 pb-2 border-b border-slate-100">
            <Building2 className="w-4 h-4 text-brand-500" />
            <h3 className="text-base font-bold text-slate-900">Business Identity & Branding</h3>
          </div>

          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-6">
            <div className="relative group">
              <img
                src={logoUrl}
                alt="Business logo"
                className="w-24 h-24 rounded-2xl object-contain border border-slate-200 bg-slate-50 p-1.5 shadow-xs"
              />
            </div>
            <div className="space-y-1.5">
              <span className="text-xs font-bold text-slate-800 block">Official Business Logo</span>
              <p className="text-xs text-slate-500">
                Displayed at the top of your digital invoices and printable customer receipts.
              </p>
              <label className="cursor-pointer inline-flex items-center gap-1.5 px-3 py-1.5 bg-slate-100 hover:bg-slate-200 rounded-lg text-xs font-semibold text-slate-700 border border-slate-300">
                <Upload className="w-3.5 h-3.5" />
                <span>Upload New Logo</span>
                <input type="file" accept="image/*" onChange={handleLogoUpload} className="hidden" />
              </label>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Business Legal Name <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 font-bold"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Tagline / Motto <span className="text-slate-400 font-normal">(optional)</span>
              </label>
              <input
                type="text"
                value={tagline}
                onChange={(e) => setTagline(e.target.value)}
                placeholder="e.g. Trusted Healthcare & Pharmacy"
                className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Business Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as BusinessCategory)}
                className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 font-medium"
              >
                {BUSINESS_CATEGORIES.map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Tax Registration ID / VAT / GST / NTN <span className="text-slate-400 font-normal">(optional)</span>
              </label>
              <input
                type="text"
                value={taxNumber}
                onChange={(e) => setTaxNumber(e.target.value)}
                placeholder="TAX-US-94810294"
                className="w-full px-3 py-2 text-xs font-mono rounded-xl border border-slate-300"
              />
            </div>
          </div>

          {category === 'Other' && (
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Specify Custom Category</label>
              <input
                type="text"
                value={customCategory}
                onChange={(e) => setCustomCategory(e.target.value)}
                placeholder="Custom Industry / Specialization"
                className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300"
              />
            </div>
          )}
        </div>

        {/* Contact & Physical Address */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-soft space-y-4">
          <div className="flex items-center gap-2 pb-2 border-b border-slate-100">
            <MapPin className="w-4 h-4 text-brand-500" />
            <h3 className="text-base font-bold text-slate-900">Contact & Address Details</h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Business Phone <span className="text-rose-500">*</span>
              </label>
              <input
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Business Email <span className="text-slate-400 font-normal">(optional)</span>
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Physical Street Address <span className="text-slate-400 font-normal">(optional)</span>
              </label>
              <input
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Suite 400, 742 Evergreen Plaza"
                className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">City, State / ZIP</label>
              <input
                type="text"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="New York, NY 10001"
                className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300"
              />
            </div>
          </div>
        </div>

        {/* Financial & Currency Preferences */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-soft space-y-4">
          <div className="flex items-center gap-2 pb-2 border-b border-slate-100">
            <FileText className="w-4 h-4 text-brand-500" />
            <h3 className="text-base font-bold text-slate-900">Currency & Tax Preferences</h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Operating Currency</label>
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

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Default Sales Tax Rate (%)</label>
              <input
                type="number"
                step="0.1"
                min="0"
                value={defaultTaxRate}
                onChange={(e) => setDefaultTaxRate(Math.max(0, parseFloat(e.target.value) || 0))}
                className="w-full px-3 py-2 text-xs font-mono rounded-xl border border-slate-300"
              />
            </div>
          </div>
        </div>

        {/* Owner Information */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-soft space-y-4">
          <div className="flex items-center gap-2 pb-2 border-b border-slate-100">
            <User className="w-4 h-4 text-brand-500" />
            <h3 className="text-base font-bold text-slate-900">Owner / Principal Administrator</h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Full Name</label>
              <input
                type="text"
                value={ownerName}
                onChange={(e) => setOwnerName(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Phone Number</label>
              <input
                type="tel"
                value={ownerPhone}
                onChange={(e) => setOwnerPhone(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300"
              />
            </div>
          </div>
        </div>

        {/* Action Save Button */}
        <div className="flex justify-end">
          <button
            type="submit"
            className="px-8 py-3 bg-brand-900 hover:bg-brand-800 text-white font-bold text-sm rounded-xl shadow-premium flex items-center gap-2 transition-all hover:scale-[1.02]"
          >
            <Save className="w-4 h-4 text-brand-200" />
            <span>Save Profile Settings</span>
          </button>
        </div>
      </form>


      {currentUser?.role === 'owner' && <section className="bg-white p-6 rounded-2xl border border-slate-200 shadow-soft space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-extrabold text-slate-900">Team Access & Activity</h2>
            <p className="text-xs text-slate-500 mt-1">Invite staff with separate accounts. Team members verify their email and choose their own password.</p>
          </div>
          <RefreshButton
            label="Refresh Team & Activity"
            onRefresh={() => refreshWorkspace({ label: 'Team & Activity', onAfterRefresh: loadTeamInvitations })}
          />
        </div>
        <form onSubmit={handleInvite} className="grid grid-cols-1 sm:grid-cols-4 gap-3 items-end rounded-xl bg-slate-50 border border-slate-200 p-4">
          <label className="text-xs font-semibold text-slate-700">Full name
            <input required value={inviteName} onChange={e => setInviteName(e.target.value)} className="mt-1 w-full px-3 py-2 rounded-lg border border-slate-300 bg-white" />
          </label>
          <label className="text-xs font-semibold text-slate-700">Email
            <input required type="email" value={inviteEmail} onChange={e => setInviteEmail(e.target.value)} className="mt-1 w-full px-3 py-2 rounded-lg border border-slate-300 bg-white" />
          </label>
          <label className="text-xs font-semibold text-slate-700">Role
            <select value={inviteRole} onChange={e => setInviteRole(e.target.value as TeamRole)} className="mt-1 w-full px-3 py-2 rounded-lg border border-slate-300 bg-white">
              <option value="manager">Manager</option><option value="employee">Employee</option>
            </select>
          </label>
          <button disabled={isInviting} className="px-4 py-2 rounded-lg bg-brand-900 text-white text-xs font-bold disabled:opacity-60">{isInviting ? 'Creating link…' : 'Create invite link'}</button>
        </form>
        {inviteError && <p role="alert" className="text-xs text-rose-700">{inviteError}</p>}
        {inviteLink && <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 space-y-2">
          <p className="text-xs font-bold text-emerald-900">Invite link ready — send it to the matching email address.</p>
          <div className="flex flex-col sm:flex-row gap-2"><input readOnly value={inviteLink} className="min-w-0 flex-1 px-3 py-2 rounded-lg border border-emerald-200 bg-white text-xs" /><button type="button" onClick={() => void navigator.clipboard.writeText(inviteLink).then(() => addToast({ type: 'success', title: 'Copied', message: 'Invitation link copied.' }))} className="px-3 py-2 rounded-lg bg-emerald-700 text-white text-xs font-bold">Copy link</button></div>
        </div>}
        <div className="space-y-2">
          <h3 className="text-sm font-bold text-slate-800">Invitations and team access</h3>
          {teamInvitations.length === 0 && <p className="text-xs text-slate-500">No team invitations yet.</p>}
          {teamInvitations.map(invite => <div key={invite.id} className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 rounded-xl border border-slate-200 p-3">
            <div><p className="text-xs font-bold text-slate-900">{invite.fullName} <span className="font-medium text-slate-500">· {invite.role}</span></p><p className="text-[11px] text-slate-500">{invite.email} · {invite.status}</p></div>
            {invite.status !== 'revoked' && <div className="flex gap-2"><button type="button" onClick={() => { const link = `${window.location.origin}/join/${invite.id}`; setInviteLink(link); void navigator.clipboard.writeText(link).catch(() => {}); }} className="px-3 py-1.5 rounded-lg border border-slate-300 text-xs font-semibold">Copy link</button><button type="button" onClick={() => void revokeTeamInvitation(invite.id).then(() => setTeamInvitations(prev => prev.map(item => item.id === invite.id ? { ...item, status: 'revoked' } : item))).catch(error => setInviteError(error.message))} className="px-3 py-1.5 rounded-lg border border-rose-200 text-rose-700 text-xs font-semibold">Revoke</button></div>}
          </div>)}
        </div>
        <div className="space-y-2 border-t border-slate-100 pt-4">
          <h3 className="text-sm font-bold text-slate-800">Recent workspace activity</h3>
          {activities.length === 0 && <p className="text-xs text-slate-500">Actions by team members will appear here.</p>}
          {activities.slice(0, 20).map(activity => <div key={activity.id} className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 border-b border-slate-100 py-2 text-xs">
            <p className="text-slate-800"><strong>{activity.actorName}</strong> ({activity.actorRole}) {activity.action} <strong>{activity.targetName}</strong>{activity.details ? ` · ${activity.details}` : ''}</p>
            <time className="text-[10px] text-slate-500 shrink-0">{new Date(activity.createdAt).toLocaleString()}</time>
          </div>)}
        </div>
      </section>}

      {/* Danger Zone & Data Portability */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-soft space-y-5 pt-6">
        <div className="flex items-center gap-2 pb-2 border-b border-slate-100 text-rose-600">
          <ShieldAlert className="w-4 h-4" />
          <h3 className="text-base font-bold text-slate-900">Data Management & Workspaces</h3>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {/* Backup */}
          <div className="p-4 rounded-xl border border-slate-200 bg-slate-50 space-y-2">
            <span className="text-xs font-bold text-slate-900 block">Backup All Records</span>
            <p className="text-[11px] text-slate-500">
              Download a complete JSON snapshot of your products, customers, and receipts.
            </p>
            <div className="flex flex-wrap gap-2">
              {currentUser?.role !== 'owner' && <button
                onClick={handleExportBackup}
                className="px-3 py-1.5 bg-white hover:bg-slate-100 border border-slate-300 rounded-lg text-xs font-semibold text-slate-700 flex items-center gap-1.5"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Export JSON</span>
              </button>}
              {currentUser?.role === 'owner' && <>
                <button onClick={handleExportPdf} className="px-3 py-1.5 bg-white hover:bg-slate-100 border border-slate-300 rounded-lg text-xs font-semibold text-slate-700 flex items-center gap-1.5">
                  <FileText className="w-3.5 h-3.5" /><span>Export PDF</span>
                </button>
              </>}
            </div>
          </div>


          {/* Clear / Start Clean */}
          <div className="p-4 rounded-xl border border-slate-200 bg-slate-50 space-y-2">
            <span className="text-xs font-bold text-rose-700 block">Clear All Records</span>
            <p className="text-[11px] text-slate-500">
              Erase existing receipts and catalog to start with a fresh clean slate.
            </p>
            <button
              onClick={() => {
                if (confirm('Are you sure you want to erase all data and start completely fresh?')) {
                  clearAllData();
                }
              }}
              className="px-3 py-1.5 bg-rose-50 hover:bg-rose-100 border border-rose-200 rounded-lg text-xs font-semibold text-rose-700 flex items-center gap-1.5"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Clear Everything</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
