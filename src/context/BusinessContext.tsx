import React, { createContext, useContext, useState, useEffect, useMemo, useCallback } from 'react';
import { 
  BusinessProfile, 
  Product, 
  Customer, 
  Receipt, 
  ToastMessage, 
  SmartSuggestion,
  BusinessCategory,
  UserAccount
} from '../types';
import { INITIAL_BUSINESS, INITIAL_CUSTOMERS, INITIAL_PRODUCTS, INITIAL_RECEIPTS, INITIAL_USERS } from '../data/initialData';
import { DEFAULT_BRANDING_SETTINGS } from '../data/categories';
import { 
  initializeFirebase, 
  getStoredFirebaseConfig, 
  saveFirebaseConfig, 
  clearFirebaseConfig, 
  firestoreService, 
  authService,
  FirebaseConfig,
  ConfirmationResult
} from '../services/firebase';

export type ActiveView = 
  | 'landing'
  | 'dashboard'
  | 'receipts'
  | 'create-receipt'
  | 'products'
  | 'customers'
  | 'receipt-customizer'
  | 'analytics'
  | 'settings';

interface BusinessContextType {
  // Navigation & View
  currentView: ActiveView;
  setCurrentView: (view: ActiveView) => void;
  selectedReceiptId: string | null;
  setSelectedReceiptId: (id: string | null) => void;
  isRegisterModalOpen: boolean;
  setIsRegisterModalOpen: (open: boolean) => void;
  isQuickPreviewModalOpen: boolean;
  setIsQuickPreviewModalOpen: (open: boolean) => void;

  // Multi-User Authentication & Session Management
  users: UserAccount[];
  currentUser: UserAccount | null;
  authLoading: boolean;
  loginUser: (email: string, password?: string) => Promise<{ success: boolean; message?: string }>;
  loginWithGoogle: () => Promise<{ success: boolean; message?: string }>;
  sendPhoneOtp: (phoneNumber: string, containerId?: string) => Promise<{ success: boolean; confirmationResult?: ConfirmationResult | null; error?: string }>;
  confirmPhoneOtp: (confirmationResult: ConfirmationResult, code: string) => Promise<{ success: boolean; message?: string }>;
  logoutUser: () => Promise<void>;
  registerUserAndBusiness: (
    userData: { fullName: string; phone: string; email: string; password?: string },
    businessData: Omit<BusinessProfile, 'id' | 'createdAt'>
  ) => Promise<string>;

  // Firebase / Firestore Cloud Sync
  isFirebaseConnected: boolean;
  firebaseProjectId: string | null;
  connectFirebase: (config: FirebaseConfig) => Promise<boolean>;
  disconnectFirebase: () => void;
  syncToCloud: () => Promise<{ success: boolean; count: number; error?: string }>;
  syncFromCloud: () => Promise<boolean>;

  // Multi-business Management
  businesses: BusinessProfile[];
  activeBusiness: BusinessProfile;
  setActiveBusinessId: (id: string) => void;
  registerNewBusiness: (businessData: Omit<BusinessProfile, 'id' | 'createdAt'>) => string;
  updateBusinessProfile: (updates: Partial<BusinessProfile>) => void;
  updateBrandingSettings: (updates: Partial<BusinessProfile['brandingSettings']>) => void;
  switchBusiness: (id: string) => void;
  deleteBusiness: (id: string) => void;
  resetToSampleData: () => void;
  clearAllData: () => void;

  // Products
  products: Product[];
  addProduct: (product: Omit<Product, 'id' | 'businessId' | 'createdAt' | 'updatedAt'>) => Product;
  updateProduct: (id: string, updates: Partial<Product>) => void;
  deleteProduct: (id: string) => void;
  adjustStock: (id: string, delta: number) => void;

  // Customers
  customers: Customer[];
  addCustomer: (customer: Omit<Customer, 'id' | 'businessId' | 'createdAt'>) => Customer;
  updateCustomer: (id: string, updates: Partial<Customer>) => void;
  deleteCustomer: (id: string) => void;

  // Receipts
  receipts: Receipt[];
  createReceipt: (receipt: Omit<Receipt, 'id' | 'businessId' | 'createdAt'>) => Receipt;
  updateReceipt: (id: string, updates: Partial<Receipt>) => void;
  deleteReceipt: (id: string) => void;
  markReceiptStatus: (id: string, status: Receipt['paymentStatus'], amountPaid?: number) => void;

  // Intelligent Suggestions
  suggestions: SmartSuggestion[];
  dismissSuggestion: (id: string) => void;
  completedChecklistCount: number;
  totalChecklistCount: number;

  // Toasts
  toasts: ToastMessage[];
  addToast: (toast: Omit<ToastMessage, 'id'>) => void;
  removeToast: (id: string) => void;
}

const BusinessContext = createContext<BusinessContextType | undefined>(undefined);

const STORAGE_KEYS = {
  USERS: 'smartbiz_users_v2',
  CURRENT_USER_ID: 'smartbiz_current_user_id_v2',
  BUSINESSES: 'smartbiz_businesses_v2',
  ACTIVE_ID: 'smartbiz_active_biz_id_v2',
  PRODUCTS: 'smartbiz_products_v2',
  CUSTOMERS: 'smartbiz_customers_v2',
  RECEIPTS: 'smartbiz_receipts_v2',
  DISMISSED_SUGGESTIONS: 'smartbiz_dismissed_suggestions_v2',
  HAS_SEEN_LANDING: 'smartbiz_seen_landing_v2',
};

