import React, { useState } from 'react';
import { useBusiness } from '../context/BusinessContext';
import { useNavigate, Link } from 'react-router-dom';
import { PublicNavbar } from './PublicNavbar';
import { PublicFooter } from './PublicFooter';
import { BUSINESS_CATEGORIES } from '../data/categories';
import { 
  Building2, 
  Receipt as ReceiptIcon, 
  Package, 
  Users, 
  BarChart3, 
  Printer, 
  Download, 
  Share2, 
  Sparkles, 
  ArrowRight, 
  CheckCircle, 
  ChevronRight, 
  Clock,
  Play,
  ShieldCheck,
  UserPlus,
  Activity
} from 'lucide-react';

export const BrandLandingPage: React.FC = () => {
  const { setIsRegisterModalOpen } = useBusiness();
  const navigate = useNavigate();
  const [activeSectorIndex, setActiveSectorIndex] = useState(0);
  const [demoTemplate, setDemoTemplate] = useState<'modern' | 'thermal' | 'corporate'>('modern');

  const selectedSector = BUSINESS_CATEGORIES[activeSectorIndex];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 flex flex-col font-sans">
      {/* Unified Public Navigation */}
      <PublicNavbar />

      {/* Hero Section */}
      <section className="relative overflow-hidden pt-12 pb-20 lg:pt-20 lg:pb-28 bg-gradient-to-b from-white via-slate-50 to-brand-50/40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            {/* Left Content */}
            <div className="lg:col-span-7 space-y-6 text-left">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-brand-100 border border-brand-200 text-brand-900 text-xs font-semibold">
                <Sparkles className="w-4 h-4 text-brand-500" />
                <span>Next-Generation SaaS for Independent Businesses</span>
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-slate-900 tracking-tight leading-[1.15]">
                Your Complete <br />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-brand-900 via-brand-500 to-teal-600">
                  Business Operations & Smart Receipt
                </span> Platform.
              </h1>

              <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-2xl">
                Replace scattered notebooks, disjointed billing tools, and lost receipts. SmartBiz OS provides a unified, beautifully crafted system to manage your catalog, customers, inventory, custom-branded receipts, and live financial metrics.
              </p>

              {/* Action buttons */}
              <div className="pt-2 flex flex-col sm:flex-row items-stretch sm:items-center gap-4">
                <button
                  onClick={() => setIsRegisterModalOpen(true)}
                  className="px-7 py-3.5 bg-brand-900 hover:bg-brand-800 text-white font-bold rounded-xl shadow-premium hover:scale-[1.02] transition-all flex items-center justify-center gap-2 text-sm sm:text-base"
                >
                  <Building2 className="w-5 h-5 text-brand-200" />
                  <span>Register Your Business</span>
                  <ArrowRight className="w-4 h-4 ml-1" />
                </button>

                <button
                  onClick={() => navigate('/demo')}
                  className="px-6 py-3.5 bg-white hover:bg-slate-50 text-slate-800 font-bold rounded-xl border border-slate-300 shadow-soft transition-all flex items-center justify-center gap-2 text-sm sm:text-base"
                >
                  <Play className="w-4 h-4 text-brand-500" />
                  <span>Launch Live Demo Workspace</span>
                </button>
              </div>

              {/* Trust Badges */}
              <div className="pt-6 border-t border-slate-200 grid grid-cols-2 sm:grid-cols-4 gap-4 text-slate-600 text-xs">
                <div className="flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-brand-500 shrink-0" />
                  <span>15+ Business Sectors</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-brand-500 shrink-0" />
                  <span>Role-Based Team Access</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-brand-500 shrink-0" />
                  <span>No POS Hardware Required</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-brand-500 shrink-0" />
                  <span>Real-Time Firestore Sync</span>
                </div>
              </div>
            </div>

            {/* Right Interactive Mockup Showcase */}
            <div className="lg:col-span-5">
              <div className="bg-white rounded-2xl shadow-premium border border-slate-200 p-6 relative">
                {/* Visual Header */}
                <div className="flex items-center justify-between pb-4 border-b border-slate-100">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full bg-rose-400"></div>
                    <div className="w-3 h-3 rounded-full bg-amber-400"></div>
                    <div className="w-3 h-3 rounded-full bg-emerald-400"></div>
                  </div>
                  <div className="text-xs font-mono font-medium text-slate-400">
                    SmartBiz OS • Live Preview
                  </div>
                </div>

                {/* Mini Receipt Preview Demo */}
                <div className="pt-4 space-y-4">
                  <div className="flex justify-between items-start">
                    <div className="flex items-center gap-3">
                      <img src="/brand-logo.jpg" alt="Logo" className="w-10 h-10 rounded-lg object-contain" />
                      <div>
                        <h4 className="font-bold text-sm text-slate-900">Apex Health Pharmacy</h4>
                        <p className="text-[11px] text-slate-500">Receipt #APX-1048 • Feb 2026</p>
                      </div>
                    </div>
                    <span className="px-2.5 py-1 text-[10px] font-bold rounded-full bg-emerald-100 text-emerald-800">
                      PAID • $107.79
                    </span>
                  </div>

                  <div className="bg-slate-50 p-3 rounded-xl border border-slate-100 space-y-2 text-xs">
                    <div className="flex justify-between text-slate-600">
                      <span>Omron Blood Pressure Monitor</span>
                      <span className="font-mono font-semibold text-slate-800">$64.99</span>
                    </div>
                    <div className="flex justify-between text-slate-600">
                      <span>PureWay Vitamin C 1000mg (x2)</span>
                      <span className="font-mono font-semibold text-slate-800">$37.00</span>
                    </div>
                    <div className="flex justify-between text-slate-400 text-[11px]">
                      <span>Tax & Delivery</span>
                      <span className="font-mono">+$10.80</span>
                    </div>
                  </div>

                  <div className="flex gap-2 pt-2">
                    <div className="flex-1 bg-brand-50 p-2.5 rounded-lg border border-brand-100 text-center">
                      <span className="text-[10px] text-brand-600 uppercase font-bold block">1-Click PDF</span>
                      <span className="text-xs font-bold text-brand-900 flex items-center justify-center gap-1 mt-0.5">
                        <Download className="w-3 h-3" /> Download
                      </span>
                    </div>
                    <div className="flex-1 bg-slate-100 p-2.5 rounded-lg border border-slate-200 text-center">
                      <span className="text-[10px] text-slate-500 uppercase font-bold block">Print Ready</span>
                      <span className="text-xs font-bold text-slate-700 flex items-center justify-center gap-1 mt-0.5">
                        <Printer className="w-3 h-3" /> 80mm & A4
                      </span>
                    </div>
                    <div className="flex-1 bg-emerald-50 p-2.5 rounded-lg border border-emerald-100 text-center">
                      <span className="text-[10px] text-emerald-600 uppercase font-bold block">Share</span>
                      <span className="text-xs font-bold text-emerald-800 flex items-center justify-center gap-1 mt-0.5">
                        <Share2 className="w-3 h-3" /> WhatsApp
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Team Access, Role Permissions & Live Audit Log */}
      <section className="py-20 bg-white border-t border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-14 space-y-3">
            <h2 className="text-xs font-bold uppercase tracking-wider text-brand-500">Team Collaboration & Governance</h2>
            <h3 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
              Role-Based Team Access & Live Activity Tracking
            </h3>
            <p className="text-slate-600 text-sm sm:text-base">
              Invite Managers and Employees with separate email-verified accounts. Every team member sets their own password, works within clear role permissions, and stays synced in real time.
            </p>
          </div>

          {/* 3 Role Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10 text-left">
            <div className="p-6 rounded-2xl border border-brand-200 bg-brand-50/40 shadow-soft space-y-3">
              <div className="flex items-center justify-between">
                <span className="px-3 py-1 rounded-full bg-brand-900 text-white text-[11px] font-bold">Owner</span>
                <ShieldCheck className="w-5 h-5 text-brand-700" />
              </div>
              <h4 className="text-lg font-bold text-slate-900">Full Workspace Control</h4>
              <p className="text-xs text-slate-600 leading-relaxed">
                Manage business identity, receipt branding, and tax settings. Send or revoke team invite links anytime and monitor the live activity audit feed.
              </p>
              <ul className="text-xs text-slate-700 space-y-1.5 pt-1">
                <li className="flex items-center gap-1.5"><CheckCircle className="w-3.5 h-3.5 text-brand-600 shrink-0" /> Invite & revoke Manager / Employee links</li>
                <li className="flex items-center gap-1.5"><CheckCircle className="w-3.5 h-3.5 text-brand-600 shrink-0" /> Exclusive access to Settings & Activity Log</li>
              </ul>
            </div>

            <div className="p-6 rounded-2xl border border-slate-200 bg-slate-50 shadow-soft space-y-3">
              <div className="flex items-center justify-between">
                <span className="px-3 py-1 rounded-full bg-teal-700 text-white text-[11px] font-bold">Manager</span>
                <Users className="w-5 h-5 text-teal-700" />
              </div>
              <h4 className="text-lg font-bold text-slate-900">Operations & Catalog Control</h4>
              <p className="text-xs text-slate-600 leading-relaxed">
                Oversee daily store operations with full product catalog management, customer directory controls, and receipt payment status updates.
              </p>
              <ul className="text-xs text-slate-700 space-y-1.5 pt-1">
                <li className="flex items-center gap-1.5"><CheckCircle className="w-3.5 h-3.5 text-teal-600 shrink-0" /> Add, edit, import & manage products</li>
                <li className="flex items-center gap-1.5"><CheckCircle className="w-3.5 h-3.5 text-teal-600 shrink-0" /> Toggle Paid/Pending & manage receipts</li>
              </ul>
            </div>

            <div className="p-6 rounded-2xl border border-slate-200 bg-slate-50 shadow-soft space-y-3">
              <div className="flex items-center justify-between">
                <span className="px-3 py-1 rounded-full bg-slate-800 text-white text-[11px] font-bold">Employee</span>
                <ReceiptIcon className="w-5 h-5 text-slate-700" />
              </div>
              <h4 className="text-lg font-bold text-slate-900">Fast Billing & Stock Updates</h4>
              <p className="text-xs text-slate-600 leading-relaxed">
                Built for counter staff: create smart receipts, register customers, and update stock quantities without risking accidental deletions or price edits.
              </p>
              <ul className="text-xs text-slate-700 space-y-1.5 pt-1">
                <li className="flex items-center gap-1.5"><CheckCircle className="w-3.5 h-3.5 text-slate-600 shrink-0" /> Create receipts & update product stock</li>
                <li className="flex items-center gap-1.5"><CheckCircle className="w-3.5 h-3.5 text-slate-600 shrink-0" /> Protected against record deletions & settings</li>
              </ul>
            </div>
          </div>

          {/* 3 Collaboration & Sync Highlights */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-left">
            <div className="p-5 rounded-2xl border border-slate-200 bg-white flex items-start gap-3.5 shadow-xs">
              <div className="w-10 h-10 rounded-xl bg-brand-100 text-brand-900 flex items-center justify-center shrink-0">
                <UserPlus className="w-5 h-5" />
              </div>
              <div>
                <h5 className="font-bold text-sm text-slate-900">Email-Verified Invite Links</h5>
                <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                  Add staff during registration or from Settings. Each invite generates a secure <code className="font-mono text-brand-800">/join</code> link with email verification.
                </p>
              </div>
            </div>

            <div className="p-5 rounded-2xl border border-slate-200 bg-white flex items-start gap-3.5 shadow-xs">
              <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-900 flex items-center justify-center shrink-0">
                <Activity className="w-5 h-5" />
              </div>
              <div>
                <h5 className="font-bold text-sm text-slate-900">Live Workspace Activity Log</h5>
                <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                  Owners see a real-time audit feed of receipts created, stock adjusted, customers updated, and team invites with timestamps.
                </p>
              </div>
            </div>

            <div className="p-5 rounded-2xl border border-slate-200 bg-white flex items-start gap-3.5 shadow-xs">
              <div className="w-10 h-10 rounded-xl bg-indigo-100 text-indigo-900 flex items-center justify-center shrink-0">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div>
                <h5 className="font-bold text-sm text-slate-900">Offline Queue & Cloud Rules</h5>
                <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                  Changes queue safely on-device if offline and auto-sync to Firestore, backed by strict role-enforced Firestore Security Rules.
                </p>
              </div>
            </div>
          </div>

          <div className="mt-10 text-center">
            <Link
              to="/about"
              className="inline-flex items-center gap-2 text-xs font-bold text-brand-800 hover:text-brand-900 underline"
            >
              <span>Learn more about our security architecture and team workflow</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </section>

      {/* Founder & Brand Story Section */}
      <section className="py-16 bg-white border-y border-slate-200">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-gradient-to-br from-brand-900 via-brand-950 to-slate-900 text-white rounded-3xl p-8 sm:p-12 shadow-premium relative overflow-hidden">
            <div className="relative z-10 grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
              <div className="md:col-span-4 text-center md:text-left space-y-4">
                <div className="inline-block p-2 bg-white/10 rounded-2xl border border-white/20 backdrop-blur-md">
                  <img 
                    src="/brand-logo.jpg" 
                    alt="Brand Identity" 
                    className="w-24 h-24 rounded-xl object-contain mx-auto"
                  />
                </div>
                <div>
                  <h3 className="text-xl font-bold">SmartBiz OS</h3>
                  <p className="text-xs text-brand-200">Architected for Independent Entrepreneurs</p>
                </div>
              </div>

              <div className="md:col-span-8 space-y-4 text-left">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-500/20 text-brand-200 text-xs font-semibold border border-brand-500/30">
                  <span>Founder's Mission & Product Identity</span>
                </div>
                <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight leading-snug">
                  "We built this because running a business shouldn't require five different tools and chaotic spreadsheets."
                </h2>
                <p className="text-sm text-slate-300 leading-relaxed">
                  As creators passionate about empowering retail stores, pharmacies, agencies, and service providers, we saw business owners struggling daily. High-cost enterprise POS systems require expensive proprietary hardware and weeks of training. On the other hand, simple receipt makers forget inventory, customer records, and financial analytics.
                </p>
                <p className="text-sm text-slate-300 leading-relaxed">
                  <strong className="text-white">SmartBiz OS was born to bridge that gap:</strong> an all-in-one, beautifully designed digital operating system that gives every business owner complete control over products, customer relationships, professional receipts, and real-time sales intelligence.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Team Access, Role Permissions & Live Audit Log */}
      <section className="py-20 bg-white border-t border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-14 space-y-3">
            <h2 className="text-xs font-bold uppercase tracking-wider text-brand-500">Team Collaboration & Governance</h2>
            <h3 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
              Role-Based Team Access & Live Activity Tracking
            </h3>
            <p className="text-slate-600 text-sm sm:text-base">
              Invite Managers and Employees with separate email-verified accounts. Every team member sets their own password, works within clear role permissions, and stays synced in real time.
            </p>
          </div>

          {/* 3 Role Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10 text-left">
            <div className="p-6 rounded-2xl border border-brand-200 bg-brand-50/40 shadow-soft space-y-3">
              <div className="flex items-center justify-between">
                <span className="px-3 py-1 rounded-full bg-brand-900 text-white text-[11px] font-bold">Owner</span>
                <ShieldCheck className="w-5 h-5 text-brand-700" />
              </div>
              <h4 className="text-lg font-bold text-slate-900">Full Workspace Control</h4>
              <p className="text-xs text-slate-600 leading-relaxed">
                Manage business identity, receipt branding, and tax settings. Send or revoke team invite links anytime and monitor the live activity audit feed.
              </p>
              <ul className="text-xs text-slate-700 space-y-1.5 pt-1">
                <li className="flex items-center gap-1.5"><CheckCircle className="w-3.5 h-3.5 text-brand-600 shrink-0" /> Invite & revoke Manager / Employee links</li>
                <li className="flex items-center gap-1.5"><CheckCircle className="w-3.5 h-3.5 text-brand-600 shrink-0" /> Exclusive access to Settings & Activity Log</li>
              </ul>
            </div>

            <div className="p-6 rounded-2xl border border-slate-200 bg-slate-50 shadow-soft space-y-3">
              <div className="flex items-center justify-between">
                <span className="px-3 py-1 rounded-full bg-teal-700 text-white text-[11px] font-bold">Manager</span>
                <Users className="w-5 h-5 text-teal-700" />
              </div>
              <h4 className="text-lg font-bold text-slate-900">Operations & Catalog Control</h4>
              <p className="text-xs text-slate-600 leading-relaxed">
                Oversee daily store operations with full product catalog management, customer directory controls, and receipt payment status updates.
              </p>
              <ul className="text-xs text-slate-700 space-y-1.5 pt-1">
                <li className="flex items-center gap-1.5"><CheckCircle className="w-3.5 h-3.5 text-teal-600 shrink-0" /> Add, edit, import & manage products</li>
                <li className="flex items-center gap-1.5"><CheckCircle className="w-3.5 h-3.5 text-teal-600 shrink-0" /> Toggle Paid/Pending & manage receipts</li>
              </ul>
            </div>

            <div className="p-6 rounded-2xl border border-slate-200 bg-slate-50 shadow-soft space-y-3">
              <div className="flex items-center justify-between">
                <span className="px-3 py-1 rounded-full bg-slate-800 text-white text-[11px] font-bold">Employee</span>
                <ReceiptIcon className="w-5 h-5 text-slate-700" />
              </div>
              <h4 className="text-lg font-bold text-slate-900">Fast Billing & Stock Updates</h4>
              <p className="text-xs text-slate-600 leading-relaxed">
                Built for counter staff: create smart receipts, register customers, and update stock quantities without risking accidental deletions or price edits.
              </p>
              <ul className="text-xs text-slate-700 space-y-1.5 pt-1">
                <li className="flex items-center gap-1.5"><CheckCircle className="w-3.5 h-3.5 text-slate-600 shrink-0" /> Create receipts & update product stock</li>
                <li className="flex items-center gap-1.5"><CheckCircle className="w-3.5 h-3.5 text-slate-600 shrink-0" /> Protected against record deletions & settings</li>
              </ul>
            </div>
          </div>

          {/* 3 Collaboration & Sync Highlights */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-left">
            <div className="p-5 rounded-2xl border border-slate-200 bg-white flex items-start gap-3.5 shadow-xs">
              <div className="w-10 h-10 rounded-xl bg-brand-100 text-brand-900 flex items-center justify-center shrink-0">
                <UserPlus className="w-5 h-5" />
              </div>
              <div>
                <h5 className="font-bold text-sm text-slate-900">Email-Verified Invite Links</h5>
                <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                  Add staff during registration or from Settings. Each invite generates a secure <code className="font-mono text-brand-800">/join</code> link with email verification.
                </p>
              </div>
            </div>

            <div className="p-5 rounded-2xl border border-slate-200 bg-white flex items-start gap-3.5 shadow-xs">
              <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-900 flex items-center justify-center shrink-0">
                <Activity className="w-5 h-5" />
              </div>
              <div>
                <h5 className="font-bold text-sm text-slate-900">Live Workspace Activity Log</h5>
                <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                  Owners see a real-time audit feed of receipts created, stock adjusted, customers updated, and team invites with timestamps.
                </p>
              </div>
            </div>

            <div className="p-5 rounded-2xl border border-slate-200 bg-white flex items-start gap-3.5 shadow-xs">
              <div className="w-10 h-10 rounded-xl bg-indigo-100 text-indigo-900 flex items-center justify-center shrink-0">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div>
                <h5 className="font-bold text-sm text-slate-900">Offline Queue & Cloud Rules</h5>
                <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                  Changes queue safely on-device if offline and auto-sync to Firestore, backed by strict role-enforced Firestore Security Rules.
                </p>
              </div>
            </div>
          </div>

          <div className="mt-10 text-center">
            <Link
              to="/about"
              className="inline-flex items-center gap-2 text-xs font-bold text-brand-800 hover:text-brand-900 underline"
            >
              <span>Learn more about our security architecture and team workflow</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </section>

      {/* What This Platform Does — 4 Pillars */}
      <section className="py-20 bg-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16 space-y-4">
            <h2 className="text-xs font-bold uppercase tracking-wider text-brand-500">Core Capabilities</h2>
            <h3 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
              Everything Your Business Needs in One Unified OS
            </h3>
            <p className="text-slate-600 text-base">
              A comprehensive platform engineered to automate tedious operations so you can focus on serving customers and growing revenue.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {/* Pillar 1 */}
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-soft hover:shadow-premium transition-all space-y-4 text-left">
              <div className="w-12 h-12 rounded-xl bg-brand-100 flex items-center justify-center text-brand-900">
                <Package className="w-6 h-6" />
              </div>
              <h4 className="text-lg font-bold text-slate-900">Product & Stock Control</h4>
              <p className="text-xs text-slate-600 leading-relaxed">
                Add unlimited physical products or hourly services. Track cost vs selling price, monitor stock levels, receive automated low-stock threshold warnings, and categorize items.
              </p>
              <ul className="text-xs text-slate-500 space-y-1.5 pt-2">
                <li className="flex items-center gap-1.5"><CheckCircle className="w-3.5 h-3.5 text-brand-500" /> Auto-stock deduction on receipts</li>
                <li className="flex items-center gap-1.5"><CheckCircle className="w-3.5 h-3.5 text-brand-500" /> Margin & profit calculation</li>
              </ul>
            </div>

            {/* Pillar 2 */}
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-soft hover:shadow-premium transition-all space-y-4 text-left">
              <div className="w-12 h-12 rounded-xl bg-brand-100 flex items-center justify-center text-brand-900">
                <Users className="w-6 h-6" />
              </div>
              <h4 className="text-lg font-bold text-slate-900">Customer Relationship Hub</h4>
              <p className="text-xs text-slate-600 leading-relaxed">
                Build an organized client registry. Access lifetime spend, historical receipts, contact details, and client notes. Track outstanding payments effortlessly.
              </p>
              <ul className="text-xs text-slate-500 space-y-1.5 pt-2">
                <li className="flex items-center gap-1.5"><CheckCircle className="w-3.5 h-3.5 text-brand-500" /> Quick-add during receipt creation</li>
                <li className="flex items-center gap-1.5"><CheckCircle className="w-3.5 h-3.5 text-brand-500" /> VIP & wholesale client groups</li>
              </ul>
            </div>

            {/* Pillar 3 */}
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-soft hover:shadow-premium transition-all space-y-4 text-left">
              <div className="w-12 h-12 rounded-xl bg-brand-100 flex items-center justify-center text-brand-900">
                <ReceiptIcon className="w-6 h-6" />
              </div>
              <h4 className="text-lg font-bold text-slate-900">Smart Receipt Studio</h4>
              <p className="text-xs text-slate-600 leading-relaxed">
                Choose from 5 distinct professional templates (Modern, Corporate, Thermal POS, Boutique, Industrial). Automatic tax calculations, discounts, custom notes, and live preview.
              </p>
              <ul className="text-xs text-slate-500 space-y-1.5 pt-2">
                <li className="flex items-center gap-1.5"><CheckCircle className="w-3.5 h-3.5 text-brand-500" /> Instant PDF download & browser print</li>
                <li className="flex items-center gap-1.5"><CheckCircle className="w-3.5 h-3.5 text-brand-500" /> WhatsApp & Email sharing format</li>
              </ul>
            </div>

            {/* Pillar 4 */}
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-soft hover:shadow-premium transition-all space-y-4 text-left">
              <div className="w-12 h-12 rounded-xl bg-brand-100 flex items-center justify-center text-brand-900">
                <BarChart3 className="w-6 h-6" />
              </div>
              <h4 className="text-lg font-bold text-slate-900">Live Business Analytics</h4>
              <p className="text-xs text-slate-600 leading-relaxed">
                Gain real-time visibility into your sales velocity, daily revenue, pending collections, top-selling items, and category distribution charts generated from real data.
              </p>
              <ul className="text-xs text-slate-500 space-y-1.5 pt-2">
                <li className="flex items-center gap-1.5"><CheckCircle className="w-3.5 h-3.5 text-brand-500" /> Interactive revenue trends</li>
                <li className="flex items-center gap-1.5"><CheckCircle className="w-3.5 h-3.5 text-brand-500" /> Actionable business suggestions</li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Team Access, Role Permissions & Live Audit Log */}
      <section className="py-20 bg-white border-t border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-14 space-y-3">
            <h2 className="text-xs font-bold uppercase tracking-wider text-brand-500">Team Collaboration & Governance</h2>
            <h3 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
              Role-Based Team Access & Live Activity Tracking
            </h3>
            <p className="text-slate-600 text-sm sm:text-base">
              Invite Managers and Employees with separate email-verified accounts. Every team member sets their own password, works within clear role permissions, and stays synced in real time.
            </p>
          </div>

          {/* 3 Role Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10 text-left">
            <div className="p-6 rounded-2xl border border-brand-200 bg-brand-50/40 shadow-soft space-y-3">
              <div className="flex items-center justify-between">
                <span className="px-3 py-1 rounded-full bg-brand-900 text-white text-[11px] font-bold">Owner</span>
                <ShieldCheck className="w-5 h-5 text-brand-700" />
              </div>
              <h4 className="text-lg font-bold text-slate-900">Full Workspace Control</h4>
              <p className="text-xs text-slate-600 leading-relaxed">
                Manage business identity, receipt branding, and tax settings. Send or revoke team invite links anytime and monitor the live activity audit feed.
              </p>
              <ul className="text-xs text-slate-700 space-y-1.5 pt-1">
                <li className="flex items-center gap-1.5"><CheckCircle className="w-3.5 h-3.5 text-brand-600 shrink-0" /> Invite & revoke Manager / Employee links</li>
                <li className="flex items-center gap-1.5"><CheckCircle className="w-3.5 h-3.5 text-brand-600 shrink-0" /> Exclusive access to Settings & Activity Log</li>
              </ul>
            </div>

            <div className="p-6 rounded-2xl border border-slate-200 bg-slate-50 shadow-soft space-y-3">
              <div className="flex items-center justify-between">
                <span className="px-3 py-1 rounded-full bg-teal-700 text-white text-[11px] font-bold">Manager</span>
                <Users className="w-5 h-5 text-teal-700" />
              </div>
              <h4 className="text-lg font-bold text-slate-900">Operations & Catalog Control</h4>
              <p className="text-xs text-slate-600 leading-relaxed">
                Oversee daily store operations with full product catalog management, customer directory controls, and receipt payment status updates.
              </p>
              <ul className="text-xs text-slate-700 space-y-1.5 pt-1">
                <li className="flex items-center gap-1.5"><CheckCircle className="w-3.5 h-3.5 text-teal-600 shrink-0" /> Add, edit, import & manage products</li>
                <li className="flex items-center gap-1.5"><CheckCircle className="w-3.5 h-3.5 text-teal-600 shrink-0" /> Toggle Paid/Pending & manage receipts</li>
              </ul>
            </div>

            <div className="p-6 rounded-2xl border border-slate-200 bg-slate-50 shadow-soft space-y-3">
              <div className="flex items-center justify-between">
                <span className="px-3 py-1 rounded-full bg-slate-800 text-white text-[11px] font-bold">Employee</span>
                <ReceiptIcon className="w-5 h-5 text-slate-700" />
              </div>
              <h4 className="text-lg font-bold text-slate-900">Fast Billing & Stock Updates</h4>
              <p className="text-xs text-slate-600 leading-relaxed">
                Built for counter staff: create smart receipts, register customers, and update stock quantities without risking accidental deletions or price edits.
              </p>
              <ul className="text-xs text-slate-700 space-y-1.5 pt-1">
                <li className="flex items-center gap-1.5"><CheckCircle className="w-3.5 h-3.5 text-slate-600 shrink-0" /> Create receipts & update product stock</li>
                <li className="flex items-center gap-1.5"><CheckCircle className="w-3.5 h-3.5 text-slate-600 shrink-0" /> Protected against record deletions & settings</li>
              </ul>
            </div>
          </div>

          {/* 3 Collaboration & Sync Highlights */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-left">
            <div className="p-5 rounded-2xl border border-slate-200 bg-white flex items-start gap-3.5 shadow-xs">
              <div className="w-10 h-10 rounded-xl bg-brand-100 text-brand-900 flex items-center justify-center shrink-0">
                <UserPlus className="w-5 h-5" />
              </div>
              <div>
                <h5 className="font-bold text-sm text-slate-900">Email-Verified Invite Links</h5>
                <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                  Add staff during registration or from Settings. Each invite generates a secure <code className="font-mono text-brand-800">/join</code> link with email verification.
                </p>
              </div>
            </div>

            <div className="p-5 rounded-2xl border border-slate-200 bg-white flex items-start gap-3.5 shadow-xs">
              <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-900 flex items-center justify-center shrink-0">
                <Activity className="w-5 h-5" />
              </div>
              <div>
                <h5 className="font-bold text-sm text-slate-900">Live Workspace Activity Log</h5>
                <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                  Owners see a real-time audit feed of receipts created, stock adjusted, customers updated, and team invites with timestamps.
                </p>
              </div>
            </div>

            <div className="p-5 rounded-2xl border border-slate-200 bg-white flex items-start gap-3.5 shadow-xs">
              <div className="w-10 h-10 rounded-xl bg-indigo-100 text-indigo-900 flex items-center justify-center shrink-0">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div>
                <h5 className="font-bold text-sm text-slate-900">Offline Queue & Cloud Rules</h5>
                <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                  Changes queue safely on-device if offline and auto-sync to Firestore, backed by strict role-enforced Firestore Security Rules.
                </p>
              </div>
            </div>
          </div>

          <div className="mt-10 text-center">
            <Link
              to="/about"
              className="inline-flex items-center gap-2 text-xs font-bold text-brand-800 hover:text-brand-900 underline"
            >
              <span>Learn more about our security architecture and team workflow</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </section>

      {/* The Problems It Solves — Comparison Table */}
      <section className="py-20 bg-white border-t border-slate-200">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-14 space-y-3">
            <h2 className="text-xs font-bold uppercase tracking-wider text-brand-500">Problem & Solution</h2>
            <h3 className="text-3xl font-extrabold text-slate-900 tracking-tight">
              Why Businesses Switch from Traditional Billing to SmartBiz OS
            </h3>
          </div>

          <div className="bg-slate-50 rounded-2xl border border-slate-200 overflow-hidden shadow-soft">
            <div className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-slate-200">
              {/* Old Way */}
              <div className="p-8 space-y-6">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center font-bold text-base">✕</div>
                  <div>
                    <h4 className="font-bold text-slate-900 text-base">The Old Frustrating Way</h4>
                    <p className="text-xs text-slate-500">Manual, disorganized, and error-prone</p>
                  </div>
                </div>

                <div className="space-y-4 text-xs text-slate-600">
                  <div className="p-3 bg-white rounded-xl border border-slate-200">
                    <strong className="text-slate-800 block mb-1">Paper Carbon Receipts:</strong>
                    Get lost, fade over time, and look unprofessional to modern customers.
                  </div>
                  <div className="p-3 bg-white rounded-xl border border-slate-200">
                    <strong className="text-slate-800 block mb-1">Unrecorded Customer Debts:</strong>
                    Forgotten balances leading to thousands in uncollected revenue.
                  </div>
                  <div className="p-3 bg-white rounded-xl border border-slate-200">
                    <strong className="text-slate-800 block mb-1">Stock Surprise Outages:</strong>
                    Discovering items are sold out only when a customer requests them.
                  </div>
                  <div className="p-3 bg-white rounded-xl border border-slate-200">
                    <strong className="text-slate-800 block mb-1">Expensive Hardware Lock-in:</strong>
                    Dedicated POS hardware cost $1,500+ plus mandatory monthly maintenance fees.
                  </div>
                </div>
              </div>

              {/* SmartBiz OS Way */}
              <div className="p-8 space-y-6 bg-brand-50/30">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-brand-100 text-brand-900 flex items-center justify-center font-bold text-base">✓</div>
                  <div>
                    <h4 className="font-bold text-slate-900 text-base">With SmartBiz OS</h4>
                    <p className="text-xs text-brand-700 font-medium">Digital, instant, professional, and accessible</p>
                  </div>
                </div>

                <div className="space-y-4 text-xs text-slate-700">
                  <div className="p-3 bg-white rounded-xl border border-brand-200/60 shadow-sm">
                    <strong className="text-brand-900 block mb-1">Custom Digital & Thermal Receipts:</strong>
                    Stunning branded receipts with your logo, tax calculations, QR codes, and custom footer terms.
                  </div>
                  <div className="p-3 bg-white rounded-xl border border-brand-200/60 shadow-sm">
                    <strong className="text-brand-900 block mb-1">Customer CRM & Payment Auditing:</strong>
                    Track who paid, who owes, and generate 1-click WhatsApp payment reminders.
                  </div>
                  <div className="p-3 bg-white rounded-xl border border-brand-200/60 shadow-sm">
                    <strong className="text-brand-900 block mb-1">Real-Time Inventory Alerts:</strong>
                    Automatic stock reduction on each sale, plus threshold notifications before you run dry.
                  </div>
                  <div className="p-3 bg-white rounded-xl border border-brand-200/60 shadow-sm">
                    <strong className="text-brand-900 block mb-1">Zero Hardware Required:</strong>
                    Runs seamlessly on your laptop, desktop, iPad/tablet, or smartphone browser.
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Team Access, Role Permissions & Live Audit Log */}
      <section className="py-20 bg-white border-t border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-14 space-y-3">
            <h2 className="text-xs font-bold uppercase tracking-wider text-brand-500">Team Collaboration & Governance</h2>
            <h3 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
              Role-Based Team Access & Live Activity Tracking
            </h3>
            <p className="text-slate-600 text-sm sm:text-base">
              Invite Managers and Employees with separate email-verified accounts. Every team member sets their own password, works within clear role permissions, and stays synced in real time.
            </p>
          </div>

          {/* 3 Role Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10 text-left">
            <div className="p-6 rounded-2xl border border-brand-200 bg-brand-50/40 shadow-soft space-y-3">
              <div className="flex items-center justify-between">
                <span className="px-3 py-1 rounded-full bg-brand-900 text-white text-[11px] font-bold">Owner</span>
                <ShieldCheck className="w-5 h-5 text-brand-700" />
              </div>
              <h4 className="text-lg font-bold text-slate-900">Full Workspace Control</h4>
              <p className="text-xs text-slate-600 leading-relaxed">
                Manage business identity, receipt branding, and tax settings. Send or revoke team invite links anytime and monitor the live activity audit feed.
              </p>
              <ul className="text-xs text-slate-700 space-y-1.5 pt-1">
                <li className="flex items-center gap-1.5"><CheckCircle className="w-3.5 h-3.5 text-brand-600 shrink-0" /> Invite & revoke Manager / Employee links</li>
                <li className="flex items-center gap-1.5"><CheckCircle className="w-3.5 h-3.5 text-brand-600 shrink-0" /> Exclusive access to Settings & Activity Log</li>
              </ul>
            </div>

            <div className="p-6 rounded-2xl border border-slate-200 bg-slate-50 shadow-soft space-y-3">
              <div className="flex items-center justify-between">
                <span className="px-3 py-1 rounded-full bg-teal-700 text-white text-[11px] font-bold">Manager</span>
                <Users className="w-5 h-5 text-teal-700" />
              </div>
              <h4 className="text-lg font-bold text-slate-900">Operations & Catalog Control</h4>
              <p className="text-xs text-slate-600 leading-relaxed">
                Oversee daily store operations with full product catalog management, customer directory controls, and receipt payment status updates.
              </p>
              <ul className="text-xs text-slate-700 space-y-1.5 pt-1">
                <li className="flex items-center gap-1.5"><CheckCircle className="w-3.5 h-3.5 text-teal-600 shrink-0" /> Add, edit, import & manage products</li>
                <li className="flex items-center gap-1.5"><CheckCircle className="w-3.5 h-3.5 text-teal-600 shrink-0" /> Toggle Paid/Pending & manage receipts</li>
              </ul>
            </div>

            <div className="p-6 rounded-2xl border border-slate-200 bg-slate-50 shadow-soft space-y-3">
              <div className="flex items-center justify-between">
                <span className="px-3 py-1 rounded-full bg-slate-800 text-white text-[11px] font-bold">Employee</span>
                <ReceiptIcon className="w-5 h-5 text-slate-700" />
              </div>
              <h4 className="text-lg font-bold text-slate-900">Fast Billing & Stock Updates</h4>
              <p className="text-xs text-slate-600 leading-relaxed">
                Built for counter staff: create smart receipts, register customers, and update stock quantities without risking accidental deletions or price edits.
              </p>
              <ul className="text-xs text-slate-700 space-y-1.5 pt-1">
                <li className="flex items-center gap-1.5"><CheckCircle className="w-3.5 h-3.5 text-slate-600 shrink-0" /> Create receipts & update product stock</li>
                <li className="flex items-center gap-1.5"><CheckCircle className="w-3.5 h-3.5 text-slate-600 shrink-0" /> Protected against record deletions & settings</li>
              </ul>
            </div>
          </div>

          {/* 3 Collaboration & Sync Highlights */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-left">
            <div className="p-5 rounded-2xl border border-slate-200 bg-white flex items-start gap-3.5 shadow-xs">
              <div className="w-10 h-10 rounded-xl bg-brand-100 text-brand-900 flex items-center justify-center shrink-0">
                <UserPlus className="w-5 h-5" />
              </div>
              <div>
                <h5 className="font-bold text-sm text-slate-900">Email-Verified Invite Links</h5>
                <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                  Add staff during registration or from Settings. Each invite generates a secure <code className="font-mono text-brand-800">/join</code> link with email verification.
                </p>
              </div>
            </div>

            <div className="p-5 rounded-2xl border border-slate-200 bg-white flex items-start gap-3.5 shadow-xs">
              <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-900 flex items-center justify-center shrink-0">
                <Activity className="w-5 h-5" />
              </div>
              <div>
                <h5 className="font-bold text-sm text-slate-900">Live Workspace Activity Log</h5>
                <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                  Owners see a real-time audit feed of receipts created, stock adjusted, customers updated, and team invites with timestamps.
                </p>
              </div>
            </div>

            <div className="p-5 rounded-2xl border border-slate-200 bg-white flex items-start gap-3.5 shadow-xs">
              <div className="w-10 h-10 rounded-xl bg-indigo-100 text-indigo-900 flex items-center justify-center shrink-0">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div>
                <h5 className="font-bold text-sm text-slate-900">Offline Queue & Cloud Rules</h5>
                <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                  Changes queue safely on-device if offline and auto-sync to Firestore, backed by strict role-enforced Firestore Security Rules.
                </p>
              </div>
            </div>
          </div>

          <div className="mt-10 text-center">
            <Link
              to="/about"
              className="inline-flex items-center gap-2 text-xs font-bold text-brand-800 hover:text-brand-900 underline"
            >
              <span>Learn more about our security architecture and team workflow</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </section>

      {/* Who Can Benefit — 15+ Business Categories Interactive Selector */}
      <section className="py-20 bg-slate-50 border-t border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-14 space-y-3">
            <h2 className="text-xs font-bold uppercase tracking-wider text-brand-500">Universal Versatility</h2>
            <h3 className="text-3xl font-extrabold text-slate-900 tracking-tight">
              Tailored for 15+ Distinct Business Sectors
            </h3>
            <p className="text-slate-600 text-sm">
              Click any industry below to see how SmartBiz OS adapts to its unique products, tax requirements, and operational flow.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Category Pills List */}
            <div className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-2 max-h-[500px] overflow-y-auto pr-1">
              {BUSINESS_CATEGORIES.map((cat, idx) => (
                <button
                  key={cat.id}
                  onClick={() => setActiveSectorIndex(idx)}
                  className={`text-left p-3.5 rounded-xl border transition-all flex items-center justify-between text-xs font-semibold ${
                    activeSectorIndex === idx 
                      ? 'bg-brand-900 text-white border-brand-900 shadow-soft' 
                      : 'bg-white text-slate-700 border-slate-200 hover:border-brand-300'
                  }`}
                >
                  <span className="truncate">{cat.name}</span>
                  <ChevronRight className={`w-4 h-4 shrink-0 ${activeSectorIndex === idx ? 'text-brand-200' : 'text-slate-400'}`} />
                </button>
              ))}
            </div>

            {/* Selected Category Details Card */}
            <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-8 shadow-premium text-left space-y-6">
              <div className="flex items-start justify-between">
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-brand-500">Category Blueprint</span>
                  <h4 className="text-2xl font-extrabold text-slate-900 mt-1">{selectedSector.name}</h4>
                  <p className="text-sm text-slate-600 mt-1">{selectedSector.description}</p>
                </div>
                <div className="bg-brand-100 text-brand-900 px-3 py-1.5 rounded-xl text-xs font-bold">
                  Suggested Tax: {selectedSector.suggestedTax}%
                </div>
              </div>

              <div className="border-t border-slate-100 pt-4 space-y-3">
                <span className="text-xs font-bold text-slate-700 block uppercase tracking-wider">
                  Popular Starter Catalog Items:
                </span>
                <div className="flex flex-wrap gap-2">
                  {selectedSector.sampleProducts.map((prod, pIdx) => (
                    <span 
                      key={pIdx} 
                      className="px-3 py-1 bg-slate-100 border border-slate-200 rounded-lg text-xs font-medium text-slate-800"
                    >
                      {prod}
                    </span>
                  ))}
                </div>
              </div>

              <div className="bg-slate-50 rounded-xl p-4 border border-slate-200 text-xs text-slate-600 space-y-2">
                <div className="font-bold text-slate-900 flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-brand-500" />
                  <span>How {selectedSector.name} operates with SmartBiz OS:</span>
                </div>
                <p className="leading-relaxed">
                  Upon registration, your workspace defaults to recommended receipt settings, tax rates, and category presets for {selectedSector.name}. You can instantly print thermal checkout slips for counter walk-ins or generate formal PDF invoices with terms and warranty policies.
                </p>
              </div>

              <button
                onClick={() => setIsRegisterModalOpen(true)}
                className="w-full py-3 bg-brand-900 hover:bg-brand-800 text-white font-bold rounded-xl shadow-soft text-xs sm:text-sm flex items-center justify-center gap-2"
              >
                <span>Register a {selectedSector.name} Workspace</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Team Access, Role Permissions & Live Audit Log */}
      <section className="py-20 bg-white border-t border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-14 space-y-3">
            <h2 className="text-xs font-bold uppercase tracking-wider text-brand-500">Team Collaboration & Governance</h2>
            <h3 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
              Role-Based Team Access & Live Activity Tracking
            </h3>
            <p className="text-slate-600 text-sm sm:text-base">
              Invite Managers and Employees with separate email-verified accounts. Every team member sets their own password, works within clear role permissions, and stays synced in real time.
            </p>
          </div>

          {/* 3 Role Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10 text-left">
            <div className="p-6 rounded-2xl border border-brand-200 bg-brand-50/40 shadow-soft space-y-3">
              <div className="flex items-center justify-between">
                <span className="px-3 py-1 rounded-full bg-brand-900 text-white text-[11px] font-bold">Owner</span>
                <ShieldCheck className="w-5 h-5 text-brand-700" />
              </div>
              <h4 className="text-lg font-bold text-slate-900">Full Workspace Control</h4>
              <p className="text-xs text-slate-600 leading-relaxed">
                Manage business identity, receipt branding, and tax settings. Send or revoke team invite links anytime and monitor the live activity audit feed.
              </p>
              <ul className="text-xs text-slate-700 space-y-1.5 pt-1">
                <li className="flex items-center gap-1.5"><CheckCircle className="w-3.5 h-3.5 text-brand-600 shrink-0" /> Invite & revoke Manager / Employee links</li>
                <li className="flex items-center gap-1.5"><CheckCircle className="w-3.5 h-3.5 text-brand-600 shrink-0" /> Exclusive access to Settings & Activity Log</li>
              </ul>
            </div>

            <div className="p-6 rounded-2xl border border-slate-200 bg-slate-50 shadow-soft space-y-3">
              <div className="flex items-center justify-between">
                <span className="px-3 py-1 rounded-full bg-teal-700 text-white text-[11px] font-bold">Manager</span>
                <Users className="w-5 h-5 text-teal-700" />
              </div>
              <h4 className="text-lg font-bold text-slate-900">Operations & Catalog Control</h4>
              <p className="text-xs text-slate-600 leading-relaxed">
                Oversee daily store operations with full product catalog management, customer directory controls, and receipt payment status updates.
              </p>
              <ul className="text-xs text-slate-700 space-y-1.5 pt-1">
                <li className="flex items-center gap-1.5"><CheckCircle className="w-3.5 h-3.5 text-teal-600 shrink-0" /> Add, edit, import & manage products</li>
                <li className="flex items-center gap-1.5"><CheckCircle className="w-3.5 h-3.5 text-teal-600 shrink-0" /> Toggle Paid/Pending & manage receipts</li>
              </ul>
            </div>

            <div className="p-6 rounded-2xl border border-slate-200 bg-slate-50 shadow-soft space-y-3">
              <div className="flex items-center justify-between">
                <span className="px-3 py-1 rounded-full bg-slate-800 text-white text-[11px] font-bold">Employee</span>
                <ReceiptIcon className="w-5 h-5 text-slate-700" />
              </div>
              <h4 className="text-lg font-bold text-slate-900">Fast Billing & Stock Updates</h4>
              <p className="text-xs text-slate-600 leading-relaxed">
                Built for counter staff: create smart receipts, register customers, and update stock quantities without risking accidental deletions or price edits.
              </p>
              <ul className="text-xs text-slate-700 space-y-1.5 pt-1">
                <li className="flex items-center gap-1.5"><CheckCircle className="w-3.5 h-3.5 text-slate-600 shrink-0" /> Create receipts & update product stock</li>
                <li className="flex items-center gap-1.5"><CheckCircle className="w-3.5 h-3.5 text-slate-600 shrink-0" /> Protected against record deletions & settings</li>
              </ul>
            </div>
          </div>

          {/* 3 Collaboration & Sync Highlights */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-left">
            <div className="p-5 rounded-2xl border border-slate-200 bg-white flex items-start gap-3.5 shadow-xs">
              <div className="w-10 h-10 rounded-xl bg-brand-100 text-brand-900 flex items-center justify-center shrink-0">
                <UserPlus className="w-5 h-5" />
              </div>
              <div>
                <h5 className="font-bold text-sm text-slate-900">Email-Verified Invite Links</h5>
                <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                  Add staff during registration or from Settings. Each invite generates a secure <code className="font-mono text-brand-800">/join</code> link with email verification.
                </p>
              </div>
            </div>

            <div className="p-5 rounded-2xl border border-slate-200 bg-white flex items-start gap-3.5 shadow-xs">
              <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-900 flex items-center justify-center shrink-0">
                <Activity className="w-5 h-5" />
              </div>
              <div>
                <h5 className="font-bold text-sm text-slate-900">Live Workspace Activity Log</h5>
                <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                  Owners see a real-time audit feed of receipts created, stock adjusted, customers updated, and team invites with timestamps.
                </p>
              </div>
            </div>

            <div className="p-5 rounded-2xl border border-slate-200 bg-white flex items-start gap-3.5 shadow-xs">
              <div className="w-10 h-10 rounded-xl bg-indigo-100 text-indigo-900 flex items-center justify-center shrink-0">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div>
                <h5 className="font-bold text-sm text-slate-900">Offline Queue & Cloud Rules</h5>
                <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                  Changes queue safely on-device if offline and auto-sync to Firestore, backed by strict role-enforced Firestore Security Rules.
                </p>
              </div>
            </div>
          </div>

          <div className="mt-10 text-center">
            <Link
              to="/about"
              className="inline-flex items-center gap-2 text-xs font-bold text-brand-800 hover:text-brand-900 underline"
            >
              <span>Learn more about our security architecture and team workflow</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </section>

      {/* Daily Operations Workflow */}
      <section className="py-20 bg-white border-t border-slate-200">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16 space-y-3">
            <h2 className="text-xs font-bold uppercase tracking-wider text-brand-500">Day in the Life</h2>
            <h3 className="text-3xl font-extrabold text-slate-900 tracking-tight">
              How Businesses Use SmartBiz OS Daily
            </h3>
            <p className="text-slate-600 text-sm">
              From morning stock review to evening revenue reconciliation, SmartBiz OS keeps your enterprise running smoothly.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 text-left">
            {/* Step 1 */}
            <div className="relative p-6 bg-slate-50 rounded-2xl border border-slate-200 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono font-bold text-brand-600">08:30 AM</span>
                <Clock className="w-4 h-4 text-slate-400" />
              </div>
              <h4 className="font-bold text-slate-900 text-base">Morning Inventory Check</h4>
              <p className="text-xs text-slate-600 leading-relaxed">
                Check the Smart Suggestions panel for low-stock items. Restock supplies with one click before opening doors.
              </p>
            </div>

            {/* Step 2 */}
            <div className="relative p-6 bg-slate-50 rounded-2xl border border-slate-200 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono font-bold text-brand-600">12:00 PM</span>
                <ReceiptIcon className="w-4 h-4 text-slate-400" />
              </div>
              <h4 className="font-bold text-slate-900 text-base">Rapid Checkout & Billing</h4>
              <p className="text-xs text-slate-600 leading-relaxed">
                Add walk-ins or pick existing VIP clients. Select items, apply promotional discounts, and generate a receipt in 5 seconds.
              </p>
            </div>

            {/* Step 3 */}
            <div className="relative p-6 bg-slate-50 rounded-2xl border border-slate-200 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono font-bold text-brand-600">04:30 PM</span>
                <Share2 className="w-4 h-4 text-slate-400" />
              </div>
              <h4 className="font-bold text-slate-900 text-base">Client Follow-Up & Sharing</h4>
              <p className="text-xs text-slate-600 leading-relaxed">
                Email formal PDF invoices to corporate accounts or click "Share to WhatsApp" for fast digital receipt delivery.
              </p>
            </div>

            {/* Step 4 */}
            <div className="relative p-6 bg-slate-50 rounded-2xl border border-slate-200 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono font-bold text-brand-600">08:00 PM</span>
                <BarChart3 className="w-4 h-4 text-slate-400" />
              </div>
              <h4 className="font-bold text-slate-900 text-base">Closing Sales Auditing</h4>
              <p className="text-xs text-slate-600 leading-relaxed">
                Review total daily revenue, breakdown by cash vs card, inspect top selling items, and balance accounts with 100% precision.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Team Access, Role Permissions & Live Audit Log */}
      <section className="py-20 bg-white border-t border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-14 space-y-3">
            <h2 className="text-xs font-bold uppercase tracking-wider text-brand-500">Team Collaboration & Governance</h2>
            <h3 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
              Role-Based Team Access & Live Activity Tracking
            </h3>
            <p className="text-slate-600 text-sm sm:text-base">
              Invite Managers and Employees with separate email-verified accounts. Every team member sets their own password, works within clear role permissions, and stays synced in real time.
            </p>
          </div>

          {/* 3 Role Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10 text-left">
            <div className="p-6 rounded-2xl border border-brand-200 bg-brand-50/40 shadow-soft space-y-3">
              <div className="flex items-center justify-between">
                <span className="px-3 py-1 rounded-full bg-brand-900 text-white text-[11px] font-bold">Owner</span>
                <ShieldCheck className="w-5 h-5 text-brand-700" />
              </div>
              <h4 className="text-lg font-bold text-slate-900">Full Workspace Control</h4>
              <p className="text-xs text-slate-600 leading-relaxed">
                Manage business identity, receipt branding, and tax settings. Send or revoke team invite links anytime and monitor the live activity audit feed.
              </p>
              <ul className="text-xs text-slate-700 space-y-1.5 pt-1">
                <li className="flex items-center gap-1.5"><CheckCircle className="w-3.5 h-3.5 text-brand-600 shrink-0" /> Invite & revoke Manager / Employee links</li>
                <li className="flex items-center gap-1.5"><CheckCircle className="w-3.5 h-3.5 text-brand-600 shrink-0" /> Exclusive access to Settings & Activity Log</li>
              </ul>
            </div>

            <div className="p-6 rounded-2xl border border-slate-200 bg-slate-50 shadow-soft space-y-3">
              <div className="flex items-center justify-between">
                <span className="px-3 py-1 rounded-full bg-teal-700 text-white text-[11px] font-bold">Manager</span>
                <Users className="w-5 h-5 text-teal-700" />
              </div>
              <h4 className="text-lg font-bold text-slate-900">Operations & Catalog Control</h4>
              <p className="text-xs text-slate-600 leading-relaxed">
                Oversee daily store operations with full product catalog management, customer directory controls, and receipt payment status updates.
              </p>
              <ul className="text-xs text-slate-700 space-y-1.5 pt-1">
                <li className="flex items-center gap-1.5"><CheckCircle className="w-3.5 h-3.5 text-teal-600 shrink-0" /> Add, edit, import & manage products</li>
                <li className="flex items-center gap-1.5"><CheckCircle className="w-3.5 h-3.5 text-teal-600 shrink-0" /> Toggle Paid/Pending & manage receipts</li>
              </ul>
            </div>

            <div className="p-6 rounded-2xl border border-slate-200 bg-slate-50 shadow-soft space-y-3">
              <div className="flex items-center justify-between">
                <span className="px-3 py-1 rounded-full bg-slate-800 text-white text-[11px] font-bold">Employee</span>
                <ReceiptIcon className="w-5 h-5 text-slate-700" />
              </div>
              <h4 className="text-lg font-bold text-slate-900">Fast Billing & Stock Updates</h4>
              <p className="text-xs text-slate-600 leading-relaxed">
                Built for counter staff: create smart receipts, register customers, and update stock quantities without risking accidental deletions or price edits.
              </p>
              <ul className="text-xs text-slate-700 space-y-1.5 pt-1">
                <li className="flex items-center gap-1.5"><CheckCircle className="w-3.5 h-3.5 text-slate-600 shrink-0" /> Create receipts & update product stock</li>
                <li className="flex items-center gap-1.5"><CheckCircle className="w-3.5 h-3.5 text-slate-600 shrink-0" /> Protected against record deletions & settings</li>
              </ul>
            </div>
          </div>

          {/* 3 Collaboration & Sync Highlights */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-left">
            <div className="p-5 rounded-2xl border border-slate-200 bg-white flex items-start gap-3.5 shadow-xs">
              <div className="w-10 h-10 rounded-xl bg-brand-100 text-brand-900 flex items-center justify-center shrink-0">
                <UserPlus className="w-5 h-5" />
              </div>
              <div>
                <h5 className="font-bold text-sm text-slate-900">Email-Verified Invite Links</h5>
                <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                  Add staff during registration or from Settings. Each invite generates a secure <code className="font-mono text-brand-800">/join</code> link with email verification.
                </p>
              </div>
            </div>

            <div className="p-5 rounded-2xl border border-slate-200 bg-white flex items-start gap-3.5 shadow-xs">
              <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-900 flex items-center justify-center shrink-0">
                <Activity className="w-5 h-5" />
              </div>
              <div>
                <h5 className="font-bold text-sm text-slate-900">Live Workspace Activity Log</h5>
                <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                  Owners see a real-time audit feed of receipts created, stock adjusted, customers updated, and team invites with timestamps.
                </p>
              </div>
            </div>

            <div className="p-5 rounded-2xl border border-slate-200 bg-white flex items-start gap-3.5 shadow-xs">
              <div className="w-10 h-10 rounded-xl bg-indigo-100 text-indigo-900 flex items-center justify-center shrink-0">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div>
                <h5 className="font-bold text-sm text-slate-900">Offline Queue & Cloud Rules</h5>
                <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                  Changes queue safely on-device if offline and auto-sync to Firestore, backed by strict role-enforced Firestore Security Rules.
                </p>
              </div>
            </div>
          </div>

          <div className="mt-10 text-center">
            <Link
              to="/about"
              className="inline-flex items-center gap-2 text-xs font-bold text-brand-800 hover:text-brand-900 underline"
            >
              <span>Learn more about our security architecture and team workflow</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </section>

      {/* Interactive Feature Demo Tabbed Showcase */}
      <section className="py-20 bg-slate-50 border-t border-slate-200">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-12 space-y-3">
            <h2 className="text-xs font-bold uppercase tracking-wider text-brand-500">Interactive Demo</h2>
            <h3 className="text-3xl font-extrabold text-slate-900 tracking-tight">
              Experience the Smart Receipt Engine Right Now
            </h3>
            <p className="text-slate-600 text-sm">
              Toggle between receipt styles below to preview the live rendering engine before signing up.
            </p>
          </div>

          {/* Template Switcher Buttons */}
          <div className="flex justify-center gap-3 mb-8">
            <button
              onClick={() => setDemoTemplate('modern')}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                demoTemplate === 'modern' ? 'bg-brand-900 text-white shadow-soft' : 'bg-white text-slate-700 border border-slate-200'
              }`}
            >
              Modern Minimalist
            </button>
            <button
              onClick={() => setDemoTemplate('thermal')}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                demoTemplate === 'thermal' ? 'bg-brand-900 text-white shadow-soft' : 'bg-white text-slate-700 border border-slate-200'
              }`}
            >
              POS Thermal (80mm)
            </button>
            <button
              onClick={() => setDemoTemplate('corporate')}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                demoTemplate === 'corporate' ? 'bg-brand-900 text-white shadow-soft' : 'bg-white text-slate-700 border border-slate-200'
              }`}
            >
              Corporate Executive
            </button>
          </div>

          {/* Dynamic Mockup Card */}
          <div className="max-w-2xl mx-auto bg-white rounded-2xl border border-slate-200 p-8 shadow-premium text-left">
            {demoTemplate === 'modern' && (
              <div className="space-y-4">
                <div className="h-2 bg-brand-500 rounded-full w-full"></div>
                <div className="flex justify-between items-start">
                  <div>
                    <h4 className="font-bold text-slate-900 text-lg">SmartBiz Showcase Store</h4>
                    <p className="text-xs text-slate-500">Modern Minimalist Clean Layout</p>
                  </div>
                  <span className="px-3 py-1 bg-brand-900 text-white text-[11px] font-bold rounded-full">
                    REC-DEMO-01
                  </span>
                </div>
                <div className="border-t border-slate-100 py-3 text-xs space-y-2">
                  <div className="flex justify-between text-slate-700">
                    <span>1x Custom Service Package</span>
                    <span className="font-mono font-bold">$150.00</span>
                  </div>
                  <div className="flex justify-between text-slate-700">
                    <span>2x Specialized Material Supply</span>
                    <span className="font-mono font-bold">$90.00</span>
                  </div>
                  <div className="border-t border-slate-100 pt-2 flex justify-between font-bold text-slate-900 text-sm">
                    <span>Total Amount</span>
                    <span className="font-mono text-brand-900">$240.00</span>
                  </div>
                </div>
              </div>
            )}

            {demoTemplate === 'thermal' && (
              <div className="font-mono text-center space-y-3 max-w-sm mx-auto">
                <div className="text-sm font-bold uppercase">SMARTBIZ RETAIL STORE</div>
                <div className="text-[10px] text-slate-500">MAIN CASHIER #01</div>
                <div className="border-b border-dashed border-slate-400 my-2"></div>
                <div className="text-xs space-y-1 text-left">
                  <div className="flex justify-between"><span>COFFEE ESPRESSO x2</span><span>$8.00</span></div>
                  <div className="flex justify-between"><span>ARTISAN CROISSANT x2</span><span>$9.00</span></div>
                  <div className="flex justify-between font-bold border-t border-dashed border-slate-400 pt-1">
                    <span>TOTAL:</span><span>$17.00</span>
                  </div>
                </div>
                <div className="border-b border-dashed border-slate-400 my-2"></div>
                <div className="text-[10px] text-slate-500">*** THANK YOU FOR VISITING ***</div>
              </div>
            )}

            {demoTemplate === 'corporate' && (
              <div className="space-y-4">
                <div className="bg-brand-900 text-white p-4 -m-8 mb-4 rounded-t-2xl flex justify-between items-center">
                  <div>
                    <h5 className="font-bold text-base uppercase">ENTERPRISE SOLUTIONS</h5>
                    <p className="text-[10px] text-brand-200">OFFICIAL COMMERCIAL INVOICE</p>
                  </div>
                  <span className="font-mono text-sm font-bold">INV-CORP-901</span>
                </div>
                <div className="text-xs space-y-2 text-slate-700">
                  <div className="flex justify-between py-1 border-b border-slate-100">
                    <span>Monthly Software SLA Maintenance</span>
                    <span className="font-mono font-bold">$1,200.00</span>
                  </div>
                  <div className="flex justify-between py-1 border-b border-slate-100">
                    <span>Dedicated Developer Sprint</span>
                    <span className="font-mono font-bold">$2,500.00</span>
                  </div>
                  <div className="flex justify-between pt-2 font-bold text-slate-900 text-base">
                    <span>Grand Total:</span>
                    <span className="font-mono text-brand-900">$3,700.00</span>
                  </div>
                </div>
              </div>
            )}

            <div className="mt-8 pt-6 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-4">
              <span className="text-xs text-slate-500">All templates support live editing, auto-tax, & print/PDF export</span>
              <button
                onClick={() => navigate('/demo')}
                className="px-5 py-2.5 bg-brand-900 hover:bg-brand-800 text-white text-xs font-bold rounded-xl shadow-soft flex items-center gap-2"
              >
                <span>Try In Live Workspace</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Team Access, Role Permissions & Live Audit Log */}
      <section className="py-20 bg-white border-t border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-14 space-y-3">
            <h2 className="text-xs font-bold uppercase tracking-wider text-brand-500">Team Collaboration & Governance</h2>
            <h3 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
              Role-Based Team Access & Live Activity Tracking
            </h3>
            <p className="text-slate-600 text-sm sm:text-base">
              Invite Managers and Employees with separate email-verified accounts. Every team member sets their own password, works within clear role permissions, and stays synced in real time.
            </p>
          </div>

          {/* 3 Role Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10 text-left">
            <div className="p-6 rounded-2xl border border-brand-200 bg-brand-50/40 shadow-soft space-y-3">
              <div className="flex items-center justify-between">
                <span className="px-3 py-1 rounded-full bg-brand-900 text-white text-[11px] font-bold">Owner</span>
                <ShieldCheck className="w-5 h-5 text-brand-700" />
              </div>
              <h4 className="text-lg font-bold text-slate-900">Full Workspace Control</h4>
              <p className="text-xs text-slate-600 leading-relaxed">
                Manage business identity, receipt branding, and tax settings. Send or revoke team invite links anytime and monitor the live activity audit feed.
              </p>
              <ul className="text-xs text-slate-700 space-y-1.5 pt-1">
                <li className="flex items-center gap-1.5"><CheckCircle className="w-3.5 h-3.5 text-brand-600 shrink-0" /> Invite & revoke Manager / Employee links</li>
                <li className="flex items-center gap-1.5"><CheckCircle className="w-3.5 h-3.5 text-brand-600 shrink-0" /> Exclusive access to Settings & Activity Log</li>
              </ul>
            </div>

            <div className="p-6 rounded-2xl border border-slate-200 bg-slate-50 shadow-soft space-y-3">
              <div className="flex items-center justify-between">
                <span className="px-3 py-1 rounded-full bg-teal-700 text-white text-[11px] font-bold">Manager</span>
                <Users className="w-5 h-5 text-teal-700" />
              </div>
              <h4 className="text-lg font-bold text-slate-900">Operations & Catalog Control</h4>
              <p className="text-xs text-slate-600 leading-relaxed">
                Oversee daily store operations with full product catalog management, customer directory controls, and receipt payment status updates.
              </p>
              <ul className="text-xs text-slate-700 space-y-1.5 pt-1">
                <li className="flex items-center gap-1.5"><CheckCircle className="w-3.5 h-3.5 text-teal-600 shrink-0" /> Add, edit, import & manage products</li>
                <li className="flex items-center gap-1.5"><CheckCircle className="w-3.5 h-3.5 text-teal-600 shrink-0" /> Toggle Paid/Pending & manage receipts</li>
              </ul>
            </div>

            <div className="p-6 rounded-2xl border border-slate-200 bg-slate-50 shadow-soft space-y-3">
              <div className="flex items-center justify-between">
                <span className="px-3 py-1 rounded-full bg-slate-800 text-white text-[11px] font-bold">Employee</span>
                <ReceiptIcon className="w-5 h-5 text-slate-700" />
              </div>
              <h4 className="text-lg font-bold text-slate-900">Fast Billing & Stock Updates</h4>
              <p className="text-xs text-slate-600 leading-relaxed">
                Built for counter staff: create smart receipts, register customers, and update stock quantities without risking accidental deletions or price edits.
              </p>
              <ul className="text-xs text-slate-700 space-y-1.5 pt-1">
                <li className="flex items-center gap-1.5"><CheckCircle className="w-3.5 h-3.5 text-slate-600 shrink-0" /> Create receipts & update product stock</li>
                <li className="flex items-center gap-1.5"><CheckCircle className="w-3.5 h-3.5 text-slate-600 shrink-0" /> Protected against record deletions & settings</li>
              </ul>
            </div>
          </div>

          {/* 3 Collaboration & Sync Highlights */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-left">
            <div className="p-5 rounded-2xl border border-slate-200 bg-white flex items-start gap-3.5 shadow-xs">
              <div className="w-10 h-10 rounded-xl bg-brand-100 text-brand-900 flex items-center justify-center shrink-0">
                <UserPlus className="w-5 h-5" />
              </div>
              <div>
                <h5 className="font-bold text-sm text-slate-900">Email-Verified Invite Links</h5>
                <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                  Add staff during registration or from Settings. Each invite generates a secure <code className="font-mono text-brand-800">/join</code> link with email verification.
                </p>
              </div>
            </div>

            <div className="p-5 rounded-2xl border border-slate-200 bg-white flex items-start gap-3.5 shadow-xs">
              <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-900 flex items-center justify-center shrink-0">
                <Activity className="w-5 h-5" />
              </div>
              <div>
                <h5 className="font-bold text-sm text-slate-900">Live Workspace Activity Log</h5>
                <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                  Owners see a real-time audit feed of receipts created, stock adjusted, customers updated, and team invites with timestamps.
                </p>
              </div>
            </div>

            <div className="p-5 rounded-2xl border border-slate-200 bg-white flex items-start gap-3.5 shadow-xs">
              <div className="w-10 h-10 rounded-xl bg-indigo-100 text-indigo-900 flex items-center justify-center shrink-0">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div>
                <h5 className="font-bold text-sm text-slate-900">Offline Queue & Cloud Rules</h5>
                <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                  Changes queue safely on-device if offline and auto-sync to Firestore, backed by strict role-enforced Firestore Security Rules.
                </p>
              </div>
            </div>
          </div>

          <div className="mt-10 text-center">
            <Link
              to="/about"
              className="inline-flex items-center gap-2 text-xs font-bold text-brand-800 hover:text-brand-900 underline"
            >
              <span>Learn more about our security architecture and team workflow</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 bg-gradient-to-br from-brand-900 to-slate-900 text-white">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-6">
          <img 
            src="/brand-logo.jpg" 
            alt="SmartBiz OS" 
            className="w-16 h-16 rounded-2xl mx-auto shadow-premium border border-white/20"
          />
          <h3 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
            Ready to Upgrade Your Business Management?
          </h3>
          <p className="text-sm sm:text-base text-slate-300 max-w-xl mx-auto">
            Join forward-thinking entrepreneurs. Setup takes less than 2 minutes and requires no technical knowledge.
          </p>
          <div className="pt-2 flex flex-col sm:flex-row justify-center gap-4">
            <button
              onClick={() => setIsRegisterModalOpen(true)}
              className="px-8 py-3.5 bg-brand-500 hover:bg-brand-400 text-white font-bold rounded-xl shadow-premium text-sm sm:text-base transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              <Building2 className="w-5 h-5" />
              <span>Register Your Business Free</span>
            </button>
            <button
              onClick={() => navigate('/demo')}
              className="px-8 py-3.5 bg-white/10 hover:bg-white/20 text-white font-bold rounded-xl border border-white/20 text-sm sm:text-base transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>See a Demo Workspace</span>
            </button>
          </div>
        </div>
      </section>

      {/* Team Access, Role Permissions & Live Audit Log */}
      <section className="py-20 bg-white border-t border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-14 space-y-3">
            <h2 className="text-xs font-bold uppercase tracking-wider text-brand-500">Team Collaboration & Governance</h2>
            <h3 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
              Role-Based Team Access & Live Activity Tracking
            </h3>
            <p className="text-slate-600 text-sm sm:text-base">
              Invite Managers and Employees with separate email-verified accounts. Every team member sets their own password, works within clear role permissions, and stays synced in real time.
            </p>
          </div>

          {/* 3 Role Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10 text-left">
            <div className="p-6 rounded-2xl border border-brand-200 bg-brand-50/40 shadow-soft space-y-3">
              <div className="flex items-center justify-between">
                <span className="px-3 py-1 rounded-full bg-brand-900 text-white text-[11px] font-bold">Owner</span>
                <ShieldCheck className="w-5 h-5 text-brand-700" />
              </div>
              <h4 className="text-lg font-bold text-slate-900">Full Workspace Control</h4>
              <p className="text-xs text-slate-600 leading-relaxed">
                Manage business identity, receipt branding, and tax settings. Send or revoke team invite links anytime and monitor the live activity audit feed.
              </p>
              <ul className="text-xs text-slate-700 space-y-1.5 pt-1">
                <li className="flex items-center gap-1.5"><CheckCircle className="w-3.5 h-3.5 text-brand-600 shrink-0" /> Invite & revoke Manager / Employee links</li>
                <li className="flex items-center gap-1.5"><CheckCircle className="w-3.5 h-3.5 text-brand-600 shrink-0" /> Exclusive access to Settings & Activity Log</li>
              </ul>
            </div>

            <div className="p-6 rounded-2xl border border-slate-200 bg-slate-50 shadow-soft space-y-3">
              <div className="flex items-center justify-between">
                <span className="px-3 py-1 rounded-full bg-teal-700 text-white text-[11px] font-bold">Manager</span>
                <Users className="w-5 h-5 text-teal-700" />
              </div>
              <h4 className="text-lg font-bold text-slate-900">Operations & Catalog Control</h4>
              <p className="text-xs text-slate-600 leading-relaxed">
                Oversee daily store operations with full product catalog management, customer directory controls, and receipt payment status updates.
              </p>
              <ul className="text-xs text-slate-700 space-y-1.5 pt-1">
                <li className="flex items-center gap-1.5"><CheckCircle className="w-3.5 h-3.5 text-teal-600 shrink-0" /> Add, edit, import & manage products</li>
                <li className="flex items-center gap-1.5"><CheckCircle className="w-3.5 h-3.5 text-teal-600 shrink-0" /> Toggle Paid/Pending & manage receipts</li>
              </ul>
            </div>

            <div className="p-6 rounded-2xl border border-slate-200 bg-slate-50 shadow-soft space-y-3">
              <div className="flex items-center justify-between">
                <span className="px-3 py-1 rounded-full bg-slate-800 text-white text-[11px] font-bold">Employee</span>
                <ReceiptIcon className="w-5 h-5 text-slate-700" />
              </div>
              <h4 className="text-lg font-bold text-slate-900">Fast Billing & Stock Updates</h4>
              <p className="text-xs text-slate-600 leading-relaxed">
                Built for counter staff: create smart receipts, register customers, and update stock quantities without risking accidental deletions or price edits.
              </p>
              <ul className="text-xs text-slate-700 space-y-1.5 pt-1">
                <li className="flex items-center gap-1.5"><CheckCircle className="w-3.5 h-3.5 text-slate-600 shrink-0" /> Create receipts & update product stock</li>
                <li className="flex items-center gap-1.5"><CheckCircle className="w-3.5 h-3.5 text-slate-600 shrink-0" /> Protected against record deletions & settings</li>
              </ul>
            </div>
          </div>

          {/* 3 Collaboration & Sync Highlights */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-left">
            <div className="p-5 rounded-2xl border border-slate-200 bg-white flex items-start gap-3.5 shadow-xs">
              <div className="w-10 h-10 rounded-xl bg-brand-100 text-brand-900 flex items-center justify-center shrink-0">
                <UserPlus className="w-5 h-5" />
              </div>
              <div>
                <h5 className="font-bold text-sm text-slate-900">Email-Verified Invite Links</h5>
                <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                  Add staff during registration or from Settings. Each invite generates a secure <code className="font-mono text-brand-800">/join</code> link with email verification.
                </p>
              </div>
            </div>

            <div className="p-5 rounded-2xl border border-slate-200 bg-white flex items-start gap-3.5 shadow-xs">
              <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-900 flex items-center justify-center shrink-0">
                <Activity className="w-5 h-5" />
              </div>
              <div>
                <h5 className="font-bold text-sm text-slate-900">Live Workspace Activity Log</h5>
                <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                  Owners see a real-time audit feed of receipts created, stock adjusted, customers updated, and team invites with timestamps.
                </p>
              </div>
            </div>

            <div className="p-5 rounded-2xl border border-slate-200 bg-white flex items-start gap-3.5 shadow-xs">
              <div className="w-10 h-10 rounded-xl bg-indigo-100 text-indigo-900 flex items-center justify-center shrink-0">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div>
                <h5 className="font-bold text-sm text-slate-900">Offline Queue & Cloud Rules</h5>
                <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                  Changes queue safely on-device if offline and auto-sync to Firestore, backed by strict role-enforced Firestore Security Rules.
                </p>
              </div>
            </div>
          </div>

          <div className="mt-10 text-center">
            <Link
              to="/about"
              className="inline-flex items-center gap-2 text-xs font-bold text-brand-800 hover:text-brand-900 underline"
            >
              <span>Learn more about our security architecture and team workflow</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </section>

      {/* Unified Public Footer */}
      <PublicFooter />
    </div>
  );
};
