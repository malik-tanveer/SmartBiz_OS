import React, { useState } from 'react';
import { useBusiness } from '../context/BusinessContext';
import { useTheme } from '../context/ThemeContext';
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
  Moon,
  Sun
} from 'lucide-react';

export const LoginView: React.FC = () => {
  const { 
    loginUser, 
    setIsRegisterModalOpen 
  } = useBusiness();
  const { toggleTheme, isDark } = useTheme();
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

    setIsLoading(true);
    const res = await loginUser(email, password);
    setIsLoading(false);
    if (res.success) {
      navigate('/app');
    } else {
      setErrorMsg(res.message || 'Login failed. Please check your credentials.');
    }
  };

  return (
    <div className={`min-h-screen flex flex-col justify-between font-sans transition-colors duration-300 ${isDark ? 'bg-slate-900' : 'bg-slate-50'}`}>
      {/* Top Simple Header */}
      <header className="p-4 sm:p-6 flex items-center justify-between max-w-7xl mx-auto w-full">
        <Link to="/" className="flex items-center gap-3">
          <img 
            src="/brand-logo.jpg" 
            alt="Logo" 
            className={`w-10 h-10 rounded-xl object-contain border shadow-soft ${isDark ? 'border-slate-700' : 'border-slate-200'}`}
          />
          <div>
            <span className={`font-extrabold text-base tracking-tight ${isDark ? 'text-white' : 'text-brand-900'}`}>SmartBiz OS</span>
            <span className={`text-xs block -mt-1 font-medium ${isDark ? 'text-slate-400' : 'text-slate-400'}`}>Business Management</span>
          </div>
        </Link>

        <div className="flex items-center gap-3 text-xs font-semibold">
          {/* Dark/Light Toggle */}
          <button
            type="button"
            onClick={toggleTheme}
            className={`p-2 rounded-xl border transition-all ${isDark ? 'bg-slate-800 border-slate-700 text-yellow-400 hover:bg-slate-700' : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'}`}
            title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
          >
            {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>

          <Link to="/about" className={`hidden sm:block transition-colors ${isDark ? 'text-slate-400 hover:text-white' : 'text-slate-600 hover:text-brand-900'}`}>
            About Us
          </Link>
          <Link to="/help" className={`hidden sm:block transition-colors ${isDark ? 'text-slate-400 hover:text-white' : 'text-slate-600 hover:text-brand-900'}`}>
            Help Center
          </Link>
          <Link to="/contact" className={`hidden sm:block transition-colors ${isDark ? 'text-slate-400 hover:text-white' : 'text-slate-600 hover:text-brand-900'}`}>
            Contact
          </Link>
          <Link to="/" className={`transition-colors ${isDark ? 'text-slate-400 hover:text-white' : 'text-slate-600 hover:text-brand-900'}`}>
            Back to Home
          </Link>
        </div>
      </header>

      {/* Main Login Card Area */}
      <main className="flex-1 flex items-center justify-center p-4 sm:p-6">
        <div className={`w-full max-w-md rounded-3xl border shadow-premium p-6 sm:p-8 space-y-6 transition-colors duration-300 ${isDark ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-200'}`}>
          {/* Header */}
          <div className="text-center space-y-2">
            <div className={`w-12 h-12 rounded-2xl border flex items-center justify-center mx-auto shadow-xs ${isDark ? 'bg-brand-900/50 border-brand-700' : 'bg-brand-50 border-brand-200'}`}>
              <UserCheck className="w-6 h-6 text-brand-500" />
            </div>
            <h1 className={`text-2xl font-extrabold tracking-tight ${isDark ? 'text-white' : 'text-slate-900'}`}>
              Sign In to Your Workspace
            </h1>
            <p className={`text-xs max-w-xs mx-auto ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
              Every user has their own private dashboard and secure business data.
            </p>
          </div>

          {/* Feedback Alerts */}
          {errorMsg && (
            <div className="p-3.5 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-xl flex items-start gap-2 animate-in fade-in dark:bg-rose-900/20 dark:border-rose-800 dark:text-rose-300">
              <Info className="w-4 h-4 shrink-0 mt-0.5 text-rose-600 dark:text-rose-400" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Email / Password Form */}
          <form onSubmit={handleEmailLogin} className="space-y-4">
            <div>
              <label className={`block text-xs font-bold mb-1.5 ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>
                Email Address
              </label>
              <div className="relative">
                <Mail className={`w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 ${isDark ? 'text-slate-500' : 'text-slate-400'}`} />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="e.g. owner@mybusiness.com"
                  className={`w-full pl-10 pr-4 py-2.5 border rounded-xl text-xs sm:text-sm font-medium transition-all outline-hidden ${isDark ? 'bg-slate-700 border-slate-600 text-white placeholder-slate-500 focus:bg-slate-600 focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20' : 'bg-slate-50 border-slate-200 text-slate-900 focus:bg-white focus:border-brand-500 focus:ring-2 focus:ring-brand-200'}`}
                  required
                />
              </div>
            </div>

            <div>
              <label className={`block text-xs font-bold mb-1.5 ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>
                Password
              </label>
              <div className="relative">
                <Lock className={`w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 ${isDark ? 'text-slate-500' : 'text-slate-400'}`} />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className={`w-full pl-10 pr-10 py-2.5 border rounded-xl text-xs sm:text-sm font-medium transition-all outline-hidden ${isDark ? 'bg-slate-700 border-slate-600 text-white placeholder-slate-500 focus:bg-slate-600 focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20' : 'bg-slate-50 border-slate-200 text-slate-900 focus:bg-white focus:border-brand-500 focus:ring-2 focus:ring-brand-200'}`}
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className={`absolute right-3 top-1/2 -translate-y-1/2 ${isDark ? 'text-slate-400 hover:text-slate-200' : 'text-slate-400 hover:text-slate-600'}`}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-3 bg-brand-900 hover:bg-brand-800 disabled:bg-slate-300 text-white font-bold rounded-xl shadow-soft hover:shadow-premium transition-all text-xs sm:text-sm flex items-center justify-center gap-2 cursor-pointer dark:disabled:bg-slate-600"
            >
              <span>{isLoading ? 'Accessing Workspace...' : 'Log In to My Dashboard'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          {/* Register Callout */}
          <div className={`p-4 rounded-2xl border text-center space-y-2 ${isDark ? 'bg-slate-700/50 border-slate-600' : 'bg-slate-50 border-slate-200'}`}>
            <p className={`text-xs ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
              New business owner? Register your business in 60 seconds:
            </p>
            <button
              type="button"
              onClick={() => setIsRegisterModalOpen(true)}
              className="text-xs font-bold text-brand-500 hover:text-brand-400 underline inline-flex items-center gap-1 cursor-pointer"
            >
              <Building2 className="w-3.5 h-3.5" />
              <span>Create New Independent Business</span>
            </button>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className={`p-4 text-center text-xs border-t ${isDark ? 'text-slate-500 border-slate-800' : 'text-slate-400 border-slate-200'}`}>
        SmartBiz OS &bull; Engineered by <strong>Tanveer</strong> &bull; Firebase Cloud Firestore Enabled
      </footer>
    </div>
  );
};
