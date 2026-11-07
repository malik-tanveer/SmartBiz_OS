import React, { useState } from 'react';
import { useBusiness } from '../context/BusinessContext';
import { Link, useNavigate } from 'react-router-dom';
import { 
  Building2, 
  Lock, 
  Mail, 
  ArrowRight, 
  Sparkles, 
  CheckCircle, 
  UserCheck, 
  ShieldCheck, 
  Info, 
  Eye, 
  EyeOff,
  User,
  ExternalLink
} from 'lucide-react';

export const LoginView: React.FC = () => {
  const { users, businesses, loginUser, setIsRegisterModalOpen } = useBusiness();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (!email.trim()) {
      setErrorMsg('Please enter your registered email address.');
      return;
    }

    setIsLoading(true);

    const res = await loginUser(email, password);
    setIsLoading(false);
    if (res.success) {
      navigate('/app');
    } else {
      setErrorMsg(res.message || 'Login failed. Please check your credentials.');
    }
  };

  const handleQuickLogin = async (userEmail: string, userPass?: string) => {
    setEmail(userEmail);
    setPassword(userPass || 'password123');
    setErrorMsg('');
    setIsLoading(true);
    const res = await loginUser(userEmail, userPass || 'password123');
    setIsLoading(false);
    if (res.success) {
      navigate('/app');
    } else {
      setErrorMsg(res.message || 'Quick login failed.');
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-between font-sans">
      {/* Top Simple Header */}
      <header className="p-4 sm:p-6 flex items-center justify-between max-w-7xl mx-auto w-full">
        <Link to="/" className="flex items-center gap-3">
          <img 
            src="/brand-logo.jpg" 
            alt="Logo" 
            className="w-10 h-10 rounded-xl object-contain border border-slate-200 shadow-soft"
          />
          <div>
            <span className="font-extrabold text-base text-brand-900 tracking-tight">SmartBiz OS</span>
            <span className="text-xs text-slate-400 block -mt-1 font-medium">Business Management</span>
          </div>
        </Link>

        <div className="flex items-center gap-4 text-xs font-semibold">
          <Link to="/about" className="text-slate-600 hover:text-brand-900 transition-colors hidden sm:block">
            Hamare Baare Mein &bull; Tanveer Developer
          </Link>
          <Link to="/" className="text-slate-600 hover:text-brand-900 transition-colors">
            Back to Home
          </Link>
        </div>
      </header>

      {/* Main Login Card Area */}
      <main className="flex-1 flex items-center justify-center p-4 sm:p-6">
        <div className="w-full max-w-md bg-white rounded-3xl border border-slate-200 shadow-premium p-6 sm:p-8 space-y-6">
          {/* Header */}
          <div className="text-center space-y-2">
            <div className="w-12 h-12 rounded-2xl bg-brand-50 border border-brand-200 text-brand-900 flex items-center justify-center mx-auto shadow-xs">
              <UserCheck className="w-6 h-6 text-brand-500" />
            </div>
            <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
              Sign In to Your Workspace
            </h1>
            <p className="text-xs text-slate-500 max-w-xs mx-auto">
              Har user ka apna independent dashboard aur personal business data secure hota hai.
            </p>
          </div>

          {/* Error Notice */}
          {errorMsg && (
            <div className="p-3.5 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-xl flex items-start gap-2 animate-in fade-in">
              <Info className="w-4 h-4 shrink-0 mt-0.5 text-rose-600" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleLoginSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Owner Email Address
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="e.g. tanveer.dev@smartbiz.com"
                  className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 focus:bg-white focus:border-brand-500 focus:ring-2 focus:ring-brand-200 rounded-xl text-xs sm:text-sm text-slate-900 font-medium transition-all outline-hidden"
                  required
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-xs font-bold text-slate-700">
                  Password
                </label>
                <span className="text-[11px] text-slate-400">Default: password123</span>
              </div>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full pl-10 pr-10 py-2.5 bg-slate-50 border border-slate-200 focus:bg-white focus:border-brand-500 focus:ring-2 focus:ring-brand-200 rounded-xl text-xs sm:text-sm text-slate-900 font-medium transition-all outline-hidden"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-3 bg-brand-900 hover:bg-brand-800 disabled:bg-slate-300 text-white font-bold rounded-xl shadow-soft hover:shadow-premium transition-all text-xs sm:text-sm flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>{isLoading ? 'Accessing Workspace...' : 'Log In to My Dashboard'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          {/* Quick 1-Click Demo Accounts */}
          <div className="pt-4 border-t border-slate-100">
            <div className="flex items-center justify-between mb-2.5">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Quick 1-Click Logins
              </span>
              <span className="text-[10px] text-brand-600 font-semibold">Demo Workspaces</span>
            </div>

            <div className="space-y-2">
              {users.map((usr) => {
                const userBiz = businesses.find(b => b.id === usr.businessId);
                const isTanveer = usr.email.includes('tanveer');
                return (
                  <button
                    key={usr.id}
                    type="button"
                    onClick={() => handleQuickLogin(usr.email, usr.password)}
                    className="w-full p-2.5 rounded-xl border border-slate-200 hover:border-brand-400 hover:bg-brand-50/50 transition-all text-left flex items-center justify-between group"
                  >
                    <div className="flex items-center gap-2.5 truncate">
                      <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold shrink-0 ${
                        isTanveer ? 'bg-brand-900 text-white' : 'bg-slate-200 text-slate-700'
                      }`}>
                        {isTanveer ? 'TD' : usr.fullName.charAt(0)}
                      </div>
                      <div className="truncate">
                        <div className="flex items-center gap-1.5">
                          <span className="text-xs font-bold text-slate-900 truncate">{usr.fullName}</span>
                          {isTanveer && (
                            <span className="text-[9px] bg-brand-100 text-brand-900 font-bold px-1.5 py-0.2 rounded">
                              Creator
                            </span>
                          )}
                        </div>
                        <span className="text-[10px] text-slate-400 block truncate">
                          {userBiz?.name || 'Workspace'} &bull; {usr.email}
                        </span>
                      </div>
                    </div>
                    <span className="text-xs text-brand-600 font-bold group-hover:translate-x-0.5 transition-transform shrink-0">
                      Login &rarr;
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Register Callout */}
          <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 text-center space-y-2">
            <p className="text-xs text-slate-600">
              New business owner? Register your business in 60 seconds:
            </p>
            <button
              type="button"
              onClick={() => setIsRegisterModalOpen(true)}
              className="text-xs font-bold text-brand-900 hover:text-brand-700 underline inline-flex items-center gap-1"
            >
              <Building2 className="w-3.5 h-3.5 text-brand-500" />
              <span>Create New Independent Business</span>
            </button>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="p-4 text-center text-xs text-slate-400 border-t border-slate-200">
        SmartBiz OS &bull; Engineered by <strong>Tanveer Developer</strong> &bull; Multi-Tenant Isolated Architecture
      </footer>
    </div>
  );
};
