import React, { useState } from 'react';
import { useBusiness } from '../context/BusinessContext';
import { 
  Cloud, 
  CloudCheck, 
  CloudOff, 
  X, 
  Database, 
  Check, 
  ArrowRight, 
  RefreshCw, 
  Lock, 
  Info, 
  Sparkles,
  ExternalLink
} from 'lucide-react';

interface FirebaseSyncModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const FirebaseSyncModal: React.FC<FirebaseSyncModalProps> = ({ isOpen, onClose }) => {
  const { 
    isFirebaseConnected, 
    firebaseProjectId, 
    connectFirebase, 
    disconnectFirebase, 
    syncToCloud, 
    syncFromCloud,
    addToast 
  } = useBusiness();

  // Form fields
  const [apiKey, setApiKey] = useState('');
  const [projectId, setProjectId] = useState('');
  const [authDomain, setAuthDomain] = useState('');
  const [storageBucket, setStorageBucket] = useState('');
  const [messagingSenderId, setMessagingSenderId] = useState('');
  const [appId, setAppId] = useState('');
  const [rawConfigText, setRawConfigText] = useState('');
  const [isSyncing, setIsSyncing] = useState(false);

  if (!isOpen) return null;

  // Auto-parse if user pastes a JavaScript config snippet
  const handleParseSnippet = (text: string) => {
    setRawConfigText(text);
    try {
      const extract = (key: string) => {
        const match = text.match(new RegExp(`${key}["']?\\s*:\\s*["']([^"']+)["']`));
        return match ? match[1] : '';
      };

      const extractedApiKey = extract('apiKey');
      const extractedProjectId = extract('projectId');
      const extractedAuthDomain = extract('authDomain');
      const extractedAppId = extract('appId');
      const extractedBucket = extract('storageBucket');
      const extractedSender = extract('messagingSenderId');

      if (extractedApiKey) setApiKey(extractedApiKey);
      if (extractedProjectId) setProjectId(extractedProjectId);
      if (extractedAuthDomain) setAuthDomain(extractedAuthDomain);
      if (extractedAppId) setAppId(extractedAppId);
      if (extractedBucket) setStorageBucket(extractedBucket);
      if (extractedSender) setMessagingSenderId(extractedSender);
    } catch (e) {
      // safe fallback
    }
  };

