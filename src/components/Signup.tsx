import React, { useState } from 'react';
import { useBusiness } from '../context/BusinessContext';
import {
  Building2,
  Lock,
  Mail,
  ArrowRight,
  UserPlus,
  Info,
  Eye,
  EyeOff,
} from 'lucide-react';
import { PublicNavbar } from './PublicNavbar';
import { PublicFooter } from './PublicFooter';

export const Signup: React.FC = () => {
  const {
    registerUser, // Expected to be provided by BusinessContext
    setIsRegisterModalOpen
  } = useBusiness() as any;

  // Form states
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  // UI states
  const [errorMsg, setErrorMsg] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  // Signup Handler
  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (!email.trim()) {
      setErrorMsg('Please enter your email address.');
      return;
    }
    if (!password.trim() || password.length < 6) {
      setErrorMsg('Password must be at least 6 characters long.');
      return;
    }
    if (password !== confirmPassword) {
      setErrorMsg('Passwords do not match.');
      return;
    }

    setIsLoading(true);
    // Register the account if the context provides the registration function.
    const res = registerUser ? await registerUser(email, password) : { success: true };
    setIsLoading(false);

    if (res.success) {
      // After signup, open the business registration modal.
      setIsRegisterModalOpen(true);
    } else {
      setErrorMsg(res.message || 'Registration failed. Please try again.');
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
      <PublicNavbar />

      {/* Main Signup Card Area */}
      <main className="flex-1 flex items-center justify-center p-4 sm:p-6 bg-gradient-to-b from-white to-brand-50/40">
        <div className="w-full max-w-md rounded-3xl border border-slate-200 bg-white shadow-premium p-6 sm:p-8 space-y-6 transition-colors duration-300">
          {/* Header */}
          <div className="text-center space-y-2">
            <div className="w-12 h-12 rounded-2xl border border-slate-100 bg-slate-50 flex items-center justify-center mx-auto shadow-xs">
              <UserPlus className="w-6 h-6 text-brand-500" />
            </div>
            <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">
              Create Your Account
            </h1>
            <p className="text-xs max-w-xs mx-auto text-slate-500">
              Set up your credentials to get started with your private dashboard.
            </p>
          </div>

          {/* Feedback Alerts */}
          {errorMsg && (
            <div className="p-3.5 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-xl flex items-start gap-2 animate-in fade-in">
              <Info className="w-4 h-4 shrink-0 mt-0.5 text-rose-600" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Signup Form */}
          <form onSubmit={handleSignup} className="space-y-4">
            <div>
              <label className="block text-xs font-bold mb-1.5 text-slate-700">
                Email Address
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="e.g. owner@mybusiness.com"
                  className="w-full pl-10 pr-4 py-2.5 border border-slate-200 rounded-xl text-xs sm:text-sm font-medium transition-all outline-hidden focus:border-brand-500"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold mb-1.5 text-slate-700">
                Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="At least 6 characters"
                  className="w-full pl-10 pr-10 py-2.5 border border-slate-200 rounded-xl text-xs sm:text-sm font-medium transition-all outline-hidden focus:border-brand-500"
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

            <div>
              <label className="block text-xs font-bold mb-1.5 text-slate-700">
                Confirm Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter your password"
                  className="w-full pl-10 pr-10 py-2.5 border border-slate-200 rounded-xl text-xs sm:text-sm font-medium transition-all outline-hidden focus:border-brand-500"
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-3 bg-brand-900 hover:bg-brand-800 disabled:bg-slate-300 text-white font-bold rounded-xl shadow-soft hover:shadow-premium transition-all text-xs sm:text-sm flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>{isLoading ? 'Creating Account...' : 'Sign Up & Continue'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          {/* Business registration option */}
          <div className="p-4 rounded-2xl border border-slate-200 bg-slate-50 text-center space-y-1">
            <p className="text-xs text-slate-600">
              New business owner?
            </p>
            <button
              type="button"
              onClick={() => setIsRegisterModalOpen(true)}
              className="text-xs font-bold text-brand-600 hover:text-brand-500 underline inline-flex items-center gap-1 cursor-pointer"
            >
              <Building2 className="w-3.5 h-3.5" />
              <span>Create New Independent Business</span>
            </button>
          </div>
        </div>
      </main>

      <PublicFooter />
    </div>
  );
};
