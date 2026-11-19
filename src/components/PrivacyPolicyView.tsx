import React from 'react';
import { PublicNavbar } from './PublicNavbar';
import { PublicFooter } from './PublicFooter';
import { ShieldCheck, Lock, Database, Eye, UserCheck, Server, FileText } from 'lucide-react';

export const PrivacyPolicyView: React.FC = () => {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 flex flex-col font-sans">
      <PublicNavbar />

      {/* Hero Header */}
      <section className="bg-gradient-to-b from-white via-slate-50 to-brand-50/30 py-14 border-b border-slate-200">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-100 text-brand-900 text-xs font-bold">
            <ShieldCheck className="w-4 h-4 text-brand-500" />
            <span>Security & Data Protection</span>
          </div>
          <h1 className="text-3xl sm:text-5xl font-extrabold text-slate-900 tracking-tight">
            Privacy Policy
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 max-w-xl mx-auto">
            Last Updated: November 2026 &bull; Clear information about cloud sync and browser storage.
          </p>
        </div>
      </section>

      {/* Main Content */}
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 flex-1 w-full space-y-10 text-sm leading-relaxed text-slate-700">

        {/* Key Highlight Banner */}
        <div className="p-6 bg-brand-50/70 border border-brand-200 rounded-3xl space-y-2">
          <div className="flex items-center gap-2 text-brand-900 font-bold text-base">
            <Lock className="w-5 h-5 text-brand-600" />
            <h3>Our Core Privacy Promise</h3>
          </div>
          <p className="text-xs text-brand-800 leading-relaxed">
            SmartBiz OS uses cloud workspaces. Your records are associated with an account and business. Access to cloud records is controlled by the Google Security Rules deployed in the Google project, so those rules must be configured correctly for your deployment.
          </p>
        </div>

        {/* Section 1 */}
        <section className="space-y-3">
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <UserCheck className="w-5 h-5 text-brand-600" />
            <span>1. Information We Collect</span>
          </h2>
          <p>
            When you register an account and manage your business on SmartBiz OS, we collect the necessary information to provision your private workspace:
          </p>
          <ul className="list-disc pl-5 space-y-1.5 text-xs sm:text-sm">
            <li><strong>Account Details:</strong> Name, email address, and phone number. Password sign-in is handled by Firebase Authentication; the app does not put raw passwords in business records.</li>
            <li><strong>Business Identity:</strong> Business name, industry category, store address, official contact number, tax/VAT registration number, and optional uploaded business logo.</li>
            <li><strong>Operational Data:</strong> Product catalog (SKU, title, unit price, stock counts), customer contact records (name, phone, address, credit/balance due), and itemized smart receipts created by you.</li>
          </ul>
        </section>

        {/* Section 3 */}
        <section className="space-y-3">
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <Eye className="w-5 h-5 text-brand-600" />
            <span>3. How We Use Your Information</span>
          </h2>
          <p>
            Your information is used strictly to provide and improve the SmartBiz OS platform:
          </p>
          <ul className="list-disc pl-5 space-y-1.5 text-xs sm:text-sm">
            <li>To render personalized PDF and 80mm thermal receipts branded with your business logo and details.</li>
            <li>To track real-time stock levels and trigger automated low-stock warnings.</li>
            <li>To calculate gross sales, net collections, and customer balance due summaries.</li>
            <li>We do <strong>not</strong> sell, rent, monetize, or disclose your client histories or inventory catalogs to third-party advertisers.</li>
          </ul>
        </section>

        {/* Section 4 */}
        <section className="space-y-3">
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <Server className="w-5 h-5 text-brand-600" />
            <span>4. Third-Party Infrastructure Services</span>
          </h2>
          <p>
            To provide enterprise reliability, SmartBiz OS integrates standard developer platforms:
          </p>
          <ul className="list-disc pl-5 space-y-1.5 text-xs sm:text-sm">
            <li>For account authentication, cloud database storage, and synchronization.</li>
            <li><strong>Local PDF Engines (jsPDF & html2canvas):</strong> Receipts are rendered client-side on your device for maximum speed and privacy without sending raw invoice prints to external servers.</li>
          </ul>
        </section>

        {/* Section 5 */}
        <section className="space-y-3">
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <FileText className="w-5 h-5 text-brand-600" />
            <span>5. User Rights & Data Deletion</span>
          </h2>
          <p>
            You can edit business details and manage or remove individual products, customers, and receipts from the workspace. To request account-level deletion or help with data, contact support. Keep your own exports for records you need to retain.
          </p>
          <p className="text-xs text-slate-500 pt-2">
            For privacy inquiries or technical data assistance, contact lead developer Tanveer at <a href="mailto:mtanveerdev.33@gmail.com" className="text-brand-700 font-bold underline">mtanveerdev.33@gmail.com</a>.
          </p>
        </section>

      </main>

      <PublicFooter />
    </div>
  );
};
