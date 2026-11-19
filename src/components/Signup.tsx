import React, { useState } from 'react';
import { useBusiness } from '../context/BusinessContext';
import { Link } from 'react-router-dom';
import {
  Building2,
  Lock,
  Mail,
  ArrowRight,
  UserPlus,
  Info,
  Eye,
  EyeOff,
  LogIn
} from 'lucide-react';

export interface SignupCredentials {
  email: string;
  password: string;
}

export const Signup: React.FC<{ onContinueToBusinessSetup: (credentials: SignupCredentials) => void }> = ({ onContinueToBusinessSetup }) => {
  const { setIsRegisterModalOpen } = useBusiness();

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

    try {
      setIsLoading(true);
      onContinueToBusinessSetup({ email: email.trim().toLowerCase(), password });
    } catch (err) {
      setErrorMsg('Something went wrong. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
      {/* Minimal Top Bar with Login Option (No PublicNavbar) */}
      <header className="p-4 sm:p-6 flex items-center justify-between max-w-7xl mx-auto w-full">
        <Link to="/" className="flex items-center gap-3">
          <img
            src="/brand-logo.jpg"
            alt="SmartBiz OS"
            className="w-10 h-10 rounded-xl object-contain border border-slate-200 shadow-soft"
          />
          <div>
            <span className="font-extrabold text-base tracking-tight text-brand-900">SmartBiz OS</span>
            <span className="text-xs block -mt-1 font-medium text-slate-500">Business Management</span>
          </div>
        </Link>

        <Link
          to="/login"
          className="px-4 py-2 rounded-xl bg-white border border-slate-200 text-xs font-bold text-slate-700 hover:text-brand-900 hover:bg-slate-100 inline-flex items-center gap-1.5 shadow-xs transition-all"
        >
          <LogIn className="w-3.5 h-3.5 text-brand-600" />
          <span>Already have an account? Log In</span>
        </Link>
      </header>

      {/* Main Signup Card Area */}
      <main className="flex-1 flex items-center justify-center p-4 sm:p-6 bg-gradient-to-b from-slate-50 to-brand-50/40">
        <div className="w-full max-w-md rounded-3xl border border-slate-200 bg-white shadow-premium p-6 sm:p-8 space-y-6">
          {/* Header */}
          <div className="text-center space-y-2">
            <div className="w-12 h-12 rounded-2xl border border-brand-100 bg-brand-50 flex items-center justify-center mx-auto shadow-xs">
              <UserPlus className="w-6 h-6 text-brand-600" />
            </div>
            <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">
              Create Your Account
            </h1>
      <p className="text-xs max-w-xs mx-auto text-slate-500">
              Enter your credentials, then complete your business profile.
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
                  className="w-full pl-10 pr-4 py-2.5 border border-slate-200 rounded-xl text-xs sm:text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:border-brand-500 focus:ring-2 focus:ring-brand-500/10 transition-all outline-hidden"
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
                  className="w-full pl-10 pr-10 py-2.5 border border-slate-200 rounded-xl text-xs sm:text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:border-brand-500 focus:ring-2 focus:ring-brand-500/10 transition-all outline-hidden"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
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
                  className="w-full pl-10 pr-10 py-2.5 border border-slate-200 rounded-xl text-xs sm:text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:border-brand-500 focus:ring-2 focus:ring-brand-500/10 transition-all outline-hidden"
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

          {/* Bottom Actions */}
          <div className="space-y-3 pt-2">
            {/* 1. Already have an account? Go to Login */}
            <div className="p-4 rounded-2xl border border-slate-200 bg-slate-50 text-center space-y-1">
              <p className="text-xs text-slate-600">
                Already have an account?
              </p>
              <Link
                to="/login"
                className="text-xs font-bold text-brand-600 hover:text-brand-500 underline inline-flex items-center gap-1 cursor-pointer"
              >
                <span>Log In to your existing account</span>
              </Link>
            </div>

            {/* 2. Business Registration Option */}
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
        </div>
      </main>
    </div>
  );
};