  const handleConnect = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!apiKey.trim() || !projectId.trim()) {
      addToast({
        type: 'error',
        title: 'Missing Required Fields',
        message: 'Please provide at least the Firebase API Key and Project ID.'
      });
      return;
    }

    const success = await connectFirebase({
      apiKey: apiKey.trim(),
      projectId: projectId.trim(),
      authDomain: authDomain.trim() || `${projectId.trim()}.firebaseapp.com`,
      storageBucket: storageBucket.trim() || `${projectId.trim()}.appspot.com`,
      messagingSenderId: messagingSenderId.trim() || undefined,
      appId: appId.trim() || '1:1234567890:web:abcdef'
    });

    if (success) {
      onClose();
    }
  };

  const handleSyncToCloudNow = async () => {
    setIsSyncing(true);
    await syncToCloud();
    setIsSyncing(false);
  };

  const handleSyncFromCloudNow = async () => {
    setIsSyncing(true);
    await syncFromCloud();
    setIsSyncing(false);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl max-w-xl w-full shadow-2xl border border-slate-200 overflow-hidden text-left animate-in fade-in zoom-in-95">
        
        {/* Header */}
        <div className="bg-gradient-to-r from-brand-900 to-brand-800 text-white p-6 relative">
          <button
            onClick={onClose}
            className="absolute top-5 right-5 text-white/70 hover:text-white p-1 rounded-lg hover:bg-white/10"
          >
            <X className="w-5 h-5" />
          </button>
          
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-2xl bg-white/10 border border-white/20">
              <Database className="w-6 h-6 text-brand-200" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-lg font-bold">Firebase & Cloud Firestore</h3>
                <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                  isFirebaseConnected ? 'bg-emerald-400/20 text-emerald-200 border border-emerald-400/30' : 'bg-white/10 text-white/80'
                }`}>
                  {isFirebaseConnected ? 'Cloud Sync Active' : 'Local Mode'}
                </span>
              </div>
              <p className="text-xs text-brand-200 mt-0.5">
                Multi-tenant cloud synchronization for businesses, products, customers, and receipts
              </p>
            </div>
          </div>
        </div>

        {/* Modal Body */}
        <div className="p-6 space-y-6">
          
          {/* Status Card */}
          {isFirebaseConnected ? (
            <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-2xl space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-emerald-900 text-xs font-bold">
                  <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
                  <span>Connected to Project: {firebaseProjectId}</span>
                </div>
                <button
                  onClick={disconnectFirebase}
                  className="text-[11px] font-bold text-rose-600 hover:text-rose-800 underline"
                >
                  Disconnect Cloud
                </button>
              </div>
              <p className="text-xs text-emerald-800 leading-relaxed">
                Your workspace is actively syncing changes to Google Cloud Firestore collections (<code className="font-mono bg-emerald-100 px-1 rounded">businesses</code>, <code className="font-mono bg-emerald-100 px-1 rounded">products</code>, <code className="font-mono bg-emerald-100 px-1 rounded">customers</code>, <code className="font-mono bg-emerald-100 px-1 rounded">receipts</code>).
              </p>
              
              <div className="flex gap-2 pt-1">
                <button
                  onClick={handleSyncToCloudNow}
                  disabled={isSyncing}
                  className="px-3 py-1.5 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl text-xs font-bold flex items-center gap-1.5"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin' : ''}`} />
                  <span>Push Local Records to Cloud</span>
                </button>
                <button
                  onClick={handleSyncFromCloudNow}
                  disabled={isSyncing}
                  className="px-3 py-1.5 bg-white hover:bg-emerald-100 text-emerald-800 border border-emerald-300 rounded-xl text-xs font-bold flex items-center gap-1.5"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin' : ''}`} />
                  <span>Pull Cloud Data</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="p-4 bg-slate-50 border border-slate-200 rounded-2xl space-y-2">
              <div className="flex items-center gap-2 text-slate-800 text-xs font-bold">
                <Info className="w-4 h-4 text-brand-500" />
                <span>Currently Operating in High-Speed Local Engine</span>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                SmartBiz OS is completely functional offline using local storage. To enable real-time cloud multi-device sync, paste your Firebase Project credentials below.
              </p>
            </div>
          )}

          {/* Quick Paste Snippet Area */}
          {!isFirebaseConnected && (
            <form onSubmit={handleConnect} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Quick Paste: Firebase SDK Config Snippet
                </label>
                <textarea
                  rows={3}
                  placeholder={`const firebaseConfig = {\n  apiKey: "AIzaSy...",\n  projectId: "my-smartbiz-app"\n};`}
                  value={rawConfigText}
                  onChange={(e) => handleParseSnippet(e.target.value)}
                  className="w-full p-2.5 font-mono text-[11px] rounded-xl border border-slate-300 bg-slate-50 focus:bg-white"
                />
                <span className="text-[10px] text-slate-400 mt-0.5 block">
                  Paste directly from your Firebase Console &bull; Project Settings &bull; Web App.
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">
                    API Key <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={apiKey}
                    onChange={(e) => setApiKey(e.target.value)}
                    placeholder="AIzaSy..."
                    className="w-full px-2.5 py-1.5 text-xs font-mono rounded-lg border border-slate-300"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">
                    Project ID <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={projectId}
                    onChange={(e) => setProjectId(e.target.value)}
                    placeholder="my-business-app"
                    className="w-full px-2.5 py-1.5 text-xs font-mono rounded-lg border border-slate-300 font-semibold"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">Auth Domain</label>
                  <input
                    type="text"
                    value={authDomain}
                    onChange={(e) => setAuthDomain(e.target.value)}
                    placeholder="project.firebaseapp.com"
                    className="w-full px-2.5 py-1.5 text-xs font-mono rounded-lg border border-slate-300"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">App ID</label>
                  <input
                    type="text"
                    value={appId}
                    onChange={(e) => setAppId(e.target.value)}
                    placeholder="1:123456789:web:abcdef"
                    className="w-full px-2.5 py-1.5 text-xs font-mono rounded-lg border border-slate-300"
                  />
                </div>
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 hover:text-slate-800"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 bg-brand-900 hover:bg-brand-800 text-white font-bold text-xs rounded-xl shadow-soft flex items-center gap-2"
                >
                  <CloudCheck className="w-4 h-4 text-brand-200" />
                  <span>Connect & Enable Firestore</span>
                </button>
              </div>
            </form>
          )}

          {isFirebaseConnected && (
            <div className="flex justify-end pt-2">
              <button
                onClick={onClose}
                className="px-5 py-2 bg-slate-900 text-white text-xs font-bold rounded-xl"
              >
                Close Settings
              </button>
            </div>
          )}

        </div>
      </div>
    </div>
  );
};
