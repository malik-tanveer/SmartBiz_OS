import React, { useEffect, useRef, useState } from 'react';
import { useEscapeKey } from '../hooks/useEscapeKey';
import { useDialogFocus } from '../hooks/useDialogFocus';
import { useNavigate } from 'react-router-dom';
import { useBusiness } from '../context/BusinessContext';
import { BUSINESS_CATEGORIES, CURRENCY_OPTIONS, DEFAULT_BRANDING_SETTINGS } from '../data/categories';
import { BusinessCategory, TeamRole } from '../types';
import confetti from 'canvas-confetti';
import { 
  X, 
  User, 
  Building2, 
  Layers, 
  ArrowRight, 
  ArrowLeft, 
  Check, 
  Upload, 
  Sparkles,
  Phone,
  Mail,
  Lock,
  MapPin,
  Image as ImageIcon,
  Loader2
} from 'lucide-react';

export const BusinessRegistrationModal: React.FC<{ initialCredentials?: { email: string; password: string } | null }> = ({ initialCredentials }) => {
  const { isRegisterModalOpen, setIsRegisterModalOpen, registerUserAndBusiness, addToast } = useBusiness();
  const navigate = useNavigate();

  // Multi-step progress (1: Owner Info, 2: Business Info, 3: Business Category)
  const [currentStep, setCurrentStep] = useState<1 | 2 | 3>(1);

  // Step 1: Owner Info
  const [ownerName, setOwnerName] = useState('');
  const [ownerPhone, setOwnerPhone] = useState('');
  const [ownerEmail, setOwnerEmail] = useState('');
  const [ownerPassword, setOwnerPassword] = useState('');

  // Step 2: Business Info
  const [businessName, setBusinessName] = useState('');
  const [businessPhone, setBusinessPhone] = useState('');
  const [businessEmail, setBusinessEmail] = useState('');
  const [businessAddress, setBusinessAddress] = useState('');
  const [businessLogoUrl, setBusinessLogoUrl] = useState('');
  const [selectedCurrency, setSelectedCurrency] = useState('PKR');

  // Step 3: Business Category
  const [selectedCategory, setSelectedCategory] = useState<BusinessCategory>('Medical Store / Pharmacy');
  const [customCategoryText, setCustomCategoryText] = useState('');
  const [managerInvite, setManagerInvite] = useState({ enabled: false, fullName: '', email: '' });
  const [employeeInvite, setEmployeeInvite] = useState({ enabled: false, fullName: '', email: '' });

  // Loading state
  const [isRegistering, setIsRegistering] = useState(false);

  // Validation errors
  const [errors, setErrors] = useState<{ [key: string]: string }>({});
  const [formError, setFormError] = useState('');
  const dialogRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!initialCredentials) return;
    setOwnerEmail(initialCredentials.email);
    setOwnerPassword(initialCredentials.password);
    setCurrentStep(1);
    setErrors({});
    setFormError('');
  }, [initialCredentials]);
  useEscapeKey(isRegisterModalOpen, () => setIsRegisterModalOpen(false));
  useDialogFocus(isRegisterModalOpen, dialogRef);

  if (!isRegisterModalOpen) return null;

  // Validate Step 1
  const validateStep1 = () => {
    const errs: { [key: string]: string } = {};
    if (!ownerName.trim()) errs.ownerName = 'Full name is required';
    if (!ownerPhone.trim()) errs.ownerPhone = 'Phone number is required';
    if (!ownerEmail.trim()) {
      errs.ownerEmail = 'Email address is required';
    } else if (!ownerEmail.includes('@')) {
      errs.ownerEmail = 'Enter a valid email address';
    }
    if (!ownerPassword || ownerPassword.length < 6) {
      errs.ownerPassword = 'Password must be at least 6 characters';
    }
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  // Validate Step 2
  const validateStep2 = () => {
    const errs: { [key: string]: string } = {};
    if (!businessName.trim()) errs.businessName = 'Business name is required';
    if (!businessPhone.trim()) errs.businessPhone = 'Business phone number is required';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleNextFromStep1 = (e: React.FormEvent) => {
    e.preventDefault();
    if (validateStep1()) {
      // Pre-fill business phone if empty
      if (!businessPhone) setBusinessPhone(ownerPhone);
      setCurrentStep(2);
    }
  };

  const handleNextFromStep2 = (e: React.FormEvent) => {
    e.preventDefault();
    if (validateStep2()) {
      setCurrentStep(3);
    }
  };

  const handleSkipOptionalStep2 = () => {
    if (!businessName.trim()) {
      setErrors({ businessName: 'Please at least enter a Business Name to proceed' });
      return;
    }
    if (!businessPhone.trim()) {
      setBusinessPhone(ownerPhone);
    }
    setCurrentStep(3);
  };

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          setBusinessLogoUrl(event.target.result as string);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleFinalSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const teamEmails = [
      ...(managerInvite.enabled ? [managerInvite.email.trim().toLowerCase()] : []),
      ...(employeeInvite.enabled ? [employeeInvite.email.trim().toLowerCase()] : [])
    ];
    if (teamEmails.includes(ownerEmail.trim().toLowerCase()) || new Set(teamEmails).size !== teamEmails.length) {
      setFormError('Owner, Manager, and Employee must each use a different email address.');
      return;
    }

    const currencyConfig = CURRENCY_OPTIONS.find(c => c.code === selectedCurrency) || CURRENCY_OPTIONS[0];
    const categoryMetadata = BUSINESS_CATEGORIES.find(c => c.id === selectedCategory);

    setIsRegistering(true);
    setFormError('');

    try {
      await registerUserAndBusiness(
        {
          fullName: ownerName,
          phone: ownerPhone,
          email: ownerEmail,
          password: ownerPassword
        },
        {
          name: businessName,
          tagline: selectedCategory === 'Other' && customCategoryText ? customCategoryText : selectedCategory,
          category: selectedCategory,
          customCategory: selectedCategory === 'Other' ? customCategoryText : undefined,
          phone: businessPhone,
          email: businessEmail || undefined,
          address: businessAddress || undefined,
          logoUrl: businessLogoUrl,
          currency: currencyConfig.code,
          currencySymbol: currencyConfig.symbol,
          defaultTaxRate: categoryMetadata?.suggestedTax || 0,
          owner: {
            fullName: ownerName,
            phone: ownerPhone,
            email: ownerEmail,
            role: 'Business Owner'
          },
          brandingSettings: {
            ...DEFAULT_BRANDING_SETTINGS,
            receiptPrefix: businessName.substring(0, 3).toUpperCase() + '-',
            defaultFooterNote: `Thank you for choosing ${businessName}! We appreciate your trust.`,
          }
        },
        [
          ...(managerInvite.enabled ? [{ fullName: managerInvite.fullName, email: managerInvite.email, role: 'manager' as TeamRole }] : []),
          ...(employeeInvite.enabled ? [{ fullName: employeeInvite.fullName, email: employeeInvite.email, role: 'employee' as TeamRole }] : [])
        ]
      );

      // Fire confetti celebration!
      try {
        confetti({
          particleCount: 100,
          spread: 70,
          origin: { y: 0.6 }
        });
      } catch (e) {
        // safe fallback
      }

      setIsRegisterModalOpen(false);
      navigate('/app');
    } catch (err: any) {
      console.error('Registration submit error:', err);
      const message = err?.message || 'Registration failed. Please try again.';
      setFormError(message);
      addToast({ type: 'error', title: 'Registration failed', message });
    } finally {
      setIsRegistering(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div ref={dialogRef} role="dialog" aria-modal="true" aria-labelledby="business-registration-title" tabIndex={-1} className="bg-white rounded-3xl max-w-2xl w-full max-h-[92vh] shadow-2xl shadow-slate-950/20 border border-white/60 overflow-hidden text-left animate-in fade-in zoom-in-95 duration-200">
        
        {/* Modal Top Header with Brand */}
        <div className="bg-gradient-to-br from-brand-900 via-brand-900 to-brand-700 text-white p-6 md:p-7 relative overflow-hidden">
          <div className="absolute -right-10 -top-16 h-48 w-48 rounded-full bg-white/5 blur-2xl pointer-events-none" />
          <button
            onClick={() => setIsRegisterModalOpen(false)}
            className="absolute top-5 right-5 text-white/70 hover:text-white p-1 rounded-lg hover:bg-white/10 transition-colors"
            aria-label="Close business registration dialog"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="flex items-center gap-3 mb-5 relative">
            <img 
              src="/brand-logo.jpg" 
              alt="Brand Logo" 
              className="w-10 h-10 rounded-xl object-contain bg-white/10 p-0.5 border border-white/20"
            />
            <div>
              <h2 id="business-registration-title" className="text-xl font-extrabold tracking-tight">Business Registration</h2>
              <p className="text-xs text-brand-200 mt-0.5">Create your independent digital management workspace</p>
            </div>
          </div>

          {/* Stepper Progress Bar */}
          <div className="grid grid-cols-3 gap-2 pt-2 relative">
            <div className={`h-1.5 rounded-full transition-all duration-500 ${currentStep >= 1 ? 'bg-white' : 'bg-white/20'}`} />
            <div className={`h-1.5 rounded-full transition-all duration-500 ${currentStep >= 2 ? 'bg-white' : 'bg-white/20'}`} />
            <div className={`h-1.5 rounded-full transition-all duration-500 ${currentStep >= 3 ? 'bg-white' : 'bg-white/20'}`} />
          </div>

          <div className="flex justify-between text-[10px] sm:text-[11px] font-semibold text-brand-200 pt-2 relative">
            <span className={currentStep === 1 ? 'text-white' : ''}>01 <span className="hidden sm:inline">·</span> Owner Details</span>
            <span className={currentStep === 2 ? 'text-white' : ''}>02 <span className="hidden sm:inline">·</span> Business Profile</span>
            <span className={currentStep === 3 ? 'text-white' : ''}>03 <span className="hidden sm:inline">·</span> Category</span>
          </div>
        </div>

        {/* Modal Body */}
        <div className="p-5 md:p-8 max-h-[calc(92vh-150px)] overflow-y-auto bg-gradient-to-b from-white to-slate-50/70">
          {formError && <div role="alert" className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700 shadow-sm">{formError}</div>}
          {/* STEP 1: OWNER INFORMATION */}
          {currentStep === 1 && (
            <form onSubmit={handleNextFromStep1} className="space-y-5">
              <div className="border-b border-slate-200/80 pb-4 mb-5">
                <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                  <User className="w-4 h-4 text-brand-500" />
                  <span>Owner Account Information</span>
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Your administrator credentials to manage your business.
                </p>
              </div>

              {/* Full Name */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Full Name <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <input
                    type="text"
                    required
                    value={ownerName}
                    onChange={(e) => setOwnerName(e.target.value)}
                    placeholder="e.g. Dr. Ahmed Khan / Ayesha Malik"
                    className="w-full pl-9 pr-3 py-2.5 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-brand-500/30 focus:border-brand-500 transition-all"
                  />
                  <User className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                </div>
                {errors.ownerName && <p className="text-[11px] text-rose-500 mt-1">{errors.ownerName}</p>}
              </div>

              {/* Phone & Email */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Phone Number <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <input
                      type="tel"
                      required
                      value={ownerPhone}
                      onChange={(e) => setOwnerPhone(e.target.value)}
                      placeholder="+92 300 1234567"
                      className="w-full pl-9 pr-3 py-2.5 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-brand-500/30 focus:border-brand-500 transition-all"
                    />
                    <Phone className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                  </div>
                  {errors.ownerPhone && <p className="text-[11px] text-rose-500 mt-1">{errors.ownerPhone}</p>}
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Email Address <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <input
                      type="email"
                      required
                      value={ownerEmail}
                      onChange={(e) => setOwnerEmail(e.target.value)}
                      placeholder="owner@mybusiness.com"
                      className="w-full pl-9 pr-3 py-2.5 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-brand-500/30 focus:border-brand-500 transition-all"
                    />
                    <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                  </div>
                  {errors.ownerEmail && <p className="text-[11px] text-rose-500 mt-1">{errors.ownerEmail}</p>}
                </div>
              </div>

              {/* Password */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Master Password <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <input
                    type="password"
                    required
                    value={ownerPassword}
                    onChange={(e) => setOwnerPassword(e.target.value)}
                    placeholder="••••••••••••"
                    className="w-full pl-9 pr-3 py-2.5 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-brand-500/30 focus:border-brand-500 transition-all"
                  />
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                </div>
                {errors.ownerPassword && <p className="text-[11px] text-rose-500 mt-1">{errors.ownerPassword}</p>}
                <p className="text-[10px] text-slate-400 mt-1">Minimum 6 characters to secure your workspace.</p>
              </div>

              <div className="pt-4 flex justify-end">
                <button
                  type="submit"
                  className="px-6 py-2.5 bg-brand-900 hover:bg-brand-800 text-white font-bold text-xs rounded-xl shadow-soft flex items-center gap-2 transition-all"
                >
                  <span>Continue to Business Profile</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </form>
          )}

          {/* STEP 2: BUSINESS INFORMATION */}
          {currentStep === 2 && (
            <form onSubmit={handleNextFromStep2} className="space-y-5">
              <div className="border-b border-slate-200/80 pb-4 mb-5 flex items-center justify-between gap-3">
                <div>
                  <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                    <Building2 className="w-4 h-4 text-brand-500" />
                    <span>Business Information</span>
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    This will appear on your official receipts and customer communications.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleSkipOptionalStep2}
                  className="shrink-0 rounded-lg px-3 py-2 text-xs font-semibold text-brand-700 hover:text-brand-900 hover:bg-brand-50 transition-colors"
                >
                  Skip optional info
                </button>
              </div>

              {/* Business Name */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Business Name <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <input
                    type="text"
                    required
                    value={businessName}
                    onChange={(e) => setBusinessName(e.target.value)}
                    placeholder="e.g. Al-Shifa Medical Store / Lahore Garments"
                    className="w-full pl-9 pr-3 py-2.5 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-brand-500/30 focus:border-brand-500 transition-all font-semibold"
                  />
                  <Building2 className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                </div>
                {errors.businessName && <p className="text-[11px] text-rose-500 mt-1">{errors.businessName}</p>}
              </div>

              {/* Business Phone & Business Email */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Business Phone <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <input
                      type="tel"
                      required
                      value={businessPhone}
                      onChange={(e) => setBusinessPhone(e.target.value)}
                      placeholder="+92 300 7654321"
                      className="w-full pl-9 pr-3 py-2.5 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-brand-500/30 focus:border-brand-500 transition-all"
                    />
                    <Phone className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                  </div>
                  {errors.businessPhone && <p className="text-[11px] text-rose-500 mt-1">{errors.businessPhone}</p>}
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Business Email <span className="text-slate-400 font-normal">(optional)</span>
                  </label>
                  <div className="relative">
                    <input
                      type="email"
                      value={businessEmail}
                      onChange={(e) => setBusinessEmail(e.target.value)}
                      placeholder="info@mybusiness.com"
                      className="w-full pl-9 pr-3 py-2.5 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-brand-500/30 focus:border-brand-500 transition-all"
                    />
                    <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                  </div>
                </div>
              </div>

              {/* Business Address */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Business Address <span className="text-slate-400 font-normal">(optional)</span>
                </label>
                <div className="relative">
                  <input
                    type="text"
                    value={businessAddress}
                    onChange={(e) => setBusinessAddress(e.target.value)}
                    placeholder="Shop 12, Main Market, Gulberg, Lahore, Pakistan"
                    className="w-full pl-9 pr-3 py-2.5 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-brand-500/30 focus:border-brand-500 transition-all"
                  />
                  <MapPin className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                </div>
              </div>

              {/* Logo Upload & Currency */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center pt-1">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Business Logo <span className="text-slate-400 font-normal">(optional)</span>
                  </label>
                  <div className="flex items-center gap-3">
                    <img 
                      src={businessLogoUrl} 
                      alt="Logo preview" 
                      className="w-14 h-14 rounded-2xl object-contain border border-slate-200 bg-white p-1.5 shadow-sm"
                    />
                    <label className="cursor-pointer px-3 py-2 bg-white hover:bg-brand-50 text-slate-700 hover:text-brand-800 rounded-xl text-xs font-semibold flex items-center gap-1.5 border border-slate-200 hover:border-brand-300 shadow-sm transition-colors">
                      <Upload className="w-3.5 h-3.5" />
                      <span>Upload Logo</span>
                      <input 
                        type="file" 
                        accept="image/*" 
                        onChange={handleLogoUpload} 
                        className="hidden" 
                      />
                    </label>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Default Currency
                  </label>
                  <select
                    value={selectedCurrency}
                    onChange={(e) => setSelectedCurrency(e.target.value)}
                    className="w-full px-3 py-2.5 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-brand-500/30 focus:border-brand-500 font-medium"
                  >
                    {CURRENCY_OPTIONS.map((c) => (
                      <option key={c.code} value={c.code}>
                        {c.code} — {c.name} ({c.symbol.trim()})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Navigation buttons */}
              <div className="pt-4 flex justify-between items-center">
                <button
                  type="button"
                  onClick={() => setCurrentStep(1)}
                  className="px-4 py-2 text-slate-600 hover:text-slate-900 text-xs font-semibold flex items-center gap-1.5"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>Back</span>
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 bg-brand-900 hover:bg-brand-800 text-white font-bold text-xs rounded-xl shadow-soft flex items-center gap-2 transition-all"
                >
                  <span>Continue to Category</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </form>
          )}

          {/* STEP 3: BUSINESS CATEGORY SELECTION */}
          {currentStep === 3 && (
            <form onSubmit={handleFinalSubmit} className="space-y-5">
              <div className="border-b border-slate-200/80 pb-4 mb-4">
                <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                  <Layers className="w-4 h-4 text-brand-500" />
                  <span>Select Business Category</span>
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Choose from 15+ specialized business models or enter a custom category.
                </p>
              </div>

              {/* Categories Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 max-h-64 overflow-y-auto p-2 border border-slate-200 rounded-2xl bg-slate-100/70 shadow-inner">
                {BUSINESS_CATEGORIES.map((cat) => {
                  const isSelected = selectedCategory === cat.id;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => setSelectedCategory(cat.id)}
                      className={`min-h-[76px] p-3.5 rounded-xl border text-left transition-all duration-200 relative flex flex-col justify-between hover:-translate-y-0.5 ${
                        isSelected 
                          ? 'bg-gradient-to-br from-brand-900 to-brand-700 text-white border-brand-800 shadow-lg shadow-brand-900/15 ring-2 ring-brand-200' 
                          : 'bg-white text-slate-800 border-slate-200 hover:border-brand-300 hover:shadow-md'
                      }`}
                    >
                      <div className="flex items-start justify-between">
                        <span className="text-xs font-bold leading-snug">{cat.name}</span>
                        {isSelected && <Check className="w-4 h-4 text-brand-200 shrink-0 ml-1" />}
                      </div>
                      <span className={`text-[10px] mt-1 line-clamp-1 ${isSelected ? 'text-brand-200' : 'text-slate-400'}`}>
                        {cat.suggestedTax}% suggested tax
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* If "Other" category is chosen, allow custom category text input */}
              {selectedCategory === 'Other' && (
                <div className="p-3.5 bg-brand-50 border border-brand-200 rounded-xl space-y-1 animate-in fade-in">
                  <label className="block text-xs font-bold text-brand-900">
                    Specify Your Custom Category
                  </label>
                  <input
                    type="text"
                    required
                    value={customCategoryText}
                    onChange={(e) => setCustomCategoryText(e.target.value)}
                    placeholder="e.g. Handmade Khussa Workshop / Wedding Photography"
                    className="w-full px-3 py-2 text-xs rounded-lg border border-brand-300 focus:outline-none focus:ring-2 focus:ring-brand-500 bg-white"
                  />
                </div>
              )}

              <section className="rounded-2xl border border-slate-200 bg-white p-4 space-y-3 shadow-sm">
                <div>
                  <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2"><User className="h-4 w-4 text-brand-600" /> Invite Your Team <span className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">Optional</span></h3>
                  <p className="text-[11px] text-slate-500 mt-1">Add a Manager and/or Employee now. Each person receives a separate link and sets their own password.</p>
                </div>
                {([
                  { role: 'manager' as const, title: 'Manager', state: managerInvite, setState: setManagerInvite },
                  { role: 'employee' as const, title: 'Employee', state: employeeInvite, setState: setEmployeeInvite }
                ]).map(({ role, title, state, setState }) => (
                  <div key={role} className={`rounded-xl border p-3 space-y-2 transition-colors ${state.enabled ? 'border-brand-300 bg-brand-50/50' : 'border-slate-200 bg-slate-50/70'}`}>
                    <label className="flex items-center gap-2 text-xs font-bold text-slate-800">
                      <input type="checkbox" checked={state.enabled} onChange={e => setState({ ...state, enabled: e.target.checked })} className="h-4 w-4 rounded border-slate-300 accent-brand-700 focus:ring-brand-500" />
                      <span className="flex-1">Add a {title}</span>
                      <span className="text-[10px] font-medium text-slate-400">{state.enabled ? 'Details required' : 'Invite later'}</span>
                    </label>
                    {state.enabled && <div className="grid sm:grid-cols-2 gap-2 pt-1">
                      <input required aria-label={`${title} full name`} value={state.fullName} onChange={e => setState({ ...state, fullName: e.target.value })} placeholder={`${title} full name`} className="w-full px-3 py-2.5 text-xs rounded-lg border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/25 focus:border-brand-500" />
                      <input required type="email" aria-label={`${title} email`} value={state.email} onChange={e => setState({ ...state, email: e.target.value })} placeholder={`${title} email address`} className="w-full px-3 py-2.5 text-xs rounded-lg border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/25 focus:border-brand-500" />
                    </div>}
                  </div>
                ))}
                <p className="text-[10px] text-slate-500">Owner has full access. Managers can manage day-to-day records. Employees can update stock and create receipts, but cannot delete records or change business settings.</p>
              </section>

              {/* Final Complete Action */}
              <div className="pt-4 flex justify-between items-center gap-3 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setCurrentStep(2)}
                  className="px-4 py-2 text-slate-600 hover:text-slate-900 text-xs font-semibold flex items-center gap-1.5"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>Back</span>
                </button>
                <button
                  type="submit"
                  disabled={isRegistering}
                  className="px-5 sm:px-7 py-3 bg-gradient-to-r from-brand-700 to-brand-500 hover:from-brand-800 hover:to-brand-600 disabled:from-slate-300 disabled:to-slate-300 text-white font-extrabold text-xs sm:text-sm rounded-xl shadow-lg shadow-brand-700/20 flex items-center gap-2 transition-all hover:-translate-y-0.5 hover:shadow-xl cursor-pointer"
                >
                  {isRegistering ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
                  <span>{isRegistering ? 'Creating account and saving workspace…' : 'Launch My Business Workspace'}</span>
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
