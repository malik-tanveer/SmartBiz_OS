import React from 'react';
import { PublicNavbar } from './PublicNavbar';
import { PublicFooter } from './PublicFooter';
import { ShieldCheck, Lock, Database, Eye, UserCheck, Server, FileText } from 'lucide-react';

const policySections = [
  {
    number: '01',
    title: 'Information We Collect',
    icon: UserCheck,
    intro: 'When you register an account and manage your business on SmartBiz OS, we collect the information needed to provide your workspace:',
    items: [
      <><strong>Account details:</strong> Name, email address, and phone number. Password sign-in is handled by Firebase Authentication; raw passwords are not stored in business records.</>,
      <><strong>Business identity:</strong> Business name, industry category, store address, official contact number, tax/VAT registration number, and optional uploaded business logo.</>,
      <><strong>Operational data:</strong> Product catalog (SKU, title, unit price, stock counts), customer contact records (name, phone, address, credit/balance due), and itemized smart receipts you create.</>,
    ],
  },
  {
    number: '02',
    title: 'How We Use Your Information',
    icon: Eye,
    intro: 'Your information is used to provide and improve the SmartBiz OS platform:',
    items: [
      <>Render personalized PDF and 80mm thermal receipts with your business branding.</>,
      <>Track stock levels and trigger automated low-stock warnings.</>,
      <>Calculate gross sales, net collections, and customer balance due summaries.</>,
      <>We do <strong>not</strong> sell, rent, monetize, or disclose client histories or inventory catalogs to third-party advertisers.</>,
    ],
  },
  {
    number: '03',
    title: 'Third-Party Infrastructure',
    icon: Server,
    intro: 'SmartBiz OS integrates developer platforms to provide account and cloud services:',
    items: [
      <>Firebase services are used for account authentication, cloud database storage, and synchronization.</>,
      <><strong>Local PDF engines (jsPDF & html2canvas):</strong> Receipts are rendered on your device without sending raw invoice prints to external servers.</>,
    ],
  },
  {
    number: '04',
    title: 'Your Rights & Data Deletion',
    icon: FileText,
    intro: 'You can edit business details and manage or remove individual products, customers, and receipts from your workspace. Contact support to request account-level deletion or help with your data. Keep your own exports for records you need to retain.',
  },
];

export const PrivacyPolicyView: React.FC = () => {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 flex flex-col font-sans">
      <PublicNavbar />

      <section className="relative overflow-hidden border-b border-slate-200 bg-gradient-to-br from-white via-brand-50/50 to-sky-50 py-16 sm:py-20">
        <div aria-hidden="true" className="absolute -right-20 -top-24 h-72 w-72 rounded-full bg-brand-100/60 blur-3xl" />
        <div aria-hidden="true" className="absolute -bottom-36 -left-20 h-72 w-72 rounded-full bg-sky-100/70 blur-3xl" />
        <div className="relative mx-auto max-w-4xl px-4 text-center sm:px-6 lg:px-8">
          <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-white text-brand-600 shadow-lg shadow-brand-900/10 ring-1 ring-slate-200/80">
            <ShieldCheck className="h-8 w-8" />
          </div>
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-brand-200 bg-white/80 px-3 py-1.5 text-xs font-bold tracking-wide text-brand-800 shadow-sm">
            <span className="h-2 w-2 rounded-full bg-emerald-500" />
            SECURITY & DATA PROTECTION
          </div>
          <h1 className="text-4xl font-extrabold tracking-tight text-slate-950 sm:text-5xl">Privacy Policy</h1>
          <p className="mx-auto mt-4 max-w-2xl text-sm leading-6 text-slate-600 sm:text-base">
            Clear information about how SmartBiz OS handles your business data, cloud sync, and browser storage.
          </p>
          <p className="mt-5 text-xs font-medium text-slate-500">Last updated: November 2026</p>
        </div>
      </section>

      <main className="mx-auto w-full max-w-4xl flex-1 space-y-7 px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
        <div className="relative overflow-hidden rounded-2xl border border-brand-200 bg-white p-5 shadow-sm sm:p-7">
          <div className="absolute inset-y-0 left-0 w-1 bg-brand-500" />
          <div className="flex gap-4">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-700">
              <Lock className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-brand-700">Our commitment</p>
              <h2 className="mt-1 text-lg font-bold text-slate-900">Your workspace, your business data</h2>
              <p className="mt-2 text-sm leading-6 text-slate-600">
                SmartBiz OS uses cloud workspaces. Your records are associated with an account and business. Access to cloud records is controlled by the Google Security Rules deployed in the Google project, so those rules must be configured correctly for your deployment.
              </p>
            </div>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          {[
            { icon: Database, title: 'Cloud workspace', text: 'Business records sync to your account.' },
            { icon: Lock, title: 'Controlled access', text: 'Cloud access depends on deployment security rules.' },
            { icon: ShieldCheck, title: 'No ad sales', text: 'We do not sell your business records to advertisers.' },
          ].map(({ icon: Icon, title, text }) => (
            <div key={title} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-brand-700">
                <Icon className="h-5 w-5" />
              </div>
              <h3 className="text-sm font-bold text-slate-900">{title}</h3>
              <p className="mt-1 text-xs leading-5 text-slate-500">{text}</p>
            </div>
          ))}
        </div>

        <div className="space-y-4">
          {policySections.map(({ number, title, icon: Icon, intro, items }) => (
            <section key={number} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-shadow hover:shadow-md sm:p-7">
              <div className="mb-4 flex items-start gap-4">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-700">
                  <Icon className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-xs font-bold tracking-widest text-brand-600">{number}</p>
                  <h2 className="mt-0.5 text-lg font-bold text-slate-900">{title}</h2>
                </div>
              </div>
              <p className="text-sm leading-6 text-slate-600">{intro}</p>
              {items && (
                <ul className="mt-4 space-y-3">
                  {items.map((item, index) => (
                    <li key={index} className="flex gap-3 text-sm leading-6 text-slate-600">
                      <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-brand-500" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              )}
              {number === '04' && (
                <p className="mt-5 border-t border-slate-100 pt-4 text-sm text-slate-500">
                  Privacy inquiries or technical data assistance:{' '}
                  <a href="mailto:mtanveerdev.33@gmail.com" className="font-semibold text-brand-700 underline decoration-brand-300 underline-offset-4 hover:text-brand-900">
                    mtanveerdev.33@gmail.com
                  </a>
                </p>
              )}
            </section>
          ))}
        </div>
      </main>

      <PublicFooter />
    </div>
  );
};
