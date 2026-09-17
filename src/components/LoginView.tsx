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
  ExternalLink,
  Phone,
  KeyRound,
  RotateCcw
} from 'lucide-react';
import { ConfirmationResult } from '../services/firebase';

export const LoginView: React.FC = () => {
  const { 
    users, 
    businesses, 
    loginUser, 
    loginWithGoogle, 
    sendPhoneOtp, 
    confirmPhoneOtp, 
    setIsRegisterModalOpen 
  } = useBusiness();
  const navigate = useNavigate();

  // Mode: 'email' | 'phone'
  const [authMethod, setAuthMethod] = useState<'email' | 'phone'>('email');

  // Email state
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  // Phone SMS state
  const [phoneNumber, setPhoneNumber] = useState('');
  const [otpCode, setOtpCode] = useState('');
  const [confirmationResult, setConfirmationResult] = useState<ConfirmationResult | null>(null);
  const [otpSent, setOtpSent] = useState(false);

  // Common UI state
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  // 1. Email Login
  const handleEmailLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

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

  // 2. Google Login (Continue with Google)
  const handleGoogleLogin = async () => {
    setErrorMsg('');
    setSuccessMsg('');
    setIsLoading(true);
    const res = await loginWithGoogle();
    setIsLoading(false);
    if (res.success) {
      navigate('/app');
    } else {
      setErrorMsg(res.message || 'Google sign-in was not completed.');
    }
  };

  // 3. Phone: Send SMS OTP
  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    if (!phoneNumber.trim()) {
      setErrorMsg('Please enter your phone number with country code (e.g. +923001234567 or +15551234567).');
      return;
    }

    setIsLoading(true);
    const res = await sendPhoneOtp(phoneNumber.trim(), 'recaptcha-container');
    setIsLoading(false);

    if (res.success && res.confirmationResult) {
      setConfirmationResult(res.confirmationResult);
      setOtpSent(true);
      setSuccessMsg(`SMS verification code sent to ${phoneNumber}. Please check your phone.`);
    } else {
      setErrorMsg(res.error || 'Failed to send SMS code. Make sure phone number format is correct (+92... or +1...).');
    }
  };

  // 4. Phone: Confirm OTP
  const handleConfirmOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    if (!otpCode.trim() || !confirmationResult) {
      setErrorMsg('Please enter the 6-digit code received on your phone.');
      return;
    }

    setIsLoading(true);
    const res = await confirmPhoneOtp(confirmationResult, otpCode.trim());
    setIsLoading(false);

    if (res.success) {
      navigate('/app');
    } else {
      setErrorMsg(res.message || 'Invalid verification code. Please try again.');
    }
  };

  // Quick Demo Login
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
      {/* Invisible container for Phone Auth reCAPTCHA */}
      <div id="recaptcha-container"></div>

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
            About Us
          </Link>
          <Link to="/help" className="text-slate-600 hover:text-brand-900 transition-colors hidden sm:block">
            Help Center
          </Link>
          <Link to="/contact" className="text-slate-600 hover:text-brand-900 transition-colors hidden sm:block">
            Contact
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
              Every user has their own private dashboard and secure business data.
            </p>
          </div>

          {/* Google One-Click Button */}
          <button
            type="button"
            onClick={handleGoogleLogin}
            disabled={isLoading}
            className="w-full py-3 px-4 bg-white hover:bg-slate-50 border border-slate-300 hover:border-slate-400 text-slate-700 font-bold rounded-2xl shadow-xs transition-all flex items-center justify-center gap-3 text-xs sm:text-sm cursor-pointer disabled:opacity-60"
          >
            {/* Google SVG Icon */}
            <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24">
              <path
                fill="#4285F4"
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
              />
              <path
                fill="#34A853"
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
              />
              <path
                fill="#FBBC05"
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
              />
              <path
                fill="#EA4335"
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
              />
            </svg>
            <span>Continue with Google</span>
          </button>

          {/* Divider */}
          <div className="relative flex items-center justify-center">
            <div className="border-t border-slate-200 w-full" />
            <span className="bg-white px-3 text-[11px] font-bold text-slate-400 uppercase tracking-wider absolute">
              Or choose method
            </span>
          </div>

          {/* Tabs for Email vs Phone */}
          <div className="flex bg-slate-100 p-1 rounded-2xl">
            <button
              type="button"
              onClick={() => {
                setAuthMethod('email');
                setErrorMsg('');
              }}
              className={`flex-1 py-2 text-xs font-bold rounded-xl transition-all flex items-center justify-center gap-1.5 ${
                authMethod === 'email'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <Mail className="w-3.5 h-3.5" />
              <span>Email & Password</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setAuthMethod('phone');
                setErrorMsg('');
              }}
              className={`flex-1 py-2 text-xs font-bold rounded-xl transition-all flex items-center justify-center gap-1.5 ${
                authMethod === 'phone'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <Phone className="w-3.5 h-3.5" />
              <span>Phone SMS OTP</span>
            </button>
          </div>

          {/* Feedback Alerts */}
          {errorMsg && (
            <div className="p-3.5 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-xl flex items-start gap-2 animate-in fade-in">
              <Info className="w-4 h-4 shrink-0 mt-0.5 text-rose-600" />
              <span>{errorMsg}</span>
            </div>
          )}

          {successMsg && (
            <div className="p-3.5 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs rounded-xl flex items-start gap-2 animate-in fade-in">
              <CheckCircle className="w-4 h-4 shrink-0 mt-0.5 text-emerald-600" />
              <span>{successMsg}</span>
            </div>
          )}

          {/* Form 1: Email / Password */}
          {authMethod === 'email' && (
            <form onSubmit={handleEmailLogin} className="space-y-4">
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
          )}

          {/* Form 2: Phone SMS OTP */}
          {authMethod === 'phone' && (
            <div className="space-y-4">
              {!otpSent ? (
                <form onSubmit={handleSendOtp} className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">
                      Mobile Phone Number (With Country Code)
                    </label>
                    <div className="relative">
                      <Phone className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="tel"
                        value={phoneNumber}
                        onChange={(e) => setPhoneNumber(e.target.value)}
                        placeholder="e.g. +923001234567 or +15551234567"
                        className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 focus:bg-white focus:border-brand-500 focus:ring-2 focus:ring-brand-200 rounded-xl text-xs sm:text-sm text-slate-900 font-medium transition-all outline-hidden"
                        required
                      />
                    </div>
                    <span className="text-[10px] text-slate-400 mt-1 block">
                      Include country code (e.g. +92 for Pakistan, +1 for US/Canada).
                    </span>
                  </div>

                  <button
                    type="submit"
                    disabled={isLoading}
                    className="w-full py-3 bg-brand-900 hover:bg-brand-800 disabled:bg-slate-300 text-white font-bold rounded-xl shadow-soft hover:shadow-premium transition-all text-xs sm:text-sm flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <span>{isLoading ? 'Sending Verification SMS...' : 'Send 6-Digit SMS Code'}</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </form>
              ) : (
                <form onSubmit={handleConfirmOtp} className="space-y-4">
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label className="block text-xs font-bold text-slate-700">
                        Enter 6-Digit SMS Code
                      </label>
                      <button
                        type="button"
                        onClick={() => {
                          setOtpSent(false);
                          setOtpCode('');
                        }}
                        className="text-[11px] text-brand-600 hover:underline flex items-center gap-1"
                      >
                        <RotateCcw className="w-3 h-3" />
                        <span>Change Number</span>
                      </button>
                    </div>
                    <div className="relative">
                      <KeyRound className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        maxLength={6}
                        value={otpCode}
                        onChange={(e) => setOtpCode(e.target.value)}
                        placeholder="123456"
                        className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 focus:bg-white focus:border-brand-500 focus:ring-2 focus:ring-brand-200 rounded-xl text-sm text-slate-900 font-mono tracking-widest transition-all outline-hidden text-center"
                        required
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={isLoading}
                    className="w-full py-3 bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-300 text-white font-bold rounded-xl shadow-soft hover:shadow-premium transition-all text-xs sm:text-sm flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <span>{isLoading ? 'Verifying Code...' : 'Verify Code & Enter Dashboard'}</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </form>
              )}
            </div>
          )}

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
              className="text-xs font-bold text-brand-900 hover:text-brand-700 underline inline-flex items-center gap-1 cursor-pointer"
            >
              <Building2 className="w-3.5 h-3.5 text-brand-500" />
              <span>Create New Independent Business</span>
            </button>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="p-4 text-center text-xs text-slate-400 border-t border-slate-200">
        SmartBiz OS &bull; Engineered by <strong>Tanveer Developer</strong> &bull; Firebase Cloud Firestore Enabled
      </footer>
    </div>
  );
};
