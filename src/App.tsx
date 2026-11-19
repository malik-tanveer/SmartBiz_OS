import React, { useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate, Outlet, useParams, useNavigate } from 'react-router-dom';
import { BusinessProvider, useBusiness } from './context/BusinessContext';
import { Navbar } from './components/Navbar';
import { Sidebar } from './components/Sidebar';
import { BrandLandingPage } from './components/BrandLandingPage';
import { Login } from './components/Login';
import { Signup } from './components/Signup';
import { AboutUs } from './components/AboutUs';
import { DemoWorkspace } from './components/DemoWorkspace';
import { HelpCenterView } from './components/HelpCenterView';
import { ContactView } from './components/ContactView';
import { PrivacyPolicyView } from './components/PrivacyPolicyView';
import { TermsView } from './components/TermsView';
import { NotFoundView } from './components/NotFoundView';
import { Dashboard } from './components/Dashboard';
import { ReceiptBuilder } from './components/ReceiptBuilder';
import { ReceiptHistory } from './components/ReceiptHistory';
import { ReceiptPreviewModal } from './components/ReceiptPreviewModal';
import { ShareReceiptModal } from './components/ShareReceiptModal';
import { ProductManager } from './components/ProductManager';
import { CustomerManager } from './components/CustomerManager';
import { AnalyticsView } from './components/AnalyticsView';
import { BusinessSettingsView } from './components/BusinessSettingsView';
import { BusinessRegistrationModal } from './components/BusinessRegistrationModal';
import { ToastContainer } from './components/ToastContainer';

// Auth Guard: Redirects to /login if no user session is active
const RequireAuth: React.FC = () => {
  const { currentUser, authLoading } = useBusiness();

  // Show a loading spinner while Firebase Auth is initializing
  if (authLoading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="w-12 h-12 border-4 border-brand-200 border-t-brand-900 rounded-full animate-spin mx-auto" />
          <p className="text-sm font-semibold text-slate-600">Loading your workspace...</p>
          <p className="text-xs text-slate-400">Connecting to Google Firebase & Cloud Firestore</p>
        </div>
      </div>
    );
  }

  if (!currentUser) {
    return <Navigate to="/login" replace />;
  }

  return <Outlet />;
};

// App Layout with persistent Navbar, Sidebar, Modals, and Nested Route Outlet
const AppLayout: React.FC = () => {
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [activeReceiptId, setActiveReceiptId] = useState<string | null>(null);
  const [shareReceiptId, setShareReceiptId] = useState<string | null>(null);

  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-slate-50/80 flex flex-col font-sans">
      {/* Top Fixed Navbar */}
      <Navbar
        onToggleMobileSidebar={() => setMobileSidebarOpen(!mobileSidebarOpen)}
        onOpenSuggestions={() => {}}
        onOpenFirebaseSync={() => navigate('/app/settings')}
      />

      {/* Main Body */}
      <div className="flex-1 flex max-w-[1920px] w-full mx-auto">
        <Sidebar
          mobileOpen={mobileSidebarOpen}
          onCloseMobile={() => setMobileSidebarOpen(false)}
          onOpenSuggestions={() => {}}
          onOpenFirebaseSync={() => navigate('/app/settings')}
        />

        <main className="flex-1 min-w-0 pb-16">
          <Outlet context={{ 
            openReceipt: (id: string) => setActiveReceiptId(id),
            openShare: (id: string) => setShareReceiptId(id),
            openFirebase: () => navigate('/app/settings')
          }} />
        </main>
      </div>

      {/* Global Modals & Drawers */}
      <BusinessRegistrationModal />

      <ReceiptPreviewModal
        receiptId={activeReceiptId}
        onClose={() => setActiveReceiptId(null)}
        onOpenShareModal={(id) => {
          setActiveReceiptId(null);
          setShareReceiptId(id);
        }}
      />

      <ShareReceiptModal
        receiptId={shareReceiptId}
        onClose={() => setShareReceiptId(null)}
      />

      {/* Global Toast Alerts */}
      <ToastContainer />
    </div>
  );
};

// Sub-route wrappers with outlet context
import { useOutletContext } from 'react-router-dom';

interface OutletContextType {
  openReceipt: (id: string) => void;
  openShare: (id: string) => void;
  openFirebase: () => void;
}

const DashboardRoute: React.FC = () => {
  const { openReceipt, openFirebase } = useOutletContext<OutletContextType>();
  return <Dashboard onOpenReceipt={openReceipt} onOpenSuggestions={openFirebase} />;
};

const ReceiptHistoryRoute: React.FC = () => {
  const { openReceipt, openShare } = useOutletContext<OutletContextType>();
  return <ReceiptHistory onOpenReceipt={openReceipt} onOpenShareModal={openShare} />;
};

