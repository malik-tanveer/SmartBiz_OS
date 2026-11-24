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
    <footer className="bg-slate-950 text-slate-400 border-t border-slate-900 text-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 pb-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10">
          
          {/* Brand Info & Vision */}
          <div className="lg:col-span-5 space-y-4">
            <Link to="/" className="flex items-center gap-3">
              <img 
                src="/brand-logo.jpg" 
                alt="SmartBiz OS" 
                className="w-10 h-10 rounded-xl object-contain border border-white/20 shadow-soft"
              />
              <div>
                <span className="font-extrabold text-base text-white tracking-tight">SmartBiz OS</span>
                <span className="text-[10px] text-brand-300 block font-medium">Digital Business Operating System</span>
              </div>
            </Link>

            <p className="text-xs text-slate-400 leading-relaxed max-w-sm">
              A modern, high-performance SaaS platform empowering small and medium enterprises, shops, pharmacies, restaurants, boutiques, and freelancers to manage inventory, customers, and branded smart receipts with institutional security.
            </p>

            <div className="pt-2 flex flex-col space-y-2 text-xs">
              <div className="flex items-center gap-2 text-slate-300">
                <Code2 className="w-4 h-4 text-brand-400 shrink-0" />
                <span>Created & Architected by <strong>Tanveer</strong></span>
              </div>
              <a
                href="mailto:mtanveerdev.33@gmail.com"
                className="flex items-center gap-2 text-slate-400 hover:text-white transition-colors"
              >
                <Mail className="w-4 h-4 text-brand-400 shrink-0" />
                <span className="font-mono">mtanveerdev.33@gmail.com</span>
              </a>
              <a
                href="https://smartbiz-os-92c8b.web.app/"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 text-slate-400 hover:text-white transition-colors"
              >
                <Globe className="w-4 h-4 text-brand-400 shrink-0" />
                <span className="font-mono">smartbiz-os-92c8b.web.app</span>
              </a>
            </div>
          </div>

          {/* Quick Navigation */}
          <div className="lg:col-span-2 space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-white">Platform</h4>
            <ul className="space-y-2 text-xs">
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
              <li>
                <button
                  onClick={() => setIsRegisterModalOpen(true)}
                  className="hover:text-brand-300 transition-colors cursor-pointer text-left font-semibold text-brand-400"
                >
                  Register Business
                </button>
              </li>
            </ul>
          </div>

          {/* Capabilities */}
          <div className="lg:col-span-2 space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-white">Features</h4>
            <ul className="space-y-2 text-xs text-slate-400">
              <li>Smart Receipt Builder</li>
              <li>80mm Thermal POS Print</li>
              <li>WhatsApp PDF Sharing</li>
              <li>Customer CRM & Balance Due</li>
              <li>Real-Time Inventory Alerts</li>
              <li>15+ Business Sectors</li>
            </ul>
          </div>

          {/* Legal & Compliance */}
          <div className="lg:col-span-3 space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-white">Legal & Privacy</h4>
            <ul className="space-y-2 text-xs">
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
              <li className="pt-2 text-[11px] text-slate-400 leading-normal">
                Strict multi-tenant workspace isolation. Your products, customers, and financials are confidential and never shared.
              </li>
            </ul>
          </div>

        </div>

        {/* Bottom Bar */}
        <div className="mt-12 pt-8 border-t border-slate-900 flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] text-slate-500">
          <div>
            &copy; 2026 SmartBiz OS. All rights reserved. Built & Architected by <strong>Tanveer</strong>.
          </div>
          <div className="flex items-center gap-6">
            <Link to="/privacy" className="hover:text-slate-300 transition-colors">Privacy Policy</Link>
            <span>&bull;</span>
            <Link to="/terms" className="hover:text-slate-300 transition-colors">Terms of Service</Link>
            <span>&bull;</span>
            <Link to="/help" className="hover:text-slate-300 transition-colors">Documentation</Link>
          </div>
        </div>
      </div>
    </footer>
  );
};
