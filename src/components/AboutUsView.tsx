import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useBusiness } from '../context/BusinessContext';
import { 
  Building2, 
  Receipt as ReceiptIcon, 
  Package, 
  Users, 
  BarChart3, 
  Code2, 
  Sparkles, 
  CheckCircle2, 
  ArrowRight, 
  Database, 
  UserCheck,
  Check,
} from 'lucide-react';

export const AboutUsView: React.FC = () => {
  const { setIsRegisterModalOpen, loginUser } = useBusiness();
  const navigate = useNavigate();

  const handleDemoLogin = () => {
    loginUser('tanveer.dev@smartbiz.com', 'password123');
    navigate('/app');
  };

  const techStack = [
    { name: 'React 19 & TypeScript', desc: 'Type-safe enterprise front-end with zero-latency reactive state.' },
    { name: 'Google Cloud Firestore', desc: 'NoSQL cloud database with real-time multi-device synchronization.' },
    { name: 'jsPDF & HTML2Canvas', desc: 'Client-side vector & raster PDF rendering for zero-server latency.' },
    { name: '80mm Thermal Engine', desc: 'Native browser printing support for standard retail POS hardware.' },
    { name: 'Tailwind CSS System', desc: 'Custom enterprise palette (#0B2E33, #4F7C82, #93B1B5, #B8E3E9).' },
    { name: 'Multi-Tenant Isolation', desc: 'Strict workspace segregation ensuring private business confidentiality.' },
  ];

 const solvedProblems = [
  {
    problem: 'Scattered Paper Receipts & Faded Thermal Paper',
    solution: 'All your business receipts are securely saved in the cloud, so there is no need to worry about losing them. Easily access, search, and manage your receipts anytime by receipt number, customer, or date.'
  },
  {
    problem: 'Surprise Stockouts & Blind Inventory',
    solution: 'Keep your inventory under control with automatic stock updates after confirmed receipts, configurable low-stock alerts, and clear inventory status indicators.'
  },
  {
    problem: 'Lost Customer Records & Untracked Balances',
    solution: 'All customer information and transaction records stay organized in one place. Easily manage customer details, purchase history, lifetime spending, and outstanding balances.'
  },
  {
    problem: 'Generic, Unprofessional Receipts',
    solution: 'Create professional receipts using 5 customizable templates (Modern, Corporate, Thermal POS 80mm, Boutique, Blueprint), with your own business logo, branding colors, and terms.'
  },
  {
    problem: 'Costly POS Hardware & Monthly Subscriptions',
    solution: 'Manage your business from any mobile phone, tablet, laptop, or desktop without depending on specialized POS hardware.'
  },
  {
    problem: 'Data Leaks Across Multiple Businesses',
    solution: 'Your business data stays private in your own dedicated workspace. Everything you manage is securely stored in the cloud, so you can access and manage your business records whenever you need them, without worrying about losing your work.'
  }
];

  const dailyWorkflow = [
    {
      time: '09:00 AM — Morning Kickoff',
      title: 'Inventory & Alert Review',
      desc: 'Check the real-time dashboard for low-stock warnings, pending customer balances, and recent sales trends.'
    },
    {
      time: '01:30 PM — Peak Sales Rush',
      title: 'Fast Smart Receipt Creation',
      desc: 'Pick saved catalog products or add custom items. Apply discounts, taxes, and auto-generate branded receipts in under 15 seconds.'
    },
    {
      time: '04:00 PM — Customer Communication',
      title: 'WhatsApp & PDF Sharing',
      desc: 'Send receipts instantly to customer phones via WhatsApp or email with a single click, or print high-speed 80mm thermal slips.'
    },
    {
      time: '08:00 PM — Nightly Financial Reconciliation',
      title: 'Analytics & Revenue Tracking',
      desc: 'Inspect gross revenue, net profit margins, payment method breakdown (Cash, Card, Transfer), and top-selling products.'
    }
  ];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 flex flex-col font-sans">
      {/* Top Navbar */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-3">
            <img 
              src="/brand-logo.jpg" 
              alt="SmartBiz OS" 
              className="h-11 w-11 rounded-xl object-contain shadow-soft border border-slate-100"
            />
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xl font-extrabold tracking-tight text-brand-900">SmartBiz OS</span>
                <span className="px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider bg-brand-100 text-brand-900 rounded-full border border-brand-200">
                  About Us
                </span>
              </div>
              <p className="text-xs text-slate-500 font-medium hidden sm:block">
                Created & Architected by Tanveer Developer
              </p>
            </div>
          </Link>

          <div className="flex items-center gap-3 sm:gap-4">
            <Link
              to="/login"
              className="px-4 py-2 text-xs sm:text-sm font-bold text-slate-700 hover:text-brand-900 hover:bg-slate-100 rounded-xl transition-colors"
            >
              Sign In
            </Link>
            <button
              onClick={() => setIsRegisterModalOpen(true)}
              className="px-4 py-2 sm:px-5 sm:py-2.5 text-xs sm:text-sm font-bold text-white bg-brand-900 hover:bg-brand-800 rounded-xl shadow-soft hover:shadow-premium transition-all flex items-center gap-2"
            >
              <span>Register Business</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden pt-12 pb-16 lg:pt-20 lg:pb-24 bg-gradient-to-b from-white via-slate-50 to-brand-50/30">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-brand-100 border border-brand-200 text-brand-900 text-xs font-bold mb-6">
            <Sparkles className="w-4 h-4 text-brand-500" />
            <span> &bull; The Mission Behind SmartBiz OS</span>
          </div>

          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-slate-900 tracking-tight leading-[1.15] max-w-4xl mx-auto">
            Empowering Modern Businesses With{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-brand-900 via-brand-500 to-teal-600">
              Complete Digital Management
            </span>{' '}
            & Smart Invoicing.
          </h1>

          <p className="mt-6 text-base sm:text-lg text-slate-600 max-w-3xl mx-auto leading-relaxed">
            SmartBiz OS is not just a receipt generator. It is a full-featured digital operating system built to give every shopkeeper, doctor, boutique owner, restaurateur, and freelancer complete autonomy over their products, inventory, customers, and revenue.
          </p>

          {/* Quick CTA actions */}
          <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
            <button
              onClick={() => setIsRegisterModalOpen(true)}
              className="px-7 py-3.5 bg-brand-900 hover:bg-brand-800 text-white font-bold rounded-xl shadow-premium hover:scale-[1.02] transition-all flex items-center gap-2 text-sm"
            >
              <Building2 className="w-4 h-4 text-brand-200" />
              <span>Create Your Own Business Workspace</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <button
              onClick={handleDemoLogin}
              className="px-6 py-3.5 bg-white hover:bg-slate-50 text-slate-800 font-bold rounded-xl border border-slate-300 shadow-soft transition-all flex items-center gap-2 text-sm"
            >
              <UserCheck className="w-4 h-4 text-brand-500" />
              <span>Explore Tanveer Developer Workspace</span>
            </button>
          </div>
        </div>
      </section>

      {/* MEET THE DEVELOPER: TANVEER DEVELOPER */}
      <section className="py-16 bg-white border-y border-slate-200 relative">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="p-8 sm:p-12 bg-gradient-to-br from-brand-900 via-brand-900 to-slate-900 rounded-3xl text-white shadow-2xl relative overflow-hidden">
            {/* Background Accent Gradients */}
            <div className="absolute top-0 right-0 -mr-20 -mt-20 w-80 h-80 rounded-full bg-brand-500/20 blur-3xl pointer-events-none" />
            <div className="absolute bottom-0 left-0 -ml-20 -mb-20 w-80 h-80 rounded-full bg-teal-500/10 blur-3xl pointer-events-none" />

            <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              {/* Developer Avatar & Credential */}
              <div className="lg:col-span-4 flex flex-col items-center text-center lg:items-start lg:text-left">
                <div className="relative mb-4">
                  <div className="w-28 h-28 sm:w-32 sm:h-32 rounded-2xl bg-gradient-to-tr from-brand-400 to-teal-200 p-1 shadow-xl">
                    <div className="w-full h-full rounded-2xl bg-brand-900 flex items-center justify-center text-brand-200">
                      <Code2 className="w-14 h-14" />
                    </div>
                  </div>
                  <div className="absolute -bottom-2 -right-2 bg-emerald-500 text-white p-1.5 rounded-full shadow-lg border-2 border-brand-900" title="Verified Lead Developer">
                    <Check className="w-4 h-4 stroke-[3]" />
                  </div>
                </div>

                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 text-brand-200 text-xs font-semibold mb-2">
                  <Sparkles className="w-3.5 h-3.5 text-brand-300" />
                  <span>Platform Architect & Creator</span>
                </div>

                <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
                  Tanveer Developer
                </h2>
                <p className="text-brand-200 text-sm font-medium mt-1">
                  Full Stack SaaS Architect & Engineer
                </p>
                <p className="text-slate-300 text-xs mt-0.5">
                  Creator of SmartBiz OS Platform
                </p>

                <div className="mt-5 flex items-center gap-3">
                  <span className="px-3 py-1 rounded-lg bg-white/10 text-xs text-brand-100 font-mono">
                    tanveer.dev@smartbiz.com
                  </span>
                </div>
              </div>

              {/* Developer Story & Rationale */}
              <div className="lg:col-span-8 space-y-4">
                <div className="border-l-4 border-brand-400 pl-4 py-1">
                  <h3 className="text-xl sm:text-2xl font-bold text-white">
                    "Is Ko Tanveer Developer Ne Banaya Hai" — The Vision & Motivation
                  </h3>
                  <p className="text-brand-200 text-xs sm:text-sm mt-1">
                    Bridging traditional business management with institutional cloud intelligence.
                  </p>
                </div>

                <p className="text-slate-200 text-sm sm:text-base leading-relaxed">
                  Hi, I’m <strong>Tanveer Developer</strong>. I designed and engineered <strong>SmartBiz OS</strong> from the ground up because I saw hard-working business owners, pharmacists, restaurant operators, and retail merchants struggling every single day with outdated paper pads, chaotic loose receipts, untracked stock quantities, and clunky, overpriced POS machines.
                </p>

                <p className="text-slate-200 text-sm sm:text-base leading-relaxed">
                  My product philosophy is simple: <strong>Every business owner deserves their own independent, private dashboard</strong>. When you register your business on SmartBiz OS, you receive a dedicated workspace completely isolated from everyone else. Next time you return, you log right into your personal business, your catalog, your customers, and your live revenue analytics.
                </p>

                <div className="pt-2 grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
                  <div className="p-3 bg-white/5 rounded-xl border border-white/10">
                    <span className="block text-2xl font-extrabold text-white">100%</span>
                    <span className="text-[11px] text-brand-200">Private Workspaces</span>
                  </div>
                  <div className="p-3 bg-white/5 rounded-xl border border-white/10">
                    <span className="block text-2xl font-extrabold text-white">15+</span>
                    <span className="text-[11px] text-brand-200">Supported Sectors</span>
                  </div>
                  <div className="p-3 bg-white/5 rounded-xl border border-white/10">
                    <span className="block text-2xl font-extrabold text-white">5</span>
                    <span className="text-[11px] text-brand-200">Receipt Templates</span>
                  </div>
                  <div className="p-3 bg-white/5 rounded-xl border border-white/10">
                    <span className="block text-2xl font-extrabold text-white">0s</span>
                    <span className="text-[11px] text-brand-200">Hardware Setup</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* WHAT IS SMARTBIZ OS? (HUM KYA HAIN) */}
      <section className="py-16 bg-slate-50">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-12">
            <span className="text-xs font-bold uppercase tracking-wider text-brand-600">
              Comprehensive Platform Capabilities
            </span>
            <h2 className="text-3xl font-extrabold text-slate-900 mt-2">
              What Is SmartBiz OS? (Hum Kya Hain?)
            </h2>
            <p className="text-slate-600 text-sm mt-3">
              SmartBiz OS is a unified digital business operating suite. It replaces multiple disjointed software tools with one cohesive, lightning-fast dashboard.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="p-6 bg-white rounded-2xl border border-slate-200 shadow-soft space-y-3">
              <div className="w-12 h-12 rounded-xl bg-brand-50 text-brand-900 flex items-center justify-center font-bold">
                <Building2 className="w-6 h-6 text-brand-600" />
              </div>
              <h3 className="text-lg font-bold text-slate-900">1. Independent Multi-Tenant Dashboards</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Har business owner ka apna alag dashboard hota hai. Your products, stock counts, customers, and invoices remain 100% confidential and secure to your login.
              </p>
            </div>

            <div className="p-6 bg-white rounded-2xl border border-slate-200 shadow-soft space-y-3">
              <div className="w-12 h-12 rounded-xl bg-teal-50 text-teal-900 flex items-center justify-center font-bold">
                <ReceiptIcon className="w-6 h-6 text-teal-600" />
              </div>
              <h3 className="text-lg font-bold text-slate-900">2. Smart Receipts & Live Customizer</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Generate professional PDF receipts or 80mm thermal POS slips in seconds. Customize colors, prefixes, logos, and terms with instantaneous live rendering.
              </p>
            </div>

            <div className="p-6 bg-white rounded-2xl border border-slate-200 shadow-soft space-y-3">
              <div className="w-12 h-12 rounded-xl bg-indigo-50 text-indigo-900 flex items-center justify-center font-bold">
                <Package className="w-6 h-6 text-indigo-600" />
              </div>
              <h3 className="text-lg font-bold text-slate-900">3. Inventory & Service Catalog</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Track physical item stocks, cost vs sale margins, SKU numbers, and service charges. Real-time alerts warn you before products run out of stock.
              </p>
            </div>

            <div className="p-6 bg-white rounded-2xl border border-slate-200 shadow-soft space-y-3">
              <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-900 flex items-center justify-center font-bold">
                <Users className="w-6 h-6 text-emerald-600" />
              </div>
              <h3 className="text-lg font-bold text-slate-900">4. Customer CRM & Purchase History</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Maintain complete customer profiles with phone, address, and purchase volume. View exactly what each customer bought and their outstanding balances.
              </p>
            </div>

            <div className="p-6 bg-white rounded-2xl border border-slate-200 shadow-soft space-y-3">
              <div className="w-12 h-12 rounded-xl bg-amber-50 text-amber-900 flex items-center justify-center font-bold">
                <BarChart3 className="w-6 h-6 text-amber-600" />
              </div>
              <h3 className="text-lg font-bold text-slate-900">5. Real-Time Financial Analytics</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Dynamic revenue graphs, payment method breakdowns (Cash, Credit Card, Bank Transfer, JazzCash/EasyPaisa), and profit margin intelligence.
              </p>
            </div>

            <div className="p-6 bg-white rounded-2xl border border-slate-200 shadow-soft space-y-3">
              <div className="w-12 h-12 rounded-xl bg-rose-50 text-rose-900 flex items-center justify-center font-bold">
                <Database className="w-6 h-6 text-rose-600" />
              </div>
              <h3 className="text-lg font-bold text-slate-900">6. Firebase Cloud Firestore Sync</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Enjoy offline speed with optional Google Firebase Cloud Firestore synchronization. Back up your receipts and access your business anywhere in the world.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* PROBLEMS WE SOLVE */}
      <section className="py-16 bg-white border-y border-slate-200">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-12">
            <span className="text-xs font-bold uppercase tracking-wider text-brand-600">
              Real-World Impact
            </span>
            <h2 className="text-3xl font-extrabold text-slate-900 mt-2">
              Problems We Solve (Hum Kaun Se Masail Hal Karte Hain)
            </h2>
            <p className="text-slate-600 text-sm mt-3">
              Traditional paper bills create headaches, errors, and revenue leakage. Here is how SmartBiz OS transforms daily shopkeeping:
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {solvedProblems.map((item, idx) => (
              <div key={idx} className="p-6 rounded-2xl bg-slate-50 border border-slate-200 hover:border-brand-300 transition-all">
                <div className="flex items-start gap-3">
                  <div className="w-7 h-7 rounded-full bg-rose-100 text-rose-700 flex items-center justify-center text-xs font-bold shrink-0 mt-0.5">
                    ✕
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-slate-900">{item.problem}</h4>
                  </div>
                </div>

                <div className="mt-4 pt-4 border-t border-slate-200 flex items-start gap-3">
                  <div className="w-7 h-7 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center text-xs font-bold shrink-0 mt-0.5">
                    ✓
                  </div>
                  <div>
                    <p className="text-xs text-slate-700 leading-relaxed font-medium">
                      <strong className="text-brand-900 font-bold">SmartBiz OS Solution:</strong> {item.solution}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* DAILY WORKFLOW: HOW BUSINESSES USE IT 24/7 */}
      <section className="py-16 bg-slate-50">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-12">
            <span className="text-xs font-bold uppercase tracking-wider text-brand-600">
              Operational Mastery
            </span>
            <h2 className="text-3xl font-extrabold text-slate-900 mt-2">
              Daily Operations (Subah Se Shaam Tak Business Ka Sath)
            </h2>
            <p className="text-slate-600 text-sm mt-3">
              From the moment you open your doors to your nightly reconciliation, SmartBiz OS keeps your enterprise organized.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {dailyWorkflow.map((step, idx) => (
              <div key={idx} className="p-6 bg-white rounded-2xl border border-slate-200 shadow-soft flex flex-col justify-between">
                <div>
                  <span className="inline-block text-[11px] font-bold text-brand-600 bg-brand-50 px-2.5 py-1 rounded-lg mb-3">
                    {step.time}
                  </span>
                  <h4 className="text-base font-bold text-slate-900 mb-2">{step.title}</h4>
                  <p className="text-xs text-slate-600 leading-relaxed">{step.desc}</p>
                </div>
                <div className="mt-4 pt-4 border-t border-slate-100 flex items-center gap-1.5 text-brand-600 text-xs font-semibold">
                  <CheckCircle2 className="w-4 h-4 text-brand-500" />
                  <span>Step {idx + 1} Automated</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* TECH STACK & ENGINEERING */}
      <section className="py-16 bg-white border-t border-slate-200">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-12">
            <span className="text-xs font-bold uppercase tracking-wider text-brand-600">
              Engineered For Reliability
            </span>
            <h2 className="text-3xl font-extrabold text-slate-900 mt-2">
              Technology Stack Designed by Tanveer Developer
            </h2>
            <p className="text-slate-600 text-sm mt-3">
              Built with industry-standard, future-proof frameworks providing lightning-fast rendering and military-grade stability.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {techStack.map((tech, idx) => (
              <div key={idx} className="p-5 rounded-2xl bg-slate-50 border border-slate-200 hover:border-brand-400 transition-colors">
                <div className="flex items-center gap-2 mb-2">
                  <div className="w-2 h-2 rounded-full bg-brand-500" />
                  <h4 className="text-sm font-bold text-slate-900">{tech.name}</h4>
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">{tech.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FINAL CALL TO ACTION */}
      <section className="py-20 bg-gradient-to-br from-brand-900 via-brand-900 to-slate-900 text-white text-center">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
            Ready to Run Your Business on SmartBiz OS?
          </h2>
          <p className="text-brand-200 text-sm sm:text-base max-w-2xl mx-auto leading-relaxed">
            Join forward-thinking business owners who have eliminated paper chaos. Register your business today or sign in to your existing account.
          </p>

          <div className="pt-4 flex flex-wrap items-center justify-center gap-4">
            <button
              onClick={() => setIsRegisterModalOpen(true)}
              className="px-8 py-3.5 bg-brand-500 hover:bg-brand-400 text-white font-bold rounded-xl shadow-premium transition-all flex items-center gap-2 text-sm"
            >
              <Building2 className="w-4 h-4" />
              <span>Register Your Business Free</span>
              <ArrowRight className="w-4 h-4 ml-1" />
            </button>

            <Link
              to="/login"
              className="px-8 py-3.5 bg-white/10 hover:bg-white/20 text-white font-bold rounded-xl border border-white/20 transition-all flex items-center gap-2 text-sm"
            >
              <UserCheck className="w-4 h-4" />
              <span>Sign In to Existing Workspace</span>
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-slate-900 text-slate-400 py-12 border-t border-slate-800 text-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-3">
            <img src="/brand-logo.jpg" alt="Logo" className="w-8 h-8 rounded-lg object-contain" />
            <div>
              <span className="font-bold text-white text-sm">SmartBiz OS</span>
              <p className="text-[11px] text-slate-500">Engineered by Tanveer Developer &bull; All Rights Reserved 2026</p>
            </div>
          </div>

          <div className="flex items-center gap-6 text-slate-400">
            <Link to="/" className="hover:text-white transition-colors">Home</Link>
            <Link to="/about" className="hover:text-white transition-colors font-bold text-white">About Us</Link>
            <Link to="/login" className="hover:text-white transition-colors">Sign In</Link>
            <button onClick={() => setIsRegisterModalOpen(true)} className="hover:text-white transition-colors">
              Register
            </button>
            <Link to="/app" className="hover:text-white transition-colors">Dashboard</Link>
          </div>
        </div>
      </footer>
    </div>
  );
};
