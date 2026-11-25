import React, { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useBusiness } from '../context/BusinessContext';
import { authService, firestoreService } from '../services/firebase';
import { TeamInvitation } from '../types';
import { RefreshButton } from './RefreshButton';

export const JoinTeam: React.FC = () => {
  const { invitationId = '' } = useParams<{ invitationId: string }>();
  const { joinTeamInvitation, addToast } = useBusiness();
  const navigate = useNavigate();
  const [invitation, setInvitation] = useState<TeamInvitation | null>(null);
  const [email, setEmail] = useState(authService.getCurrentUser()?.email || '');
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [verificationSent, setVerificationSent] = useState(false);
  const [returningAccount, setReturningAccount] = useState(Boolean(authService.getCurrentUser()));

  const loadInvitationStatus = useCallback(async (showFeedback = false) => {
    try {
      const record = await firestoreService.getTeamInvitation(invitationId);
      setInvitation(record);
      if (!record || record.status !== 'pending') {
        setError('This invitation is no longer available. Ask the Owner for a new link.');
      } else {
        setError('');
      }
      const user = await authService.refreshCurrentUser();
      if (user) {
        setReturningAccount(true);
        if (user.emailVerified && verificationSent) {
          setMessage('Email verified! Click "I verified my email — continue" to enter your workspace.');
        }
      }
      if (showFeedback) {
        addToast({ type: 'success', title: 'Status Refreshed', message: 'Invitation and verification status updated in place.' });
      }
    } catch {
      setError('Could not load this invitation. Check the link and try again.');
    }
  }, [addToast, invitationId, verificationSent]);

  useEffect(() => {
    let active = true;
    void firestoreService.getTeamInvitation(invitationId).then(record => {
      if (!active) return;
      setInvitation(record);
      if (!record || record.status !== 'pending') setError('This invitation is no longer available. Ask the Owner for a new link.');
    }).catch(() => { if (active) setError('Could not load this invitation. Check the link and try again.'); });
    return () => { active = false; };
  }, [invitationId]);

  const handleJoin = async (event: React.FormEvent) => {
    event.preventDefault();
    setError('');
    setMessage('');
    setLoading(true);
    try {
      const result = await joinTeamInvitation(invitationId, email, password);
      if (result.success) navigate('/app', { replace: true });
      else if (result.verificationRequired) {
        setVerificationSent(true);
        setReturningAccount(true);
        setMessage(result.message || 'Check your email and verify your account, then continue here.');
      } else setError(result.message || 'Could not join this workspace.');
    } finally {
      setLoading(false);
    }
  };

  return <main className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
    <section className="w-full max-w-md bg-white rounded-3xl border border-slate-200 shadow-premium p-7 space-y-5">
      <div className="flex items-center justify-between gap-2">
        <Link to="/" className="text-xs font-bold text-brand-700">SmartBiz OS</Link>
        <RefreshButton
          label="Refresh status"
          title="Check invitation and email verification status without reloading the page"
          onRefresh={() => loadInvitationStatus(true)}
        />
      </div>
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">Join a Business Workspace</h1>
        {invitation && <p className="mt-2 text-sm text-slate-600">You are invited to join <strong>{invitation.businessName}</strong> as <strong className="capitalize">{invitation.role}</strong>.</p>}
      </div>
      {error && <p role="alert" className="rounded-xl bg-rose-50 border border-rose-200 p-3 text-sm text-rose-700">{error}</p>}
      {message && <p role="status" className="rounded-xl bg-blue-50 border border-blue-200 p-3 text-sm text-blue-800">{message}</p>}
      <form onSubmit={handleJoin} className="space-y-4">
        <label className="block text-xs font-bold text-slate-700">Invited email
          <input type="email" required value={email} onChange={event => setEmail(event.target.value)} placeholder="name@company.com" className="mt-1 w-full px-3 py-2.5 border border-slate-300 rounded-xl" />
        </label>
        {!returningAccount && <label className="block text-xs font-bold text-slate-700">Create or enter your password
          <input type="password" required minLength={6} value={password} onChange={event => setPassword(event.target.value)} autoComplete="new-password" className="mt-1 w-full px-3 py-2.5 border border-slate-300 rounded-xl" />
          <span className="block mt-1 text-[11px] text-slate-500">At least 6 characters. Only you should know this password.</span>
        </label>}
        <button disabled={loading || !invitation || invitation.status !== 'pending'} className="w-full py-3 rounded-xl bg-brand-900 text-white font-bold text-sm disabled:opacity-50">
          {loading ? 'Checking invitation…' : verificationSent ? 'I verified my email — continue' : returningAccount ? 'Continue to workspace' : 'Create account and join'}
        </button>
      </form>
      <p className="text-[11px] text-slate-500">Your access role comes from the Owner’s invitation. The Owner will never see your password.</p>
    </section>
  </main>;
};
