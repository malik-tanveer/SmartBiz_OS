import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useBusiness } from '../context/BusinessContext';
import { PublicNavbar } from './PublicNavbar';
import { PublicFooter } from './PublicFooter';
import { 
  HelpCircle, 
  Search, 
  BookOpen, 
  Printer, 
  CloudCheck, 
  Package, 
  Receipt as ReceiptIcon, 
  Users, 
  ShieldCheck, 
  ChevronDown, 
  ChevronUp, 
  ArrowRight, 
  Sparkles,
  PhoneCall,
  Mail,
  ExternalLink,
  MessageCircle,
  FileQuestion,
  Lightbulb
} from 'lucide-react';

export const HelpCenterView: React.FC = () => {
  const { setIsRegisterModalOpen } = useBusiness();
  const navigate = useNavigate();

  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<'all' | 'receipts' | 'inventory' | 'cloud' | 'customers'>('all');
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

  const categories = [
    { id: 'all', label: 'All Topics', icon: <BookOpen className="w-4 h-4" /> },
    { id: 'receipts', label: 'Smart Receipts & Printing', icon: <ReceiptIcon className="w-4 h-4" /> },
    { id: 'cloud', label: 'Firebase & Cloud Sync', icon: <CloudCheck className="w-4 h-4" /> },
    { id: 'inventory', label: 'Catalog & Stock Alerts', icon: <Package className="w-4 h-4" /> },
    { id: 'customers', label: 'Customer Directory & CRM', icon: <Users className="w-4 h-4" /> }
  ];

  const faqs = [
    {
      category: 'receipts',
      q: 'How do I print 80mm thermal receipts for retail POS printers?',
      a: 'Go to Receipt Designer (/app/customizer) and select the "POS Thermal 80mm" template. When generating or viewing a receipt, click "Print Receipt" (or Ctrl+P). Set printer margins to "None" or "Default", and SmartBiz OS will format high-density barcode, items, and company branding seamlessly.'
    },
    {
      category: 'receipts',
      q: 'Can I download PDF receipts or share them via WhatsApp?',
      a: 'Yes! Every receipt can be exported to crisp vector PDF using the "Download PDF" button, or shared directly to customer WhatsApp with a pre-filled invoice message and itemized breakdown using the "Share" button.'
    },
    {
      category: 'cloud',
      q: 'How does Firebase Cloud Firestore sync my business data?',
      a: 'SmartBiz OS connects directly to Google Cloud Firestore (project: smartbiz-os-92c8b). Your business profile, products, customers, and receipts are saved under your unique user UID. When you log in on another device or phone, your entire dashboard loads automatically.'
    },
    {
      category: 'cloud',
      q: 'Can I log in using Google or Phone Number SMS OTP?',
      a: 'Yes! On the Sign In page, you can choose "Continue with Google" for instant one-click login, or "Phone Number" to receive a 6-digit SMS verification code on your mobile.'
    },
    {
      category: 'inventory',
      q: 'Does creating a receipt automatically deduct product stock?',
      a: 'Yes. When you choose an item from your catalog while building a receipt, SmartBiz OS automatically deducts the quantity from that product\'s stock. When stock dips below your low-stock threshold, you receive a dashboard alert.'
    },
    {
      category: 'customers',
      q: 'How do I track pending or credit (Udhaar) balances for customers?',
      a: 'When creating a receipt, set the Payment Status to "Pending" or "Partially Paid" and enter the amount paid. SmartBiz OS will track the remaining balance due under that customer\'s profile in your Customer Directory.'
    },
    {
      category: 'cloud',
      q: 'Where do I change my Firebase configuration in the future?',
      a: 'You can update your credentials in src/firebase.js directly or via the Cloud Sync modal inside the dashboard. All keys and project settings can be changed at any time.'
    }
  ];

  const filteredFaqs = faqs.filter(faq => {
    const matchesCategory = activeCategory === 'all' || faq.category === activeCategory;
    const matchesSearch = faq.q.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          faq.a.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 flex flex-col font-sans">
      {/* Unified Public Navbar */}
      <PublicNavbar />

      {/* Hero Search Section */}
      <section className="relative overflow-hidden pt-12 pb-16 bg-gradient-to-b from-white via-slate-50 to-brand-50/40 text-center">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-brand-100 border border-brand-200 text-brand-900 text-xs font-bold">
            <HelpCircle className="w-4 h-4 text-brand-500" />
            <span>Support & Documentation Center</span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-extrabold text-slate-900 tracking-tight">
            How can we help your business today?
          </h1>

          <p className="text-slate-600 text-sm sm:text-base max-w-2xl mx-auto">
            Search our knowledge base for answers on smart receipts, thermal POS printers, customer balances, and Firebase Firestore cloud sync.
          </p>

          {/* Search Box */}
          <div className="pt-4 max-w-2xl mx-auto relative">
            <Search className="w-5 h-5 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2 mt-2" />
            <input 
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search guides (e.g. thermal print, google login, low stock, udhaar)..."
              className="w-full mt-4 pl-12 pr-4 py-3.5 bg-white border border-slate-300 focus:border-brand-500 focus:ring-2 focus:ring-brand-200 rounded-2xl text-sm font-medium shadow-soft outline-hidden"
            />
          </div>
        </div>
      </section>

      {/* Main Content Area */}
      <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 flex-1 w-full space-y-10">
        {/* Category Pills */}
        <div className="flex flex-wrap items-center justify-center gap-2">
          {categories.map(cat => (
            <button
              key={cat.id}
              onClick={() => setActiveCategory(cat.id as any)}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 shadow-xs ${
                activeCategory === cat.id 
                  ? 'bg-brand-900 text-white shadow-soft' 
                  : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-50'
              }`}
            >
              {cat.icon}
              <span>{cat.label}</span>
            </button>
          ))}
        </div>

        {/* Quick Help Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="p-6 bg-white rounded-2xl border border-slate-200 shadow-soft space-y-3">
            <div className="w-10 h-10 rounded-xl bg-brand-50 text-brand-900 flex items-center justify-center font-bold">
              <Printer className="w-5 h-5 text-brand-600" />
            </div>
            <h3 className="text-base font-bold text-slate-900">80mm Thermal POS Setup</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Learn how to connect USB or Bluetooth receipt printers and configure zero-margin printing for supermarkets and medical stores.
            </p>
          </div>

          <div className="p-6 bg-white rounded-2xl border border-slate-200 shadow-soft space-y-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-900 flex items-center justify-center font-bold">
              <CloudCheck className="w-5 h-5 text-emerald-600" />
            </div>
            <h3 className="text-base font-bold text-slate-900">Firebase Cloud Storage</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Learn how your business, products, customers, and invoices are synced automatically to Google Cloud Firestore with private isolation.
            </p>
          </div>

          <div className="p-6 bg-white rounded-2xl border border-slate-200 shadow-soft space-y-3">
            <div className="w-10 h-10 rounded-xl bg-teal-50 text-teal-900 flex items-center justify-center font-bold">
              <MessageCircle className="w-5 h-5 text-teal-600" />
            </div>
            <h3 className="text-base font-bold text-slate-900">WhatsApp Receipt Sharing</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Send PDF invoices or itemized billing messages directly to customer WhatsApp numbers without needing paper slips.
            </p>
          </div>
        </div>

        {/* FAQs Accordion */}
        <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-premium space-y-6">
          <div className="border-b border-slate-100 pb-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <FileQuestion className="w-5 h-5 text-brand-500" />
              <h2 className="text-xl font-extrabold text-slate-900">Frequently Asked Questions</h2>
            </div>
            <span className="text-xs text-slate-400 font-medium">
              Showing {filteredFaqs.length} guide{filteredFaqs.length !== 1 ? 's' : ''}
            </span>
          </div>

          <div className="space-y-3">
            {filteredFaqs.map((faq, idx) => {
              const isOpen = openFaqIndex === idx;
              return (
                <div 
                  key={idx}
                  className="rounded-2xl border border-slate-200 overflow-hidden transition-colors"
                >
                  <button
                    onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                    className="w-full p-4 text-left flex items-center justify-between gap-4 bg-slate-50/50 hover:bg-slate-50 transition-colors"
                  >
                    <span className="text-sm font-bold text-slate-900">{faq.q}</span>
                    {isOpen ? (
                      <ChevronUp className="w-4 h-4 text-slate-500 shrink-0" />
                    ) : (
                      <ChevronDown className="w-4 h-4 text-slate-400 shrink-0" />
                    )}
                  </button>
                  {isOpen && (
                    <div className="p-4 bg-white text-xs sm:text-sm text-slate-600 leading-relaxed border-t border-slate-100">
                      {faq.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Need Direct Help Banner */}
        <div className="p-8 bg-gradient-to-br from-brand-900 to-slate-900 text-white rounded-3xl flex flex-col sm:flex-row items-center justify-between gap-6 shadow-xl">
          <div className="space-y-1 text-center sm:text-left">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/10 text-brand-200 text-xs font-semibold mb-1">
              <Lightbulb className="w-3.5 h-3.5 text-brand-300" />
              <span>Still have questions?</span>
            </div>
            <h3 className="text-xl font-extrabold">Need 1-on-1 Business Support?</h3>
            <p className="text-xs text-brand-200">
              Our support team and lead developer Tanveer are here to assist you.
            </p>
          </div>

          <div className="flex gap-3">
            <Link
              to="/contact"
              className="px-6 py-2.5 bg-brand-500 hover:bg-brand-400 text-white rounded-xl text-xs font-bold shadow-soft transition-all"
            >
              Contact Support
            </Link>
          </div>
        </div>
      </main>

      {/* Unified Public Footer */}
      <PublicFooter />
    </div>
  );
};
