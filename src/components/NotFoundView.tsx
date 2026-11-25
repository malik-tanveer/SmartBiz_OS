import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Compass, HelpCircle, Sparkles } from 'lucide-react';
import { PublicNavbar } from './PublicNavbar';
import { PublicFooter } from './PublicFooter';

export const NotFoundView: React.FC = () => (
  <div className="min-h-screen bg-slate-50 text-slate-800 flex flex-col font-sans">
    <PublicNavbar />

    <main className="relative isolate flex flex-1 items-center justify-center overflow-hidden px-4 py-16">
      <div className="pointer-events-none absolute -left-24 top-12 h-64 w-64 rounded-full bg-brand-100/70 blur-3xl" aria-hidden="true" />
      <div className="pointer-events-none absolute -right-20 bottom-8 h-72 w-72 rounded-full bg-indigo-100/70 blur-3xl" aria-hidden="true" />

      <section className="relative w-full max-w-2xl overflow-hidden rounded-3xl border border-white/80 bg-white/80 px-6 py-10 text-center shadow-xl shadow-slate-200/60 backdrop-blur-sm sm:px-12 sm:py-14">
        <Sparkles className="absolute right-8 top-8 h-5 w-5 text-amber-400" aria-hidden="true" />
        <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-2xl border border-brand-200 bg-brand-50 text-brand-700 shadow-soft">
          <Compass className="h-8 w-8" aria-hidden="true" />
        </div>
        <p className="text-sm font-extrabold uppercase tracking-[0.2em] text-brand-600">Oops! Error 404</p>
        <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
          Looks like you took a wrong turn
        </h1>
        <p className="mx-auto mt-4 max-w-md text-sm leading-relaxed text-slate-600 sm:text-base">
          This page seems to have wandered off. The link may be outdated, or the address may be incorrect—but there are plenty of good places to go next.
        </p>

        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <Link
            to="/"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-brand-900 px-5 py-3 text-sm font-bold text-white shadow-soft transition-colors hover:bg-brand-800"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back to Home
          </Link>
          <Link
            to="/help"
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-3 text-sm font-bold text-slate-700 transition-colors hover:border-brand-300 hover:bg-brand-50"
          >
            <HelpCircle className="h-4 w-4" aria-hidden="true" />
            Visit Help Center
          </Link>
        </div>
      </section>
    </main>

    <PublicFooter />
  </div>
);
