import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { PublicNavbar } from './PublicNavbar';
import { PublicFooter } from './PublicFooter';
import { 
  HelpCircle, 
  BookOpen, 
  Printer, 
  Package, 
  Receipt as ReceiptIcon, 
  Users, 
  ChevronDown, 
  ChevronUp, 
  MessageCircle,
  FileQuestion,
  Lightbulb
} from 'lucide-react';

export const HelpCenterView: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<'all' | 'receipts' | 'inventory' | 'customers'>('all');
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

  const categories = [
    { id: 'all', label: 'All Topics', icon: <BookOpen className="w-4 h-4" /> },
    { id: 'receipts', label: 'Smart Receipts & Printing', icon: <ReceiptIcon className="w-4 h-4" /> },
    { id: 'inventory', label: 'Catalog & Stock Alerts', icon: <Package className="w-4 h-4" /> },
    { id: 'customers', label: 'Customer Directory & CRM', icon: <Users className="w-4 h-4" /> }
  ];

  const faqs = [
    {
      category: 'receipts',
      q: 'How do I print 80mm thermal receipts for retail POS printers?',
      a: 'Open New Receipt (/app/receipts/new) and choose the "Thermal 80mm" template under "Select Receipt Template & Style". After saving or opening a receipt, choose Print Receipt (or press Ctrl+P). Set the printer paper width to 80mm and adjust the margins in your browser print dialog.'
    },
    {
      category: 'receipts',
      q: 'What should I check if a thermal receipt is cut off when printing?',
      a: 'Confirm that the selected receipt template matches your printer paper width, then check the print preview and printer settings. Setting the paper size and margins to match your 80mm roll can help prevent content from being cut off.'
    },
    {
      category: 'receipts',
      q: 'Can I download PDF receipts or share them via WhatsApp?',
      a: 'Yes! Every receipt can be exported to crisp vector PDF using the "Download PDF" button, or shared directly to customer WhatsApp with a pre-filled invoice message and itemized breakdown using the "Share" button.'
    },
    {
      category: 'inventory',
      q: 'Does creating a receipt automatically deduct product stock?',
      a: 'Yes. When you choose an item from your catalog while building a receipt, SmartBiz OS automatically deducts the quantity from that product\'s stock. When stock dips below your low-stock threshold, you receive a dashboard alert.'
    },
    {
      category: 'inventory',
      q: 'How do I know when a product is running low?',
      a: 'Set a low-stock threshold for products in your catalog. When the available quantity falls below that threshold, a low-stock alert appears on your dashboard.'
    },
    {
      category: 'customers',
      q: 'How do I track pending or credit (Udhaar) balances for customers?',
      a: 'When creating a receipt, set the Payment Status to "Pending" or "Partially Paid" and enter the amount paid. SmartBiz OS will track the remaining balance due under that customer\'s profile in your Customer Directory.'
    },
    {
      category: 'customers',
      q: 'Where can I find a customer\'s outstanding balance?',
      a: 'Open the Customer Directory and select the customer to review their profile and tracked outstanding balance.'
    },
  ];

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const filteredFaqs = faqs.filter((faq) => {
    const matchesCategory = activeCategory === 'all' || faq.category === activeCategory;
    const matchesSearch = normalizedQuery.length === 0
      || faq.q.toLowerCase().includes(normalizedQuery)
      || faq.a.toLowerCase().includes(normalizedQuery);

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
          <div className="relative max-w-2xl mx-auto pt-2">
            <input
              type="search"
              value={searchQuery}
              onChange={(event) => {
                setSearchQuery(event.target.value);
                setOpenFaqIndex(null);
              }}
              placeholder="Search by topic, such as receipts or stock..."
              aria-label="Search help articles"
              className="w-full rounded-2xl border border-slate-200 bg-white py-4 px-4 text-sm text-slate-900 shadow-soft outline-none transition focus:border-brand-500 focus:ring-2 focus:ring-brand-100"
            />
            <p className="mt-2 text-xs text-slate-500">
              Enter a keyword or question, or choose a topic below to narrow the articles.
            </p>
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
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="p-6 bg-white rounded-2xl border border-slate-200 shadow-soft space-y-3">
            <div className="w-10 h-10 rounded-xl bg-brand-50 text-brand-900 flex items-center justify-center font-bold">
              <Printer className="w-5 h-5 text-brand-600" />
            </div>
            <h3 className="text-base font-bold text-slate-900">80mm Thermal POS Setup</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Choose the 80mm receipt template, open the receipt, and select Print Receipt (or press Ctrl+P). In the print dialog, select your connected USB or Bluetooth printer and set the paper size to 80mm. Check the preview and adjust margins if content is cut off.
            </p>
          </div>

          <div className="p-6 bg-white rounded-2xl border border-slate-200 shadow-soft space-y-3">
            <div className="w-10 h-10 rounded-xl bg-teal-50 text-teal-900 flex items-center justify-center font-bold">
              <MessageCircle className="w-5 h-5 text-teal-600" />
            </div>
            <h3 className="text-base font-bold text-slate-900">WhatsApp Receipt Sharing</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Open a receipt and select Share to send its details to the customer through WhatsApp, or choose Download PDF to save a copy. Review the receipt and customer details before sharing; use the PDF option when you need a file to print or keep.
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
          </div>

          <div className="space-y-3">
            {filteredFaqs.length > 0 ? filteredFaqs.map((faq, idx) => {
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
            }) : (
              <p className="rounded-2xl bg-slate-50 p-6 text-center text-sm text-slate-600">
                No help articles match your search. Try another keyword or choose a different topic.
              </p>
            )}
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
              Our support team is here to help. If you need assistance with anything else, please contact us.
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

      <PublicFooter />
    </div>
  );
};
