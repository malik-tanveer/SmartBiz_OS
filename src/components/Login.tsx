import React, { useState } from 'react';
import { useBusiness } from '../context/BusinessContext';
import { Link, useNavigate } from 'react-router-dom';
import {
  Building2,
  Lock,
  Mail,
  ArrowRight,
  UserCheck,
  Info,
  Eye,
  EyeOff,
  ArrowLeft,
  Loader2
} from 'lucide-react';

export const Login: React.FC = () => {
  const {
    loginUser,
    setIsRegisterModalOpen
  } = useBusiness();
  const navigate = useNavigate();

  // Email state
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  // Common UI state
  const [errorMsg, setErrorMsg] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  // Email Login
  const handleEmailLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (!email.trim()) {
      setErrorMsg('Please enter your registered email address.');
      return;
    }
    if (!password.trim()) {
      setErrorMsg('Please enter your password.');
      return;
    }

    try {
      setIsLoading(true);
      const res = await loginUser(email.trim(), password);
      if (res.success) {
        navigate('/app', { replace: true });
      } else {
        setErrorMsg(res.message || 'Login failed. Please check your credentials.');
      }
    } catch (err) {
      setErrorMsg('Something went wrong. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
      {/* Minimal Top Bar (No PublicNavbar) */}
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
          to="/"
          className="text-xs font-bold text-slate-600 hover:text-brand-900 inline-flex items-center gap-1.5 transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Home</span>
        </Link>
      </header>

      {/* Main Login Card Area */}
      <main className="flex-1 flex items-center justify-center p-4 sm:p-6 bg-gradient-to-b from-slate-50 to-brand-50/40">
        <div className="w-full max-w-md rounded-3xl border border-slate-200 bg-white shadow-premium p-6 sm:p-8 space-y-6">
          {/* Header */}
          <div className="text-center space-y-2">
            <div className="w-12 h-12 rounded-2xl border border-brand-100 bg-brand-50 flex items-center justify-center mx-auto shadow-xs">
              <UserCheck className="w-6 h-6 text-brand-600" />
            </div>
            <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">
              Sign In to Your Workspace
            </h1>
            <p className="text-xs max-w-xs mx-auto text-slate-500">
              Sign in to load the workspace associated with your account. Cloud access follows your Firebase project's Firestore Security Rules.
            </p>
          </div>

          {/* Feedback Alerts */}
          {errorMsg && (
            <div role="alert" aria-live="assertive" className="p-3.5 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-xl flex items-start gap-2 animate-in fade-in">
              <Info className="w-4 h-4 shrink-0 mt-0.5 text-rose-600" />
              <span>{errorMsg}</span>
            </div>
          )}
          {isLoading && <p role="status" aria-live="polite" className="text-center text-xs font-semibold text-brand-700">Checking your account and loading its workspace…</p>}

          {/* Email / Password Form */}
          <form onSubmit={handleEmailLogin} className="space-y-4">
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
                  placeholder="Enter your password"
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

            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-3 bg-brand-900 hover:bg-brand-800 disabled:bg-slate-300 text-white font-bold rounded-xl shadow-soft hover:shadow-premium transition-all text-xs sm:text-sm flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>{isLoading ? 'Accessing Workspace...' : 'Log In to My Dashboard'}</span>
              {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <ArrowRight className="w-4 h-4" />}
            </button>
          </form>

          {/* Bottom Actions for New Users */}
          <div className="space-y-3 pt-2">
            {/* 1. Don't have an account? Go to Signup Page */}
            <div className="p-4 rounded-2xl border border-slate-200 bg-slate-50 text-center space-y-1">
              <p className="text-xs text-slate-600">
                Don't have an account yet?
              </p>
              <Link
                to="/signup"
                className="text-xs font-bold text-brand-600 hover:text-brand-500 underline inline-flex items-center gap-1 cursor-pointer"
              >
                <span>Sign up for a new account</span>
              </Link>
            </div>

            {/* 2. Direct Business Registration Modal Option */}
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
