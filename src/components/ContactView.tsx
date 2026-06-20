import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import emailjs from '@emailjs/browser';
import { useBusiness } from '../context/BusinessContext';
import { PublicNavbar } from './PublicNavbar';
import { PublicFooter } from './PublicFooter';
import { 
  Mail, 
  Phone, 
  Send, 
  MessageSquare, 
  CheckCircle2, 
  Clock, 
  ArrowRight, 
  Code2
} from 'lucide-react';

// EmailJS Configuration (Replace with your actual IDs or set in .env)
const EMAILJS_SERVICE_ID = import.meta.env.VITE_EMAILJS_SERVICE_ID || 'YOUR_SERVICE_ID';
const EMAILJS_TEMPLATE_ID = import.meta.env.VITE_EMAILJS_TEMPLATE_ID || 'YOUR_TEMPLATE_ID';
const EMAILJS_PUBLIC_KEY = import.meta.env.VITE_EMAILJS_PUBLIC_KEY || 'YOUR_PUBLIC_KEY';

export const ContactView: React.FC = () => {
  const { addToast } = useBusiness();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [subject, setSubject] = useState('Support / Help');
  const [message, setMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || !email.trim() || !message.trim()) {
      addToast({
        type: 'error',
        title: 'Missing Details',
        message: 'Please fill in your name, email, and message.'
      });
      return;
    }

    setIsSubmitting(true);

    // Template parameters matching your EmailJS template variables
    const templateParams = {
      from_name: fullName,
      from_email: email,
      phone: phone || 'Not provided',
      subject: subject,
      message: message,
      to_email: 'mtanveerdev.33@gmail.com',
    };

    try {
      await emailjs.send(
        EMAILJS_SERVICE_ID,
        EMAILJS_TEMPLATE_ID,
        templateParams,
        {
          publicKey: EMAILJS_PUBLIC_KEY,
        }
      );

      setIsSubmitted(true);
      addToast({
        type: 'success',
        title: 'Message Sent!',
        message: 'Thank you for reaching out. We will get back to you shortly.'
      });
    } catch (error) {
      console.error('EmailJS Error:', error);
      addToast({
        type: 'error',
        title: 'Failed to Send',
        message: 'Something went wrong sending your message. Please try again or email us directly.'
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 flex flex-col font-sans">
      {/* Unified Public Navbar */}
      <PublicNavbar />

      {/* Hero Banner */}
      <section className="relative overflow-hidden pt-12 pb-16 bg-gradient-to-b from-white via-slate-50 to-brand-50/40 text-center">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-brand-100 border border-brand-200 text-brand-900 text-xs font-bold">
            <MessageSquare className="w-4 h-4 text-brand-500" />
            <span>We are here to help your business thrive</span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-extrabold text-slate-900 tracking-tight">
            Contact & Technical Support
          </h1>

          <p className="text-slate-600 text-sm sm:text-base max-w-2xl mx-auto">
            Have a question about receipt templates, thermal printers, Firebase synchronization, or custom features? Reach out directly to Tanveer and our dedicated team.
          </p>
        </div>
      </section>

      {/* Main Section */}
      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 flex-1 w-full">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          
          {/* Left Column: Contact Form */}
          <div className="lg:col-span-7 bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-premium">
            {isSubmitted ? (
              <div className="py-12 text-center space-y-4">
                <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto shadow-sm">
                  <CheckCircle2 className="w-8 h-8" />
                </div>
                <h3 className="text-2xl font-extrabold text-slate-900">Message Received!</h3>
                <p className="text-xs sm:text-sm text-slate-600 max-w-md mx-auto leading-relaxed">
                  Thank you for reaching out, <strong>{fullName}</strong>. Our team has received your message and will reply to <strong>{email}</strong> within 24 business hours.
                </p>
                <div className="pt-4">
                  <button
                    onClick={() => {
                      setIsSubmitted(false);
                      setMessage('');
                    }}
                    className="px-6 py-2.5 bg-brand-900 text-white font-bold rounded-xl text-xs hover:bg-brand-800 transition-colors cursor-pointer"
                  >
                    Send Another Message
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4 text-left">
                <div className="border-b border-slate-100 pb-3 mb-4">
                  <h2 className="text-lg font-bold text-slate-900">Send us a direct message</h2>
                  <p className="text-xs text-slate-500">Fill in the form below and we'll reply promptly.</p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Your Full Name <span className="text-rose-500">*</span>
                    </label>
                    <input 
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="e.g. Tanveer"
                      className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:border-brand-500 focus:ring-2 focus:ring-brand-100 outline-hidden"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Email Address <span className="text-rose-500">*</span>
                    </label>
                    <input 
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="e.g. you@example.com"
                      className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:border-brand-500 focus:ring-2 focus:ring-brand-100 outline-hidden"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Phone Number (Optional)
                    </label>
                    <input 
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+92 300 1234567"
                      className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:border-brand-500 focus:ring-2 focus:ring-brand-100 outline-hidden"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Subject
                    </label>
                    <select
                      value={subject}
                      onChange={(e) => setSubject(e.target.value)}
                      className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:border-brand-500 focus:ring-2 focus:ring-brand-100 outline-hidden bg-white"
                    >
                      <option value="Support / Help">Technical Support & Help</option>
                      <option value="Receipts & Thermal Printers">Receipts & Thermal POS</option>
                      <option value="Firebase Firestore Sync">Firebase Cloud Firestore Setup</option>
                      <option value="Feature Request">Request New Feature</option>
                      <option value="General Inquiry">General Question</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Your Message <span className="text-rose-500">*</span>
                  </label>
                  <textarea 
                    rows={5}
                    required
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Describe how we can help your business operations..."
                    className="w-full p-3 text-xs rounded-xl border border-slate-300 focus:border-brand-500 focus:ring-2 focus:ring-brand-100 outline-hidden"
                  />
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full py-3 bg-brand-900 hover:bg-brand-800 disabled:bg-slate-300 text-white font-bold rounded-xl text-xs sm:text-sm shadow-soft transition-all flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Send className="w-4 h-4" />
                  <span>{isSubmitting ? 'Sending Message...' : 'Send Message'}</span>
                </button>
              </form>
            )}
          </div>

          {/* Right Column: Direct Info Cards */}
          <div className="lg:col-span-5 space-y-6 text-left">
            
            {/* Developer Contact Card */}
            <div className="p-6 bg-gradient-to-br from-brand-900 to-slate-900 text-white rounded-3xl shadow-xl space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-white/10 flex items-center justify-center text-brand-200">
                  <Code2 className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="font-extrabold text-base">Tanveer</h3>
                  <p className="text-xs text-brand-200">Lead Architect & Creator of SmartBiz OS</p>
                </div>
              </div>

              <p className="text-xs text-slate-300 leading-relaxed">
                SmartBiz OS is designed to be frictionless for every merchant. If you run a business or need custom deployment assistance, feel free to reach out directly.
              </p>

              <div className="pt-2 space-y-2.5 text-xs text-slate-200">
                <div className="flex items-center gap-2.5">
                  <Mail className="w-4 h-4 text-brand-400 shrink-0" />
                  <span className="font-mono">mtanveerdev.33@gmail.com</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <Clock className="w-4 h-4 text-brand-400 shrink-0" />
                  <span>Average Response Time: Within 24 Hours</span>
                </div>
              </div>
            </div>

            {/* Direct Channel Cards */}
            <div className="p-6 bg-white rounded-3xl border border-slate-200 shadow-soft space-y-4">
              <h3 className="font-bold text-sm text-slate-900">Direct Support Channels</h3>
              
              <div className="space-y-3">
                <div className="p-3 bg-slate-50 rounded-2xl flex items-center gap-3 border border-slate-100">
                  <div className="w-9 h-9 rounded-xl bg-brand-50 text-brand-900 flex items-center justify-center shrink-0">
                    <Mail className="w-4 h-4 text-brand-600" />
                  </div>
                  <div>
                    <span className="block text-xs font-bold text-slate-900">Official Support Email</span>
                    <span className="text-[11px] text-slate-500 font-mono">mtanveerdev.33@gmail.com</span>
                  </div>
                </div>

                <div className="p-3 bg-slate-50 rounded-2xl flex items-center gap-3 border border-slate-100">
                  <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-900 flex items-center justify-center shrink-0">
                    <Phone className="w-4 h-4 text-emerald-600" />
                  </div>
                  <div>
                    <span className="block text-xs font-bold text-slate-900">WhatsApp Business Support</span>
                    <span className="text-[11px] text-slate-500 font-mono">+92 325 7048768</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Quick Links */}
            <div className="p-5 bg-brand-50/60 rounded-2xl border border-brand-100 flex items-center justify-between text-xs">
              <span className="text-slate-700 font-medium">Looking for tutorials or printing setup?</span>
              <Link to="/help" className="font-bold text-brand-900 hover:underline flex items-center gap-1">
                <span>Visit Help Center</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

          </div>

        </div>
      </main>

      {/* Unified Public Footer */}
      <PublicFooter />
    </div>
  );
};