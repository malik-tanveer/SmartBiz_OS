import React from 'react';
import { Link } from 'react-router-dom';
import { useBusiness } from '../context/BusinessContext';
import {
  ShieldCheck,
  Code2,
  Mail,
  Globe
} from 'lucide-react';

export const PublicFooter: React.FC = () => {
  const { setIsRegisterModalOpen } = useBusiness();

  return (
    <footer className="bg-slate-950 text-slate-400 border-t border-slate-800 text-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-8">
        <div className="mb-12 rounded-2xl border border-slate-800 bg-gradient-to-r from-slate-900 to-slate-900/50 p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-5">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-brand-300">One workspace for your business</p>
            <h2 className="mt-2 text-xl sm:text-2xl font-bold text-white">Spend less time managing. Focus more on growing.</h2>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-400">Organize products, customers, sales, and receipts with tools built for day-to-day business operations.</p>
          </div>
          <button
            onClick={() => setIsRegisterModalOpen(true)}
            className="shrink-0 rounded-lg bg-brand-500 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-brand-400 focus:outline-none focus:ring-2 focus:ring-brand-300 focus:ring-offset-2 focus:ring-offset-slate-900"
          >
            Get started
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-9 lg:gap-8">
          {/* Brand Info & Contact */}
          <div className="lg:col-span-4 space-y-4">
            <Link to="/" className="flex items-center gap-3">
              <img
                src="/brand-logo.jpg" 
                alt="SmartBiz OS" 
                className="w-11 h-11 rounded-xl object-contain border border-white/20 shadow-soft"
              />
              <div>
                <span className="font-extrabold text-lg text-white tracking-tight">SmartBiz OS</span>
                <span className="text-xs text-brand-300 block font-medium">Digital Business Operating System</span>
              </div>
            </Link>

            <p className="text-sm text-slate-400 leading-relaxed max-w-sm">
              A practical workspace for small and medium businesses. Manage inventory, customer records, sales, and branded receipts in one place.
            </p>

            <div className="pt-1 flex flex-col space-y-3 text-sm">
              <div className="flex items-center gap-2 text-slate-300">
                <Code2 className="w-4 h-4 text-brand-400 shrink-0" />
                <span>Created & Architected by <strong>Tanveer</strong></span>
              </div>
              <a
                href="mailto:mtanveerdev.33@gmail.com"
                className="flex items-center gap-2 text-slate-400 hover:text-white transition-colors"
              >
                <Mail className="w-4 h-4 text-brand-400 shrink-0" />
                <span>Contact support: <span className="font-mono">mtanveerdev.33@gmail.com</span></span>
              </a>
              <a
                href="https://tanveer-49ddc.web.app/"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 text-slate-400 hover:text-white transition-colors"
              >
                <Globe className="w-4 h-4 text-brand-400 shrink-0" />
                <span>Visit Tanveer Portfolio</span>
              </a>
            </div>
          </div>

          {/* Quick Navigation */}
          <div className="lg:col-span-2 space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-white">Explore</h3>
            <ul className="space-y-3 text-sm">
              <li>
                <Link to="/" className="hover:text-white transition-colors">Home</Link>
              </li>
              <li>
                <Link to="/about" className="hover:text-white transition-colors">About Us</Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-white transition-colors">Contact</Link>
              </li>
              <li>
                <Link to="/help" className="hover:text-white transition-colors">Help & Docs</Link>
              </li>
              <li>
                <Link to="/login" className="hover:text-white transition-colors">Sign In to Dashboard</Link>
              </li>
            </ul>
          </div>

          {/* Capabilities */}
          <div className="lg:col-span-3 space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-white">What you can do</h3>
            <ul className="space-y-3 text-sm text-slate-400">
              <li><span className="text-slate-200">Sales & receipts</span><span className="block text-xs mt-1">Create branded receipts and print for 80mm thermal POS.</span></li>
              <li><span className="text-slate-200">Customer records</span><span className="block text-xs mt-1">Keep customer details and balance-due information organized.</span></li>
              <li><span className="text-slate-200">Inventory</span><span className="block text-xs mt-1">Track products and get notified when stock needs attention.</span></li>
              <li><span className="text-slate-200">Receipt sharing</span><span className="block text-xs mt-1">Share receipt PDFs with customers through WhatsApp.</span></li>
            </ul>
          </div>

          {/* Legal & Compliance */}
          <div className="lg:col-span-3 space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-white">Legal & privacy</h3>
            <ul className="space-y-3 text-sm">
              <li>
                <Link to="/privacy" className="hover:text-white transition-colors text-slate-300 font-medium flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-brand-400" />
                  <span>Privacy Policy</span>
                </Link>
              </li>
              <li>
                <Link to="/terms" className="hover:text-white transition-colors text-slate-300 font-medium">
                  Terms & Conditions
                </Link>
              </li>
              <li className="pt-1 text-xs text-slate-400 leading-relaxed">
                Each business uses its own workspace for managing its products, customers, and sales information. Read our privacy policy to learn more.
              </li>
            </ul>
          </div>

        </div>

        {/* Bottom Bar */}
        <div className="mt-10 pt-6 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <div className="text-center sm:text-left">
            &copy; {new Date().getFullYear()} SmartBiz OS. All rights reserved. Built & Architected by <strong className="text-slate-300">Tanveer</strong>.
          </div>
          <nav aria-label="Footer legal links" className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2">
            <Link to="/privacy" className="hover:text-slate-300 transition-colors">Privacy Policy</Link>
            <span aria-hidden="true">&bull;</span>
            <Link to="/terms" className="hover:text-slate-300 transition-colors">Terms of Service</Link>
            <span aria-hidden="true">&bull;</span>
            <Link to="/help" className="hover:text-slate-300 transition-colors">Documentation</Link>
          </nav>
        </div>
      </div>
    </footer>
  );
};
