import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Compass, HelpCircle } from 'lucide-react';
import { PublicNavbar } from './PublicNavbar';
import { PublicFooter } from './PublicFooter';

export const NotFoundView: React.FC = () => (
  <div className="min-h-screen bg-slate-50 text-slate-800 flex flex-col font-sans">
    <PublicNavbar />

    <main className="flex-1 flex items-center justify-center px-4 py-16">
      <section className="w-full max-w-xl text-center">
        <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-2xl border border-brand-200 bg-brand-50 text-brand-700 shadow-soft">
          <Compass className="h-8 w-8" aria-hidden="true" />
        </div>
        <p className="text-sm font-extrabold uppercase tracking-[0.2em] text-brand-600">Error 404</p>
        <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
          We cannot find that page
        </h1>
        <p className="mx-auto mt-4 max-w-md text-sm leading-relaxed text-slate-600 sm:text-base">
          The link may be outdated, or the address may have been typed incorrectly. Choose a page below to continue.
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
