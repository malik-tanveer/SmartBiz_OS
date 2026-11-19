import React from 'react';
import { PublicNavbar } from './PublicNavbar';
import { PublicFooter } from './PublicFooter';
import { FileCheck, CheckCircle2, AlertCircle, Building2, Scale, HelpCircle } from 'lucide-react';
import { Link } from 'react-router-dom';

export const TermsView: React.FC = () => {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 flex flex-col font-sans">
      <PublicNavbar />

      {/* Hero Header */}
      <section className="bg-gradient-to-b from-white via-slate-50 to-brand-50/30 py-14 border-b border-slate-200">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-100 text-brand-900 text-xs font-bold">
            <Scale className="w-4 h-4 text-brand-500" />
            <span>Terms of Service & Usage Agreement</span>
          </div>
          <h1 className="text-3xl sm:text-5xl font-extrabold text-slate-900 tracking-tight">
            Terms & Conditions
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 max-w-xl mx-auto">
            Effective Date: November 2026 &bull; Clear and transparent operational guidelines for business owners.
          </p>
        </div>
      </section>

      {/* Main Content */}
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 flex-1 w-full space-y-10 text-sm leading-relaxed text-slate-700">

        {/* Overview */}
        <section className="space-y-3">
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <Building2 className="w-5 h-5 text-brand-600" />
            <span>1. Acceptance of Terms</span>
          </h2>
          <p>
            By accessing, registering an account on, or utilizing <strong>SmartBiz OS</strong>, you agree to be bound by these Terms and Conditions. SmartBiz OS is a digital business management, product inventory, and smart receipt creation software engineered by <strong>Tanveer</strong>. If you do not agree to these terms, please refrain from using the platform.
          </p>
        </section>

        {/* Account & Security */}
        <section className="space-y-3">
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <FileCheck className="w-5 h-5 text-brand-600" />
            <span>2. Business Accounts & Security</span>
          </h2>
          <p>
            Each registered business operates an independent workspace. When signing up:
          </p>
          <ul className="list-disc pl-5 space-y-1.5 text-xs sm:text-sm">
            <li>You agree to provide accurate owner information, phone number, and legitimate business details.</li>
            <li>You are responsible for safeguarding your login credentials (Email password, Google Account, or SMS OTP access).</li>
            <li>You must notify us immediately of any unauthorized access to your business account.</li>
          </ul>
        </section>

        {/* Commercial Use & Invoicing */}
        <section className="space-y-3">
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 text-brand-600" />
            <span>3. Commercial Use & Receipt Generation</span>
          </h2>
          <p>
            SmartBiz OS grants registered business owners a non-exclusive license to generate, download, print, and transmit invoices and receipts for lawful retail, commercial, or professional service transactions:
          </p>
          <ul className="list-disc pl-5 space-y-1.5 text-xs sm:text-sm">
            <li>You are solely responsible for ensuring tax rates, currency designations, customer charges, and terms printed on your receipts comply with local municipal and financial authorities.</li>
            <li>Receipts generated using SmartBiz OS templates (Modern Minimalist, Corporate Executive, POS Thermal 80mm, Boutique Elegance, Industrial Blueprint) carry your registered business branding.</li>
          </ul>
        </section>

        {/* Prohibited Conduct */}
        <section className="space-y-3">
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <AlertCircle className="w-5 h-5 text-rose-600" />
            <span>4. Prohibited Activities</span>
          </h2>
          <p>
            You agree not to use the platform to:
          </p>
          <ul className="list-disc pl-5 space-y-1.5 text-xs sm:text-sm">
            <li>Generate fraudulent, deceptive, or forged fiscal invoices or bills.</li>
            <li>Attempt to probe, scrape, intercept, or access another business's private Firestore documents.</li>
            <li>Upload malicious code, viruses, or unauthorized scripts through logo upload or custom input fields.</li>
          </ul>
        </section>

        {/* Service Availability & Firestore Sync */}
        <section className="space-y-3">
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <HelpCircle className="w-5 h-5 text-brand-600" />
            <span>5. Cloud Synchronization & Offline Operation</span>
          </h2>
          <p>
            The app keeps browser-local records and queues pending cloud writes. When Firebase is configured and the device reconnects, the app retries syncing those changes to Cloud Firestore. Until a change is confirmed as synced, it remains on the original browser and may not appear on another device. Cloud access depends on the Firestore Security Rules configured in the Firebase project. Keep independent exports of records you need for business continuity.
          </p>
          <p className="text-xs text-slate-500 pt-2">
            For support questions or clarification of these terms, please visit our <Link to="/help" className="text-brand-700 font-bold underline">Help Center</Link> or contact <Link to="/contact" className="text-brand-700 font-bold underline">Support</Link>.
          </p>
        </section>

      </main>

      <PublicFooter />
    </div>
  );
};