const ReceiptBuilderRoute: React.FC = () => {
  const { openReceipt } = useOutletContext<OutletContextType>();
  return <ReceiptBuilder onSavedAndOpen={openReceipt} />;
};

const CustomerManagerRoute: React.FC = () => {
  const { openReceipt } = useOutletContext<OutletContextType>();
  return <CustomerManager onOpenReceipt={openReceipt} />;
};

const BusinessSettingsRoute: React.FC = () => {
  const { openFirebase } = useOutletContext<OutletContextType>();
  return <BusinessSettingsView onOpenFirebaseSync={openFirebase} />;
};

// Route wrapper for direct receipt URL: /app/receipts/:id
const SingleReceiptRoute: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [shareId, setShareId] = useState<string | null>(null);

  return (
    <>
      <ReceiptHistoryRoute />
      <ReceiptPreviewModal
        receiptId={id || null}
        onClose={() => navigate('/app/receipts')}
        onOpenShareModal={(sid) => setShareId(sid)}
      />
      <ShareReceiptModal
        receiptId={shareId}
        onClose={() => setShareId(null)}
      />
    </>
  );
};

// Public Landing wrapper
const LandingRoute: React.FC = () => {
  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <BrandLandingPage />
      <BusinessRegistrationModal />
      <ToastContainer />
    </div>
  );
};

// Login Route wrapper
const LoginRoute: React.FC = () => {
  const { currentUser, authLoading } = useBusiness();

  if (!authLoading && currentUser) {
    return <Navigate to="/app" replace />;
  }

  return (
    <>
      <Login />
      <BusinessRegistrationModal />
      <ToastContainer />
    </>
  );
};

// Signup Route wrapper
const SignupRoute: React.FC = () => {
  const { currentUser, authLoading, setIsRegisterModalOpen } = useBusiness();
  const [signupCredentials, setSignupCredentials] = useState<{ email: string; password: string } | null>(null);

  if (!authLoading && currentUser) {
    return <Navigate to="/app" replace />;
  }

  return (
    <>
      <Signup onContinueToBusinessSetup={(credentials) => {
        setSignupCredentials(credentials);
        setIsRegisterModalOpen(true);
      }} />
      <BusinessRegistrationModal initialCredentials={signupCredentials} />
      <ToastContainer />
    </>
  );
};

// About Route wrapper
const AboutRoute: React.FC = () => {
  return (
    <>
      <AboutUs />
      <BusinessRegistrationModal />
      <ToastContainer />
    </>
  );
};

// Help Route wrapper
const HelpRoute: React.FC = () => {
  return (
    <>
      <HelpCenterView />
      <BusinessRegistrationModal />
      <ToastContainer />
    </>
  );
};

// Contact Route wrapper
const ContactRoute: React.FC = () => {
  return (
    <>
      <ContactView />
      <BusinessRegistrationModal />
      <ToastContainer />
    </>
  );
};

// Privacy Route wrapper
const PrivacyRoute: React.FC = () => {
  return (
    <>
      <PrivacyPolicyView />
      <BusinessRegistrationModal />
      <ToastContainer />
    </>
  );
};

// Terms Route wrapper
const TermsRoute: React.FC = () => {
  return (
    <>
      <TermsView />
      <BusinessRegistrationModal />
      <ToastContainer />
    </>
  );
};

export function App() {
  return (
    <BusinessProvider>
        <BrowserRouter>
          <Routes>
            {/* Public Routes */}
            <Route path="/" element={<LandingRoute />} />
            <Route path="/register" element={<SignupRoute />} />
            <Route path="/signup" element={<SignupRoute />} />
            <Route path="/login" element={<LoginRoute />} />
            <Route path="/about" element={<AboutRoute />} />
            <Route path="/demo" element={<DemoWorkspace />} />
            <Route path="/help" element={<HelpRoute />} />
            <Route path="/contact" element={<ContactRoute />} />
            <Route path="/privacy" element={<PrivacyRoute />} />
            <Route path="/terms" element={<TermsRoute />} />

            {/* Protected Application Workspace Routes */}
            <Route element={<RequireAuth />}>
              <Route path="/app" element={<AppLayout />}>
                <Route index element={<DashboardRoute />} />
                <Route path="receipts" element={<ReceiptHistoryRoute />} />
                <Route path="receipts/new" element={<ReceiptBuilderRoute />} />
                <Route path="receipts/:id" element={<SingleReceiptRoute />} />
                <Route path="products" element={<ProductManager />} />
                <Route path="customers" element={<CustomerManagerRoute />} />
                <Route path="analytics" element={<AnalyticsView />} />
                <Route path="settings" element={<BusinessSettingsRoute />} />
              </Route>
            </Route>

            {/* Unknown paths get a branded not-found page */}
            <Route path="*" element={<NotFoundView />} />
          </Routes>
        </BrowserRouter>
    </BusinessProvider>
  );
}

export default App;