export const BusinessProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentView, setCurrentView] = useState<ActiveView>('dashboard');
  const [selectedReceiptId, setSelectedReceiptId] = useState<string | null>(null);
  const [isRegisterModalOpen, setIsRegisterModalOpen] = useState(false);
  const [isQuickPreviewModalOpen, setIsQuickPreviewModalOpen] = useState(false);

  // Auth loading state
  const [authLoading, setAuthLoading] = useState(true);

  // Users State — start empty; demo users only load on explicit reset
  const [users, setUsers] = useState<UserAccount[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.USERS);
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error('Error parsing stored users', e);
      }
    }
    return INITIAL_USERS;
  });

  // Current logged in user ID
  const [currentUserId, setCurrentUserId] = useState<string | null>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.CURRENT_USER_ID);
    return saved || null;
  });

  // Current User resolution
  const currentUser = useMemo(() => {
    if (!currentUserId) return null;
    return users.find(u => u.id === currentUserId) || null;
  }, [users, currentUserId]);

  // Firebase State (Auto-initialized with user's official config)
  const [isFirebaseConnected, setIsFirebaseConnected] = useState<boolean>(true);
  const [firebaseProjectId, setFirebaseProjectId] = useState<string | null>('smartbiz-os-92c8b');

  // Businesses State
  const [businesses, setBusinesses] = useState<BusinessProfile[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.BUSINESSES);
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error('Error parsing stored businesses', e);
      }
    }
    return [INITIAL_BUSINESS];
  });

  // Active business ID
  const [activeBusinessId, setActiveBusinessIdState] = useState<string>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.ACTIVE_ID);
    if (saved && businesses.some(b => b.id === saved)) {
      return saved;
    }
    return businesses[0]?.id || INITIAL_BUSINESS.id;
  });

  // Ensure active business matches current user
  useEffect(() => {
    if (currentUser?.businessId && businesses.some(b => b.id === currentUser.businessId)) {
      setActiveBusinessIdState(currentUser.businessId);
    }
  }, [currentUser, businesses]);

  // Products
  const [allProducts, setAllProducts] = useState<Product[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.PRODUCTS);
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error('Error parsing stored products', e);
      }
    }
    return INITIAL_PRODUCTS;
  });

  // Customers
  const [allCustomers, setAllCustomers] = useState<Customer[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.CUSTOMERS);
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error('Error parsing stored customers', e);
      }
    }
    return INITIAL_CUSTOMERS;
  });

  // Receipts
  const [allReceipts, setAllReceipts] = useState<Receipt[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.RECEIPTS);
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error('Error parsing stored receipts', e);
      }
    }
    return INITIAL_RECEIPTS;
  });

  // Dismissed suggestions
  const [dismissedSuggestionIds, setDismissedSuggestionIds] = useState<string[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.DISMISSED_SUGGESTIONS);
    return saved ? JSON.parse(saved) : [];
  });

  // Toasts
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  // Toast helper
  const addToast = useCallback((toast: Omit<ToastMessage, 'id'>) => {
    const id = 'toast-' + Date.now() + '-' + Math.random().toString(36).substring(2, 6);
    setToasts(prev => [...prev, { ...toast, id }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 4500);
  }, []);

  const removeToast = (id: string) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  };

  // ─────────────────────────────────────────────────────
  // Firebase Initialization & Real-Time Sync
  // ─────────────────────────────────────────────────────
  useEffect(() => {
    const storedCfg = getStoredFirebaseConfig();
    const { isConnected } = initializeFirebase(storedCfg);
    setIsFirebaseConnected(isConnected);
    if (isConnected) {
      setFirebaseProjectId(storedCfg.projectId);
    }

    // Listen for Firebase Auth state changes
    const unsubscribe = authService.onAuthChange(async (firebaseUser) => {
      if (firebaseUser) {
        try {
          // Check if we already have this user locally (e.g. just registered)
          // If so, skip re-provisioning to avoid overwriting the real business
          const alreadyLocal = users.find(u => u.firebaseUid === firebaseUser.uid);
          if (!alreadyLocal) {
            await ensureUserBusinessProfile(
              firebaseUser.uid,
              firebaseUser.displayName || 'Business Owner',
              firebaseUser.email || '',
              firebaseUser.phoneNumber || ''
            );
          } else {
            // Already have this user — just set them active
            setCurrentUserId(alreadyLocal.id);
            if (alreadyLocal.businessId) {
              setActiveBusinessIdState(alreadyLocal.businessId);
            }
          }
        } catch (e) {
          console.error('Error restoring user session from Cloud Firestore:', e);
        }
      } else {
        setCurrentUserId(null);
      }
      setAuthLoading(false);
    });

    return () => unsubscribe();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Persist to localStorage
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));
  }, [users]);

  useEffect(() => {
    if (currentUserId) {
      localStorage.setItem(STORAGE_KEYS.CURRENT_USER_ID, currentUserId);
    } else {
      localStorage.removeItem(STORAGE_KEYS.CURRENT_USER_ID);
    }
  }, [currentUserId]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.BUSINESSES, JSON.stringify(businesses));
  }, [businesses]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.ACTIVE_ID, activeBusinessId);
  }, [activeBusinessId]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.PRODUCTS, JSON.stringify(allProducts));
  }, [allProducts]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.CUSTOMERS, JSON.stringify(allCustomers));
  }, [allCustomers]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.RECEIPTS, JSON.stringify(allReceipts));
  }, [allReceipts]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.DISMISSED_SUGGESTIONS, JSON.stringify(dismissedSuggestionIds));
  }, [dismissedSuggestionIds]);

  // Active business resolution: strictly the business belonging to the current user
  const activeBusiness = useMemo(() => {
    if (currentUser?.businessId) {
      const userBiz = businesses.find(b => b.id === currentUser.businessId);
      if (userBiz) return userBiz;
    }
    if (activeBusinessId) {
      const byId = businesses.find(b => b.id === activeBusinessId);
      if (byId) return byId;
    }
    return businesses[0] || INITIAL_BUSINESS;
  }, [businesses, activeBusinessId, currentUser]);

  // Filtered collections: strictly isolated per business
  const products = useMemo(() => {
    return allProducts.filter(p => p.businessId === activeBusiness.id);
  }, [allProducts, activeBusiness.id]);

  const customers = useMemo(() => {
    return allCustomers.filter(c => c.businessId === activeBusiness.id);
  }, [allCustomers, activeBusiness.id]);

  const receipts = useMemo(() => {
    return allReceipts.filter(r => r.businessId === activeBusiness.id);
  }, [allReceipts, activeBusiness.id]);

  // Helper to ensure a new or returning user has their active business profile loaded from Firestore or created
  const ensureUserBusinessProfile = async (
    firebaseUid: string, 
    fullName: string, 
    email: string, 
    phone: string
  ): Promise<{ userId: string; businessId: string }> => {
    // 0. First check if we already have this user locally (from a registration that JUST happened)
    const existingLocal = users.find(u => u.firebaseUid === firebaseUid);
    if (existingLocal && existingLocal.businessId) {
      // User was JUST registered in this session — don't overwrite, just ensure active
      setCurrentUserId(existingLocal.id);
      setActiveBusinessIdState(existingLocal.businessId);
      return { userId: existingLocal.id, businessId: existingLocal.businessId };
    }

    // 1. Check if Firestore already has a profile for this UID
    const existing = await firestoreService.getUserProfile(firebaseUid);
    if (existing && existing.businessId) {
      // Use firebaseUid as stable local user ID to avoid duplicates
      const stableUserId = 'user-fb-' + firebaseUid;

      const restoredUser: UserAccount = {
        id: stableUserId,
        firebaseUid,
        fullName: existing.fullName || fullName || 'Business Owner',
        email: (existing.email || email || '').toLowerCase(),
        phone: existing.phone || phone || '',
        businessId: existing.businessId,
        role: 'owner',
        createdAt: existing.createdAt || new Date().toISOString()
      };

      setUsers(prev => {
        // Remove any old entries for this firebaseUid or stableUserId
        const others = prev.filter(u => u.firebaseUid !== firebaseUid && u.id !== stableUserId);
        return [...others, restoredUser];
      });
      setCurrentUserId(stableUserId);
      setActiveBusinessIdState(existing.businessId);

      // Pull real business and data from Firestore
      const cloudData = await firestoreService.fetchAllForBusiness(existing.businessId);
      if (cloudData && cloudData.business) {
        setBusinesses(prev => {
          const others = prev.filter(b => b.id !== cloudData.business!.id);
          return [...others, cloudData.business!];
        });
        setAllProducts(prev => [...prev.filter(p => p.businessId !== existing.businessId), ...cloudData.products]);
        setAllCustomers(prev => [...prev.filter(c => c.businessId !== existing.businessId), ...cloudData.customers]);
        setAllReceipts(prev => [...prev.filter(r => r.businessId !== existing.businessId), ...cloudData.receipts]);
      }

      return { userId: stableUserId, businessId: existing.businessId };
    }

    // 2. Brand new user (no Firestore profile) — create a placeholder business
    //    NOTE: This is a fallback — normally registerUserAndBusiness handles the full flow.
    const newBizId = 'biz-' + Date.now();
    const stableUserId = 'user-fb-' + firebaseUid;
    const businessName = fullName ? `${fullName.trim()}'s Business` : 'My Enterprise';

    const newBusiness: BusinessProfile = {
      id: newBizId,
      name: businessName,
      tagline: 'Professional Business Management & Smart Billing',
      category: 'General Store',
      currency: 'USD',
      currencySymbol: '$',
      defaultTaxRate: 5,
      phone: phone || '',
      email: email || undefined,
      logoUrl: '',
      owner: {
        fullName: fullName || 'Business Owner',
        phone: phone || '',
        email: email || '',
        role: 'Business Owner'
      },
      brandingSettings: {
        ...DEFAULT_BRANDING_SETTINGS,
        receiptPrefix: 'REC-',
        defaultFooterNote: `Thank you for choosing ${businessName}!`
      },
      createdAt: new Date().toISOString()
    };

    const newUser: UserAccount = {
      id: stableUserId,
      firebaseUid,
      fullName: fullName || 'Business Owner',
      email: email.toLowerCase(),
      phone: phone || '',
      businessId: newBizId,
      role: 'owner',
      createdAt: new Date().toISOString()
    };

    // Save locally
    setBusinesses(prev => [...prev, newBusiness]);
    setUsers(prev => {
      const others = prev.filter(u => u.firebaseUid !== firebaseUid && u.id !== stableUserId);
      return [...others, newUser];
    });
    setCurrentUserId(stableUserId);
    setActiveBusinessIdState(newBizId);

    // Save to Firestore
    await firestoreService.saveUserProfile(firebaseUid, {
      fullName: newUser.fullName,
      email: newUser.email,
      phone: newUser.phone,
      businessId: newBizId,
      role: 'owner',
      createdAt: new Date().toISOString()
    });
    await firestoreService.saveBusiness({ ...newBusiness, ownerUid: firebaseUid });

    return { userId: stableUserId, businessId: newBizId };
  };

  // ─────────────────────────────────────────────────────
  // Authentication Handlers (Email, Google, Phone SMS)
  // ─────────────────────────────────────────────────────

  // 1. Email / Password Login
  const loginUser = async (email: string, password?: string): Promise<{ success: boolean; message?: string }> => {
    const trimmedEmail = email.trim().toLowerCase();
    const pwd = password || 'password123';

    // Step 1: Firebase Auth sign-in
    const firebaseResult = await authService.signIn(trimmedEmail, pwd);
    if (firebaseResult.user) {
      let localUser = users.find(
        u => u.firebaseUid === firebaseResult.user!.uid || u.email.toLowerCase() === trimmedEmail
      );

      if (localUser) {
        if (!localUser.firebaseUid) {
          setUsers(prev => prev.map(u => 
            u.id === localUser!.id ? { ...u, firebaseUid: firebaseResult.user!.uid } : u
          ));
        }
        setCurrentUserId(localUser.id);
        setActiveBusinessIdState(localUser.businessId);

        const matchingBiz = businesses.find(b => b.id === localUser!.businessId);
        addToast({
          type: 'success',
          title: `Welcome Back, ${localUser.fullName}!`,
          message: `Logged into your workspace: ${matchingBiz?.name || 'My Business'}`
        });
        return { success: true };
      }

      // Check Firestore profile or create new
      const { businessId } = await ensureUserBusinessProfile(
        firebaseResult.user.uid,
        firebaseResult.user.displayName || 'Business Owner',
        trimmedEmail,
        firebaseResult.user.phoneNumber || ''
      );

      const matchingBiz = businesses.find(b => b.id === businessId);
      addToast({
        type: 'success',
        title: `Welcome!`,
        message: `Workspace ready: ${matchingBiz?.name || 'My Business'}`
      });
      return { success: true };
    }

    // Step 2: Local fallback for sample demo accounts
    const targetUser = users.find(u => u.email.toLowerCase() === trimmedEmail);
    if (!targetUser) {
      return { 
        success: false, 
        message: firebaseResult.error || 'No account found with this email. Please register first.' 
      };
    }

    if (targetUser.password && pwd && targetUser.password !== pwd) {
      return { success: false, message: 'Incorrect password. Please try again.' };
    }

    setCurrentUserId(targetUser.id);
    setActiveBusinessIdState(targetUser.businessId);

    const matchingBiz = businesses.find(b => b.id === targetUser.businessId);
    addToast({
      type: 'success',
      title: `Welcome Back, ${targetUser.fullName}!`,
      message: `Logged into your workspace: ${matchingBiz?.name || 'My Business'}`
    });

    return { success: true };
  };

  // 2. Google Login (Continue with Google)
  const loginWithGoogle = async (): Promise<{ success: boolean; message?: string }> => {
    const result = await authService.signInWithGoogle();
    if (result.error || !result.user) {
      return { success: false, message: result.error || 'Google sign in was cancelled.' };
    }

    const { user } = result;
    const email = user.email || '';
    const displayName = user.displayName || 'Business Owner';
    const phone = user.phoneNumber || '';

    // Check if user already exists
    let localUser = users.find(u => u.firebaseUid === user.uid || (email && u.email.toLowerCase() === email.toLowerCase()));

    if (localUser) {
      if (!localUser.firebaseUid) {
        setUsers(prev => prev.map(u => u.id === localUser!.id ? { ...u, firebaseUid: user.uid } : u));
      }
      setCurrentUserId(localUser.id);
      setActiveBusinessIdState(localUser.businessId);

      const matchingBiz = businesses.find(b => b.id === localUser!.businessId);
      addToast({
        type: 'success',
        title: `Welcome, ${localUser.fullName}!`,
        message: `Google Account connected to ${matchingBiz?.name || 'My Business'}`
      });
      return { success: true };
    }

    // Auto-provision user & business in Firestore
    const { businessId } = await ensureUserBusinessProfile(user.uid, displayName, email, phone);
    const matchingBiz = businesses.find(b => b.id === businessId);

    addToast({
      type: 'success',
      title: `Google Sign In Successful!`,
      message: `Your new business workspace "${matchingBiz?.name || 'My Business'}" is ready!`
    });

    return { success: true };
  };

  // 3. Phone SMS OTP: Send Code
  const sendPhoneOtp = async (
    phoneNumber: string, 
    containerId: string = 'recaptcha-container'
  ): Promise<{ success: boolean; confirmationResult?: ConfirmationResult | null; error?: string }> => {
    const res = await authService.sendPhoneOtp(phoneNumber, containerId);
    if (res.error || !res.confirmationResult) {
      return { success: false, error: res.error || 'Could not send SMS code.' };
    }
    addToast({
      type: 'info',
      title: 'SMS Sent',
      message: `6-digit verification code sent to ${phoneNumber}.`
    });
    return { success: true, confirmationResult: res.confirmationResult };
  };

  // 4. Phone SMS OTP: Confirm Code
  const confirmPhoneOtp = async (
    confirmationResult: ConfirmationResult, 
    code: string
  ): Promise<{ success: boolean; message?: string }> => {
    const res = await authService.confirmPhoneOtp(confirmationResult, code);
    if (res.error || !res.user) {
      return { success: false, message: res.error || 'Invalid OTP code.' };
    }

    const { user } = res;
    const phone = user.phoneNumber || '';

    let localUser = users.find(u => u.firebaseUid === user.uid || (phone && u.phone === phone));

    if (localUser) {
      setCurrentUserId(localUser.id);
      setActiveBusinessIdState(localUser.businessId);
      addToast({
        type: 'success',
        title: 'Phone Verified!',
        message: `Welcome back to your business workspace!`
      });
      return { success: true };
    }

    // Provision new user
    const { businessId } = await ensureUserBusinessProfile(
      user.uid, 
      `User ${phone.slice(-4)}`, 
      `${phone.replace(/[^0-9]/g, '')}@smartbiz.com`, 
      phone
    );

    addToast({
      type: 'success',
      title: 'Phone Verified & Registered!',
      message: 'Your independent business workspace is now active.'
    });

    return { success: true };
  };

  // 5. Logout User
  const logoutUser = async () => {
    try {
      await authService.signOut();
    } catch (e) {
      console.warn('Firebase sign out notice:', e);
    }
    setCurrentUserId(null);
    addToast({
      type: 'info',
      title: 'Logged Out',
      message: 'You have been safely signed out of your business workspace.'
    });
  };

  // 6. Register combined user + business (Isolated per owner)
  const registerUserAndBusiness = async (
    userData: { fullName: string; phone: string; email: string; password?: string },
    businessData: Omit<BusinessProfile, 'id' | 'createdAt'>
  ): Promise<string> => {
    const newBizId = 'biz-' + Date.now();
    const pwd = userData.password || 'password123';
    let firebaseUid: string | undefined;
    let stableUserId: string;

    // Create Firebase Auth account
    const authResult = await authService.signUp(userData.email, pwd, userData.fullName);
    if (authResult.user) {
      firebaseUid = authResult.user.uid;
      stableUserId = 'user-fb-' + authResult.user.uid;

      // Save user profile to Firestore FIRST (before onAuthStateChanged fires)
      await firestoreService.saveUserProfile(authResult.user.uid, {
        fullName: userData.fullName,
        email: userData.email.toLowerCase(),
        phone: userData.phone,
        businessId: newBizId,
        role: 'owner',
        createdAt: new Date().toISOString()
      });
    } else {
      stableUserId = 'user-' + Date.now();
    }

    const newBusiness: BusinessProfile = {
      ...businessData,
      id: newBizId,
      owner: {
        fullName: userData.fullName,
        phone: userData.phone,
        email: userData.email,
        role: 'Business Owner'
      },
      createdAt: new Date().toISOString()
    };

    const newUser: UserAccount = {
      id: stableUserId,
      firebaseUid,
      fullName: userData.fullName,
      email: userData.email.toLowerCase(),
      phone: userData.phone,
      password: pwd,
      businessId: newBizId,
      role: 'owner',
      createdAt: new Date().toISOString()
    };

    // Add business and user to local state
    setBusinesses(prev => [...prev, newBusiness]);
    setUsers(prev => {
      const others = prev.filter(u => u.id !== stableUserId && u.firebaseUid !== firebaseUid);
      return [...others, newUser];
    });
    setCurrentUserId(stableUserId);
    setActiveBusinessIdState(newBizId);

    // Save business to Firestore (await to ensure it's there before next login)
    await firestoreService.saveBusiness({ ...newBusiness, ownerUid: firebaseUid });

    addToast({
      type: 'success',
      title: 'Account & Business Created!',
      message: `Welcome ${userData.fullName}! Your private dashboard for "${newBusiness.name}" is ready.`
    });

    return newBizId;
  };

  // Firebase connect
  const connectFirebase = async (config: FirebaseConfig): Promise<boolean> => {
    try {
      const { isConnected } = initializeFirebase(config);
      if (isConnected) {
        saveFirebaseConfig(config);
        setIsFirebaseConnected(true);
        setFirebaseProjectId(config.projectId);
        addToast({
          type: 'success',
          title: 'Connected to Firebase',
          message: `Cloud Firestore & Authentication active on project "${config.projectId}".`
        });
        return true;
      }
      return false;
    } catch (err) {
      console.error(err);
      addToast({
        type: 'error',
        title: 'Connection Failed',
        message: 'Could not connect to Firebase. Check credentials.'
      });
      return false;
    }
  };

  const disconnectFirebase = () => {
    clearFirebaseConfig();
    setIsFirebaseConnected(false);
    setFirebaseProjectId(null);
    addToast({
      type: 'info',
      title: 'Cloud Disconnected',
      message: 'Workspace is operating in high-performance local storage mode.'
    });
  };

  const syncToCloud = async (): Promise<{ success: boolean; count: number; error?: string }> => {
    const res = await firestoreService.syncLocalToCloud({
      businesses,
      products: allProducts,
      customers: allCustomers,
      receipts: allReceipts
    });
    if (res.success) {
      addToast({
        type: 'success',
        title: 'Cloud Sync Complete',
        message: `${res.count} records successfully synchronized to Cloud Firestore.`
      });
    } else {
      addToast({
        type: 'error',
        title: 'Cloud Sync Issue',
        message: res.error || 'Failed to sync with Firestore.'
      });
    }
    return res;
  };

  const syncFromCloud = async (): Promise<boolean> => {
    const cloudData = await firestoreService.fetchAllForBusiness(activeBusiness.id);
    if (cloudData) {
      if (cloudData.business) {
        setBusinesses(prev => prev.map(b => b.id === cloudData.business!.id ? cloudData.business! : b));
      }
      if (cloudData.products.length > 0) {
        setAllProducts(prev => {
          const others = prev.filter(p => p.businessId !== activeBusiness.id);
          return [...others, ...cloudData.products];
        });
      }
      if (cloudData.customers.length > 0) {
        setAllCustomers(prev => {
          const others = prev.filter(c => c.businessId !== activeBusiness.id);
          return [...others, ...cloudData.customers];
        });
      }
      if (cloudData.receipts.length > 0) {
        setAllReceipts(prev => {
          const others = prev.filter(r => r.businessId !== activeBusiness.id);
          return [...others, ...cloudData.receipts];
        });
      }
      addToast({
        type: 'success',
        title: 'Cloud Data Pulled',
        message: 'Workspace refreshed from Cloud Firestore.'
      });
      return true;
    }
    return false;
  };

  // Business operations
  const registerNewBusiness = (businessData: Omit<BusinessProfile, 'id' | 'createdAt'>): string => {
    const newId = 'biz-' + Date.now();
    const newBusiness: BusinessProfile = {
      ...businessData,
      id: newId,
      createdAt: new Date().toISOString(),
    };

    setBusinesses(prev => [...prev, newBusiness]);
    setActiveBusinessIdState(newId);
    
    // Cloud sync
    firestoreService.saveBusiness({ ...newBusiness, ownerUid: currentUser?.firebaseUid });

    addToast({
      type: 'success',
      title: 'Business Registered Successfully!',
      message: `Welcome to ${newBusiness.name}. Your independent workspace is ready.`
    });
    return newId;
  };

  const updateBusinessProfile = (updates: Partial<BusinessProfile>) => {
    let updatedBiz: BusinessProfile | null = null;
    setBusinesses(prev => prev.map(biz => {
      if (biz.id === activeBusiness.id) {
        updatedBiz = { ...biz, ...updates };
        return updatedBiz;
      }
      return biz;
    }));

    if (updatedBiz) {
      const finalBiz = updatedBiz as BusinessProfile;
      firestoreService.saveBusiness({ ...finalBiz, ownerUid: currentUser?.firebaseUid });
    }

    addToast({
      type: 'success',
      title: 'Profile Updated',
      message: 'Business information was successfully saved.'
    });
  };

  const updateBrandingSettings = (updates: Partial<BusinessProfile['brandingSettings']>) => {
    let updatedBiz: BusinessProfile | null = null;
    setBusinesses(prev => prev.map(biz => {
      if (biz.id === activeBusiness.id) {
        updatedBiz = {
          ...biz,
          brandingSettings: {
            ...biz.brandingSettings,
            ...updates
          }
        };
        return updatedBiz;
      }
      return biz;
    }));

    if (updatedBiz) {
      const finalBiz = updatedBiz as BusinessProfile;
      firestoreService.saveBusiness({ ...finalBiz, ownerUid: currentUser?.firebaseUid });
    }

    addToast({
      type: 'success',
      title: 'Branding Saved',
      message: 'Receipt styling and template preferences updated.'
    });
  };

  const switchBusiness = (id: string) => {
    const target = businesses.find(b => b.id === id);
    if (target) {
      setActiveBusinessIdState(id);
      addToast({
        type: 'info',
        title: 'Workspace Switched',
        message: `Now managing ${target.name}`
      });
    }
  };

  const deleteBusiness = (id: string) => {
    if (businesses.length <= 1) {
      addToast({
        type: 'error',
        title: 'Action Denied',
        message: 'Cannot delete the only business workspace.'
      });
      return;
    }
    const remaining = businesses.filter(b => b.id !== id);
    setBusinesses(remaining);
    setActiveBusinessIdState(remaining[0].id);
    addToast({
      type: 'info',
      title: 'Workspace Removed',
      message: 'The selected business workspace was removed.'
    });
  };

  const resetToSampleData = () => {
    setBusinesses([INITIAL_BUSINESS]);
    setUsers(INITIAL_USERS);
    setCurrentUserId(INITIAL_USERS[0].id);
    setActiveBusinessIdState(INITIAL_BUSINESS.id);
    setAllProducts(INITIAL_PRODUCTS);
    setAllCustomers(INITIAL_CUSTOMERS);
    setAllReceipts(INITIAL_RECEIPTS);
    setDismissedSuggestionIds([]);
    addToast({
      type: 'info',
      title: 'Sample Data Restored',
      message: 'Loaded Tanveer pharmacy business data.'
    });
  };

  const clearAllData = () => {
    const freshBiz: BusinessProfile = {
      id: 'biz-' + Date.now(),
      name: 'My New Business',
      category: 'General Store',
      phone: '',
      currency: 'USD',
      currencySymbol: '$',
      defaultTaxRate: 0,
      owner: {
        fullName: currentUser?.fullName || 'Business Owner',
        phone: currentUser?.phone || '',
        email: currentUser?.email || 'owner@example.com'
      },
      brandingSettings: DEFAULT_BRANDING_SETTINGS,
      createdAt: new Date().toISOString()
    };
    setBusinesses([freshBiz]);
    setActiveBusinessIdState(freshBiz.id);
    setAllProducts([]);
    setAllCustomers([]);
    setAllReceipts([]);
    setDismissedSuggestionIds([]);
    addToast({
      type: 'info',
      title: 'Fresh Workspace Created',
      message: 'All previous data cleared. Ready for your custom setup.'
    });
  };

  // Product Operations
  const addProduct = (productData: Omit<Product, 'id' | 'businessId' | 'createdAt' | 'updatedAt'>): Product => {
    const newProduct: Product = {
      ...productData,
      id: 'prod-' + Date.now(),
      businessId: activeBusiness.id,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    setAllProducts(prev => [newProduct, ...prev]);
    firestoreService.saveProduct({ ...newProduct, ownerUid: currentUser?.firebaseUid });
    addToast({
      type: 'success',
      title: 'Product Added',
      message: `${newProduct.name} is now available in your catalog.`
    });
    return newProduct;
  };

  const updateProduct = (id: string, updates: Partial<Product>) => {
    let updatedProd: Product | null = null;
    setAllProducts(prev => prev.map(p => {
      if (p.id === id) {
        updatedProd = {
          ...p,
          ...updates,
          updatedAt: new Date().toISOString()
        };
        return updatedProd;
      }
      return p;
    }));
    if (updatedProd) {
      const finalProd = updatedProd as Product;
      firestoreService.saveProduct({ ...finalProd, ownerUid: currentUser?.firebaseUid });
    }
    addToast({
      type: 'success',
      title: 'Product Updated',
      message: 'Changes saved successfully.'
    });
  };

  const deleteProduct = (id: string) => {
    setAllProducts(prev => prev.filter(p => p.id !== id));
    firestoreService.deleteProduct(id);
    addToast({
      type: 'info',
      title: 'Product Removed',
      message: 'Item removed from your catalog.'
    });
  };

  const adjustStock = (id: string, delta: number) => {
    let updatedProd: Product | null = null;
    setAllProducts(prev => prev.map(p => {
      if (p.id === id) {
        const nextStock = Math.max(0, p.stock + delta);
        updatedProd = {
          ...p,
          stock: nextStock,
          updatedAt: new Date().toISOString()
        };
        return updatedProd;
      }
      return p;
    }));
    if (updatedProd) {
      const finalProd = updatedProd as Product;
      firestoreService.saveProduct({ ...finalProd, ownerUid: currentUser?.firebaseUid });
    }
  };

  // Customer Operations
  const addCustomer = (customerData: Omit<Customer, 'id' | 'businessId' | 'createdAt'>): Customer => {
    const newCustomer: Customer = {
      ...customerData,
      id: 'cust-' + Date.now(),
      businessId: activeBusiness.id,
      createdAt: new Date().toISOString()
    };
    setAllCustomers(prev => [newCustomer, ...prev]);
    firestoreService.saveCustomer({ ...newCustomer, ownerUid: currentUser?.firebaseUid });
    addToast({
      type: 'success',
      title: 'Customer Registered',
      message: `${newCustomer.name} added to your customer directory.`
    });
    return newCustomer;
  };

  const updateCustomer = (id: string, updates: Partial<Customer>) => {
    let updatedCust: Customer | null = null;
    setAllCustomers(prev => prev.map(c => {
      if (c.id === id) {
        updatedCust = { ...c, ...updates };
        return updatedCust;
      }
      return c;
    }));
    if (updatedCust) {
      const finalCust = updatedCust as Customer;
      firestoreService.saveCustomer({ ...finalCust, ownerUid: currentUser?.firebaseUid });
    }
    addToast({
      type: 'success',
      title: 'Customer Updated',
      message: 'Customer information updated successfully.'
    });
  };

  const deleteCustomer = (id: string) => {
    setAllCustomers(prev => prev.filter(c => c.id !== id));
    firestoreService.deleteCustomer(id);
    addToast({
      type: 'info',
      title: 'Customer Deleted',
      message: 'Record removed from directory.'
    });
  };

  // Receipt Operations
  const createReceipt = (receiptData: Omit<Receipt, 'id' | 'businessId' | 'createdAt'>): Receipt => {
    const newReceipt: Receipt = {
      ...receiptData,
      id: 'rec-' + Date.now(),
      businessId: activeBusiness.id,
      createdAt: new Date().toISOString()
    };

    // Auto deduct product stock
    receiptData.items.forEach(item => {
      if (item.productId) {
        adjustStock(item.productId, -item.quantity);
      }
    });

    // Auto increment next receipt number
    const currentNum = activeBusiness.brandingSettings.nextReceiptNumber || 1000;
    updateBrandingSettings({ nextReceiptNumber: currentNum + 1 });

    setAllReceipts(prev => [newReceipt, ...prev]);
    firestoreService.saveReceipt({ ...newReceipt, ownerUid: currentUser?.firebaseUid });

    addToast({
      type: 'success',
      title: 'Receipt Created!',
      message: `Receipt #${newReceipt.receiptNumber} generated & saved to Firestore.`
    });

    return newReceipt;
  };

  const updateReceipt = (id: string, updates: Partial<Receipt>) => {
    let updatedRec: Receipt | null = null;
    setAllReceipts(prev => prev.map(r => {
      if (r.id === id) {
        updatedRec = { ...r, ...updates };
        return updatedRec;
      }
      return r;
    }));
    if (updatedRec) {
      const finalRec = updatedRec as Receipt;
      firestoreService.saveReceipt({ ...finalRec, ownerUid: currentUser?.firebaseUid });
    }
    addToast({
      type: 'success',
      title: 'Receipt Updated',
      message: 'Receipt details updated.'
    });
  };

  const deleteReceipt = (id: string) => {
    setAllReceipts(prev => prev.filter(r => r.id !== id));
    firestoreService.deleteReceipt(id);
    addToast({
      type: 'info',
      title: 'Receipt Deleted',
      message: 'Receipt record removed from history.'
    });
  };

  const markReceiptStatus = (id: string, status: Receipt['paymentStatus'], amountPaid?: number) => {
    let updatedRec: Receipt | null = null;
    setAllReceipts(prev => prev.map(r => {
      if (r.id === id) {
        const paid = amountPaid !== undefined ? amountPaid : (status === 'Paid' ? r.grandTotal : 0);
        updatedRec = {
          ...r,
          paymentStatus: status,
          amountPaid: paid,
          balanceDue: Math.max(0, r.grandTotal - paid)
        };
        return updatedRec;
      }
      return r;
    }));
    if (updatedRec) {
      const finalRec = updatedRec as Receipt;
      firestoreService.saveReceipt({ ...finalRec, ownerUid: currentUser?.firebaseUid });
    }
    addToast({
      type: 'success',
      title: 'Payment Status Updated',
      message: `Receipt status changed to ${status}.`
    });
  };

  // Suggestions Engine
  const suggestions = useMemo<SmartSuggestion[]>(() => {
    const list: SmartSuggestion[] = [];

    if (!activeBusiness.logoUrl || activeBusiness.logoUrl.trim() === '') {
      list.push({
        id: 'sug-logo',
        title: 'Upload Official Business Logo',
        description: 'Give your receipts an instant professional identity by uploading your company logo.',
        category: 'profile',
        actionType: 'open-profile',
        isDismissed: dismissedSuggestionIds.includes('sug-logo'),
        priority: 'high'
      });
    }

    if (!activeBusiness.address || !activeBusiness.phone) {
      list.push({
        id: 'sug-address',
        title: 'Complete Your Business Contact Info',
        description: 'Include your official store address and phone number to display on receipts.',
        category: 'profile',
        actionType: 'open-profile',
        isDismissed: dismissedSuggestionIds.includes('sug-address'),
        priority: 'high'
      });
    }

    if (products.length < 3) {
      list.push({
        id: 'sug-products',
        title: 'Add at least 3 Products or Services',
        description: 'Populate your catalog so you can rapidly generate receipts in one click.',
        category: 'inventory',
        actionType: 'add-product',
        isDismissed: dismissedSuggestionIds.includes('sug-products'),
        priority: 'high'
      });
    }

    if (customers.length < 1) {
      list.push({
        id: 'sug-customers',
        title: 'Register Your First Customer',
        description: 'Build your client directory to track purchase histories and outstanding balances.',
        category: 'customer',
        actionType: 'add-customer',
        isDismissed: dismissedSuggestionIds.includes('sug-customers'),
        priority: 'medium'
      });
    }

    const lowStockItems = products.filter(p => p.type === 'physical' && p.stock <= p.lowStockThreshold);
    if (lowStockItems.length > 0) {
      list.push({
        id: 'sug-low-stock',
        title: `${lowStockItems.length} Product${lowStockItems.length > 1 ? 's' : ''} Running Low on Stock`,
        description: `Items like "${lowStockItems[0].name}" have reached the threshold. Consider restocking.`,
        category: 'inventory',
        actionType: 'add-product',
        isDismissed: dismissedSuggestionIds.includes('sug-low-stock'),
        priority: 'high'
      });
    }

    const unpaidReceipts = receipts.filter(r => r.paymentStatus === 'Pending' || r.paymentStatus === 'Partially Paid');
    if (unpaidReceipts.length > 0) {
      const pendingTotal = unpaidReceipts.reduce((acc, r) => acc + r.balanceDue, 0);
      list.push({
        id: 'sug-pending-payments',
        title: `${activeBusiness.currencySymbol}${pendingTotal.toFixed(2)} Pending Payment Collection`,
        description: `You have ${unpaidReceipts.length} unpaid or partial receipt${unpaidReceipts.length > 1 ? 's' : ''} awaiting settlement.`,
        category: 'finance',
        actionType: 'settings',
        isDismissed: dismissedSuggestionIds.includes('sug-pending-payments'),
        priority: 'medium'
      });
    }

    if (receipts.length === 0) {
      list.push({
        id: 'sug-first-receipt',
        title: 'Generate Your First Smart Receipt',
        description: 'Experience instant automated tax, discounts, and print-ready PDF export.',
        category: 'receipt',
        actionType: 'create-receipt',
        isDismissed: dismissedSuggestionIds.includes('sug-first-receipt'),
        priority: 'high'
      });
    }

    return list;
  }, [activeBusiness, products, customers, receipts, dismissedSuggestionIds]);

  const dismissSuggestion = (id: string) => {
    setDismissedSuggestionIds(prev => [...prev, id]);
  };

  const totalChecklistCount = 6;
  const completedChecklistCount = useMemo(() => {
    let count = 0;
    if (activeBusiness.logoUrl && activeBusiness.logoUrl.trim() !== '') count++;
    if (activeBusiness.address && activeBusiness.phone) count++;
    if (products.length >= 3) count++;
    if (customers.length >= 1) count++;
    if (receipts.length >= 1) count++;
    if (activeBusiness.taxNumber) count++;
    return count;
  }, [activeBusiness, products, customers, receipts]);

  return (
    <BusinessContext.Provider
      value={{
        currentView,
        setCurrentView,
        selectedReceiptId,
        setSelectedReceiptId,
        isRegisterModalOpen,
        setIsRegisterModalOpen,
        isQuickPreviewModalOpen,
        setIsQuickPreviewModalOpen,
        users,
        currentUser,
        authLoading,
        loginUser,
        loginWithGoogle,
        sendPhoneOtp,
        confirmPhoneOtp,
        logoutUser,
        registerUserAndBusiness,
        isFirebaseConnected,
        firebaseProjectId,
        connectFirebase,
        disconnectFirebase,
        syncToCloud,
        syncFromCloud,
        businesses,
        activeBusiness,
        setActiveBusinessId: setActiveBusinessIdState,
        registerNewBusiness,
        updateBusinessProfile,
        updateBrandingSettings,
        switchBusiness,
        deleteBusiness,
        resetToSampleData,
        clearAllData,
        products,
        addProduct,
        updateProduct,
        deleteProduct,
        adjustStock,
        customers,
        addCustomer,
        updateCustomer,
        deleteCustomer,
        receipts,
        createReceipt,
        updateReceipt,
        deleteReceipt,
        markReceiptStatus,
        suggestions,
        dismissSuggestion,
        completedChecklistCount,
        totalChecklistCount,
        toasts,
        addToast,
        removeToast,
      }}
    >
      {children}
    </BusinessContext.Provider>
  );
};

export const useBusiness = () => {
  const context = useContext(BusinessContext);
  if (!context) {
    throw new Error('useBusiness must be used within a BusinessProvider');
  }
  return context;
};
