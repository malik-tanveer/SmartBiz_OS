import React, { createContext, useContext, useState, useEffect, useMemo, useCallback, useRef } from 'react';
import { 
  BusinessProfile, 
  Product, 
  Customer, 
  Receipt, 
  ToastMessage, 
  SmartSuggestion,
  BusinessCategory,
  UserAccount,
  TeamInvitation,
  TeamRole,
  BusinessActivity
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
  isDemoMode: boolean;
  workspaceBasePath: string;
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
    businessData: Omit<BusinessProfile, 'id' | 'createdAt'>,
    teamMembers?: { fullName: string; email: string; role: TeamRole }[]
  ) => Promise<string>;
  joinTeamInvitation: (inviteId: string, email: string, password: string) => Promise<{ success: boolean; verificationRequired?: boolean; message?: string }>;
  inviteTeamMember: (member: { fullName: string; email: string; role: TeamRole }) => Promise<TeamInvitation>;
  getTeamInvitations: () => Promise<TeamInvitation[]>;
  revokeTeamInvitation: (inviteId: string) => Promise<void>;
  activities: BusinessActivity[];

  // Firebase / Firestore Cloud Sync
  isFirebaseConnected: boolean;
  firebaseProjectId: string | null;
  pendingCloudWriteCount: number;
  isSyncingCloudWrites: boolean;
  isRefreshingWorkspace: boolean;
  retryCloudWrites: () => Promise<void>;
  refreshWorkspace: (options?: { onAfterRefresh?: () => Promise<void> | void; label?: string }) => Promise<boolean>;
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
  PENDING_CLOUD_WRITES: 'smartbiz_pending_cloud_writes_v1',
};

type CloudCollection = 'businesses' | 'products' | 'customers' | 'receipts';
interface PendingCloudWrite {
  id: string;
  ownerUid: string;
  collection: CloudCollection;
  operation: 'save' | 'delete';
  docId: string;
  payload?: any;
  label: string;
  createdAt: string;
  attempts: number;
}

export const BusinessProvider: React.FC<{ children: React.ReactNode; demoMode?: boolean }> = ({ children, demoMode = false }) => {
  const [currentView, setCurrentView] = useState<ActiveView>('dashboard');
  const [selectedReceiptId, setSelectedReceiptId] = useState<string | null>(null);
  const [isRegisterModalOpen, setIsRegisterModalOpen] = useState(false);
  const [isQuickPreviewModalOpen, setIsQuickPreviewModalOpen] = useState(false);

  // Auth loading state
  const [authLoading, setAuthLoading] = useState(!demoMode);
  const registrationInProgressRef = useRef(false);

  // Users State — start empty; demo users only load on explicit reset
  const [users, setUsers] = useState<UserAccount[]>(() => {
    if (demoMode) return INITIAL_USERS.map(user => ({ ...user, password: undefined }));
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
    if (demoMode) return INITIAL_USERS[0]?.id || null;
    const saved = localStorage.getItem(STORAGE_KEYS.CURRENT_USER_ID);
    return saved || null;
  });

  // Current User resolution
  const currentUser = useMemo(() => {
    if (!currentUserId) return null;
    return users.find(u => u.id === currentUserId) || null;
  }, [users, currentUserId]);

  const [isFirebaseConnected, setIsFirebaseConnected] = useState<boolean>(!demoMode);
  const [firebaseProjectId, setFirebaseProjectId] = useState<string | null>(demoMode ? null : 'smartbiz-os-92c8b');

  // Businesses State
  const [businesses, setBusinesses] = useState<BusinessProfile[]>(() => {
    if (demoMode) return [INITIAL_BUSINESS];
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
    if (demoMode) return INITIAL_BUSINESS.id;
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
    if (demoMode) return INITIAL_PRODUCTS;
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
    if (demoMode) return INITIAL_CUSTOMERS;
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
    if (demoMode) return INITIAL_RECEIPTS;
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
    if (demoMode) return [];
    const saved = localStorage.getItem(STORAGE_KEYS.DISMISSED_SUGGESTIONS);
    return saved ? JSON.parse(saved) : [];
  });

  // Toasts
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [activities, setActivities] = useState<BusinessActivity[]>([]);
  const [pendingCloudWrites, setPendingCloudWrites] = useState<PendingCloudWrite[]>(() => {
    if (demoMode) return [];
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEYS.PENDING_CLOUD_WRITES) || '[]');
    } catch {
      return [];
    }
  });
  const [isSyncingCloudWrites, setIsSyncingCloudWrites] = useState(false);
  const [isRefreshingWorkspace, setIsRefreshingWorkspace] = useState(false);
  const pendingWritesRef = useRef(pendingCloudWrites);
  const isFlushingWritesRef = useRef(false);
  const retryTimerRef = useRef<number | null>(null);

  // Toast helper
  const addToast = useCallback((toast: Omit<ToastMessage, 'id'>) => {
    const id = 'toast-' + Date.now() + '-' + Math.random().toString(36).substring(2, 6);
    setToasts(prev => [...prev, { ...toast, id }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 4500);
  }, []);

  const updatePendingWrites = useCallback((next: PendingCloudWrite[]) => {
    pendingWritesRef.current = next;
    setPendingCloudWrites(next);
    if (!demoMode) {
      try {
        localStorage.setItem(STORAGE_KEYS.PENDING_CLOUD_WRITES, JSON.stringify(next));
      } catch (error) {
        console.error('Could not persist pending cloud writes:', error);
      }
    }
  }, [demoMode]);

  const flushPendingCloudWrites = useCallback(async () => {
    const uid = currentUser?.firebaseUid;
    if (demoMode || !uid || !navigator.onLine || !firestoreService.isReady() || isFlushingWritesRef.current) return;
    isFlushingWritesRef.current = true;
    setIsSyncingCloudWrites(true);
    let syncedCount = 0;
    let failedTask: PendingCloudWrite | null = null;

    try {
      while (pendingWritesRef.current.some(task => task.ownerUid === uid)) {
        const task = pendingWritesRef.current.find(item => item.ownerUid === uid)!;
        try {
          let saved = false;
          if (task.collection === 'businesses' && task.operation === 'save') saved = await firestoreService.saveBusiness(task.payload);
          if (task.collection === 'products') saved = task.operation === 'save' ? await firestoreService.saveProduct(task.payload) : await firestoreService.deleteProduct(task.docId);
          if (task.collection === 'customers') saved = task.operation === 'save' ? await firestoreService.saveCustomer(task.payload) : await firestoreService.deleteCustomer(task.docId);
          if (task.collection === 'receipts') saved = task.operation === 'save' ? await firestoreService.saveReceipt(task.payload) : await firestoreService.deleteReceipt(task.docId);
          if (!saved) throw new Error('Cloud service did not confirm the write.');
          updatePendingWrites(pendingWritesRef.current.filter(item => item.id !== task.id));
          syncedCount++;
        } catch (error) {
          console.error(`Cloud sync retry failed for ${task.label}:`, error);
          const nextAttempt = task.attempts + 1;
          failedTask = { ...task, attempts: nextAttempt };
          updatePendingWrites(pendingWritesRef.current.map(item => item.id === task.id ? failedTask! : item));
          break;
        }
      }
    } finally {
      isFlushingWritesRef.current = false;
      setIsSyncingCloudWrites(false);
    }

    if (failedTask) {
      if (failedTask.attempts === 1) {
        addToast({ type: 'error', title: 'Sync still pending', message: `${failedTask.label} is saved on this device. We will retry automatically when the connection is available.` });
      }
      if (failedTask.attempts <= 6 && navigator.onLine) {
        const delay = Math.min(60_000, 2 ** failedTask.attempts * 1_000);
        retryTimerRef.current = window.setTimeout(() => { void flushPendingCloudWrites(); }, delay);
      }
    } else if (syncedCount > 0) {
      addToast({ type: 'success', title: 'Changes synced', message: `${syncedCount} pending change${syncedCount === 1 ? '' : 's'} saved to your cloud workspace.` });
    }
  }, [addToast, currentUser?.firebaseUid, demoMode, updatePendingWrites]);

  const trackCloudWrite = (write: Omit<PendingCloudWrite, 'id' | 'ownerUid' | 'createdAt' | 'attempts'>) => {
    if (demoMode || !currentUser?.firebaseUid) return;
    const task: PendingCloudWrite = {
      ...write,
      id: `${write.collection}:${write.docId}:${Date.now()}:${Math.random().toString(36).slice(2, 7)}`,
      ownerUid: currentUser?.firebaseUid || '',
      createdAt: new Date().toISOString(),
      attempts: 0,
    };
    // Keep only the latest operation for a given record while offline.
    const next = [...pendingWritesRef.current.filter(item => !(item.ownerUid === task.ownerUid && item.collection === task.collection && item.docId === task.docId)), task];
    updatePendingWrites(next);
    void flushPendingCloudWrites();
  };

  useEffect(() => {
    if (demoMode) return;
    const onOnline = () => { void flushPendingCloudWrites(); };
    window.addEventListener('online', onOnline);
    return () => window.removeEventListener('online', onOnline);
  }, [demoMode, flushPendingCloudWrites]);

  useEffect(() => {
    if (!authLoading && currentUser?.firebaseUid && isFirebaseConnected) void flushPendingCloudWrites();
  }, [authLoading, currentUser?.firebaseUid, isFirebaseConnected, flushPendingCloudWrites]);

  const retryCloudWrites = useCallback(async () => {
    const uid = currentUser?.firebaseUid;
    if (!uid) return;
    updatePendingWrites(pendingWritesRef.current.map(task => task.ownerUid === uid ? { ...task, attempts: 0 } : task));
    await flushPendingCloudWrites();
  }, [currentUser?.firebaseUid, flushPendingCloudWrites, updatePendingWrites]);

  const removeToast = (id: string) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  };

  // 
  // Firebase Initialization & Real-Time Sync
  // ─────────────────────────────────────────────────────
  useEffect(() => {
    if (demoMode) return;
    const storedCfg = getStoredFirebaseConfig();
    const { isConnected } = initializeFirebase(storedCfg);
    setIsFirebaseConnected(isConnected);
    if (isConnected && storedCfg) {
      setFirebaseProjectId(storedCfg.projectId);
    }
    if (!isConnected) {
      setAuthLoading(false);
      return;
    }

    // Listen for Firebase Auth state changes
    const unsubscribe = authService.onAuthChange(async (firebaseUser) => {
      if (firebaseUser && registrationInProgressRef.current) {
        setAuthLoading(false);
        return;
      }
      if (firebaseUser) {
        try {
          await ensureUserBusinessProfile(firebaseUser.uid, firebaseUser.displayName || 'Business Owner', firebaseUser.email || '', firebaseUser.phoneNumber || '');
        } catch (error) {
          console.error('Error restoring user session from Cloud Firestore:', error);
          setCurrentUserId(null);
        }
      } else {
        setCurrentUserId(null);
      }
      setAuthLoading(false);
    });

    return () => unsubscribe();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Keep this account's workspace live across devices while signed in.
  const mergePendingWrites = <T extends { id: string }>(collection: CloudCollection, cloudItems: T[], businessId: string): T[] => {
    let merged = [...cloudItems];
    pendingWritesRef.current
      .filter(task => task.ownerUid === currentUser?.firebaseUid && task.collection === collection)
      .forEach(task => {
        const payloadBusinessId = task.collection === 'businesses' ? task.docId : task.payload?.businessId;
        if (payloadBusinessId !== businessId) return;
        merged = merged.filter(item => item.id !== task.docId);
        if (task.operation === 'save' && task.payload) merged.push(task.payload as T);
      });
    return merged;
  };

  useEffect(() => {
    if (demoMode) return;
    const businessId = currentUser?.businessId;
    if (!businessId) return;
    return firestoreService.subscribeBusinessData(businessId, {
      onBusiness: business => {
        const pending = pendingWritesRef.current.find(task => task.ownerUid === currentUser?.firebaseUid && task.collection === 'businesses' && task.docId === businessId);
        const latest = pending?.operation === 'save' ? pending.payload as BusinessProfile : business;
        if (latest) setBusinesses(prev => [...prev.filter(item => item.id !== businessId), latest]);
      },
      onProducts: cloudProducts => setAllProducts(prev => [...prev.filter(item => item.businessId !== businessId), ...mergePendingWrites('products', cloudProducts, businessId)]),
      onCustomers: cloudCustomers => setAllCustomers(prev => [...prev.filter(item => item.businessId !== businessId), ...mergePendingWrites('customers', cloudCustomers, businessId)]),
      onReceipts: cloudReceipts => setAllReceipts(prev => [...prev.filter(item => item.businessId !== businessId), ...mergePendingWrites('receipts', cloudReceipts, businessId)])
    });
  }, [currentUser?.businessId, currentUser?.firebaseUid, demoMode]);

  // Persist to localStorage
  useEffect(() => {
    if (demoMode) return;
    localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));
  }, [users]);

  useEffect(() => {
    if (demoMode) return;
    if (currentUserId) {
      localStorage.setItem(STORAGE_KEYS.CURRENT_USER_ID, currentUserId);
    } else {
      localStorage.removeItem(STORAGE_KEYS.CURRENT_USER_ID);
    }
  }, [currentUserId]);

  useEffect(() => {
    if (demoMode) return;
    localStorage.setItem(STORAGE_KEYS.BUSINESSES, JSON.stringify(businesses));
  }, [businesses]);

  useEffect(() => {
    if (demoMode) return;
    localStorage.setItem(STORAGE_KEYS.ACTIVE_ID, activeBusinessId);
  }, [activeBusinessId]);

  useEffect(() => {
    if (demoMode) return;
    localStorage.setItem(STORAGE_KEYS.PRODUCTS, JSON.stringify(allProducts));
  }, [allProducts]);

  useEffect(() => {
    if (demoMode) return;
    localStorage.setItem(STORAGE_KEYS.CUSTOMERS, JSON.stringify(allCustomers));
  }, [allCustomers]);

  useEffect(() => {
    if (demoMode) return;
    localStorage.setItem(STORAGE_KEYS.RECEIPTS, JSON.stringify(allReceipts));
  }, [allReceipts]);

  useEffect(() => {
    if (demoMode) return;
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

  const recordActivity = (activity: Omit<BusinessActivity, 'id' | 'businessId' | 'actorUid' | 'actorName' | 'actorRole' | 'createdAt'>) => {
    if (demoMode || !currentUser?.firebaseUid) return;
    const entry: Omit<BusinessActivity, 'id'> = {
      ...activity,
      businessId: currentUser.businessId,
      actorUid: currentUser.firebaseUid,
      actorName: currentUser.fullName,
      actorRole: currentUser.role,
      createdAt: new Date().toISOString(),
    };
    void firestoreService.createBusinessActivity(entry).then(saved => {
      setActivities(prev => [saved, ...prev].slice(0, 100));
    }).catch(error => {
      console.error('Could not save activity log:', error);
    });
  };

  const isOwner = currentUser?.role === 'owner';
  const canManageRecords = isOwner || currentUser?.role === 'manager';
  const denyRoleAction = (message: string) => addToast({ type: 'error', title: 'Permission required', message });

  useEffect(() => {
    if (demoMode || !currentUser?.businessId || currentUser.role !== 'owner') {
      setActivities([]);
      return;
    }
    return firestoreService.subscribeBusinessActivity(currentUser.businessId, setActivities);
  }, [currentUser?.businessId, currentUser?.role, demoMode]);

  // Helper to ensure a new or returning user has their active business profile loaded from Firestore or created
  const ensureUserBusinessProfile = async (
    firebaseUid: string,
    fullName: string,
    email: string,
    phone: string
  ): Promise<{ userId: string; businessId: string }> => {
    let existing = await firestoreService.getUserProfile(firebaseUid);
    if (!existing?.businessId) {
      const owned = await firestoreService.fetchAllForUser(firebaseUid);
      if (owned?.businesses.length === 1) {
        const recoveredBusiness = owned.businesses[0];
        const recovered = await firestoreService.saveUserProfile(firebaseUid, {
          fullName: recoveredBusiness.owner.fullName || fullName,
          email: (recoveredBusiness.owner.email || email).trim().toLowerCase(),
          phone: recoveredBusiness.owner.phone || phone,
          businessId: recoveredBusiness.id,
          role: 'owner',
          createdAt: recoveredBusiness.createdAt
        });
        if (recovered) existing = await firestoreService.getUserProfile(firebaseUid);
      }
    }
    if (!existing?.businessId) {
      throw new Error('No business is registered for this account yet. Please complete business setup first.');
    }

    const role: UserAccount['role'] = existing.role === 'manager' || existing.role === 'employee' ? existing.role : 'owner';
    let cloudData: Awaited<ReturnType<typeof firestoreService.fetchAllForBusiness>> = null;
    if (role === 'owner') {
      const ownedBusiness = await firestoreService.fetchAllForBusiness(existing.businessId);
      if (!ownedBusiness?.business || (ownedBusiness.business as BusinessProfile & { ownerUid?: string }).ownerUid !== firebaseUid) {
        throw new Error('Your registered business could not be loaded for this account.');
      }
      cloudData = ownedBusiness;
    } else {
      const invitation = existing.invitationId ? await firestoreService.getTeamInvitation(existing.invitationId) : null;
      if (!invitation || invitation.status !== 'accepted' || invitation.acceptedUid !== firebaseUid || invitation.businessId !== existing.businessId || invitation.role !== role) {
        throw new Error('Your team access is no longer active. Ask the Owner for a new invitation.');
      }
      cloudData = await firestoreService.fetchAllForBusiness(existing.businessId);
    }

    if (!cloudData?.business) {
      throw new Error('Your registered business could not be loaded for this account.');
    }

    const stableUserId = 'user-fb-' + firebaseUid;
    const restoredUser: UserAccount = {
      id: stableUserId,
      firebaseUid,
      fullName: existing.fullName || fullName || 'Business Owner',
      email: (existing.email || email || '').trim().toLowerCase(),
      phone: existing.phone || phone || '',
      businessId: existing.businessId,
      role,
      createdAt: existing.createdAt || new Date().toISOString()
    };

    setUsers(prev => [...prev.filter(u => u.firebaseUid !== firebaseUid && u.id !== stableUserId), restoredUser]);
    setBusinesses(prev => [...prev.filter(b => b.id !== cloudData.business!.id), cloudData.business!]);
    setAllProducts(prev => [...prev.filter(p => p.businessId !== existing.businessId), ...cloudData.products]);
    setAllCustomers(prev => [...prev.filter(c => c.businessId !== existing.businessId), ...cloudData.customers]);
    setAllReceipts(prev => [...prev.filter(r => r.businessId !== existing.businessId), ...cloudData.receipts]);
    setActiveBusinessIdState(existing.businessId);
    setCurrentUserId(stableUserId);

    return { userId: stableUserId, businessId: existing.businessId };
  };
  // Authentication Handlers (Email, Google, Phone SMS
  // ─────────────────────────────────────────────────────

  // 1. Email / Password Login
  const loginUser = async (email: string, password?: string): Promise<{ success: boolean; message?: string }> => {
    const trimmedEmail = email.trim().toLowerCase();
    const pwd = password || 'password123';

    registrationInProgressRef.current = true;
    try {
      const firebaseResult = await authService.signIn(trimmedEmail, pwd);
      if (!firebaseResult.user) {
        return { success: false, message: firebaseResult.error || 'No account found. Please sign up first.' };
      }

      const { businessId } = await ensureUserBusinessProfile(
        firebaseResult.user.uid,
        firebaseResult.user.displayName || 'Business Owner',
        trimmedEmail,
        firebaseResult.user.phoneNumber || ''
      );
      const business = businesses.find(b => b.id === businessId);
      addToast({ type: 'success', title: 'Welcome back!', message: `Workspace ready: ${business?.name || 'your business'}` });
      return { success: true };
    } catch (error: any) {
      await authService.signOut();
      return { success: false, message: error?.message || 'Business setup is incomplete.' };
    } finally {
      registrationInProgressRef.current = false;
    }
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

    try {
      const { businessId } = await ensureUserBusinessProfile(user.uid, displayName, email, phone);
      const matchingBiz = businesses.find(b => b.id === businessId);
      addToast({
        type: 'success',
        title: 'Google Sign In Successful!',
        message: `Your workspace "${matchingBiz?.name || 'your business'}" is ready.`
      });
      return { success: true };
    } catch (error: any) {
      await authService.signOut();
      return { success: false, message: error?.message || 'No business setup was found for this Google account.' };
    }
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

    try {
      await ensureUserBusinessProfile(
        user.uid,
        `User ${phone.slice(-4)}`,
        `${phone.replace(/[^0-9]/g, '')}@smartbiz.com`,
        phone
      );
      addToast({ type: 'success', title: 'Phone Verified!', message: 'Your saved business workspace is ready.' });
      return { success: true };
    } catch (error: any) {
      await authService.signOut();
      return { success: false, message: error?.message || 'No business setup was found for this phone account.' };
    }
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
    businessData: Omit<BusinessProfile, 'id' | 'createdAt'>,
    teamMembers: { fullName: string; email: string; role: TeamRole }[] = []
  ): Promise<string> => {
    if (demoMode) throw new Error('Account creation is disabled in the interactive demo.');
    if (!firestoreService.isReady()) {
      throw new Error('Account services are unavailable. Please try again when Firebase is connected.');
    }

    const email = userData.email.trim().toLowerCase();
    registrationInProgressRef.current = true;
    try {
      let authResult = await authService.signUp(email, userData.password || '', userData.fullName);
      if (!authResult.user && authResult.error?.includes('already registered')) {
        const existingLogin = await authService.signIn(email, userData.password || '');
        if (!existingLogin.user) {
          throw new Error(existingLogin.error || 'This email already has an account. Log in with its password to finish setup.');
        }
        authResult = existingLogin;
      }
      if (authResult.error || !authResult.user) {
        throw new Error(authResult.error || 'Could not create your account.');
      }

      const firebaseUser = authResult.user;
      const existingProfile = await firestoreService.getUserProfile(firebaseUser.uid);
      let businessId = existingProfile?.businessId || 'biz-' + firebaseUser.uid;
      if (existingProfile?.businessId) {
        const existingBusiness = await firestoreService.fetchAllForBusiness(existingProfile.businessId);
        if (existingBusiness?.business) {
          throw new Error('This account already has a business workspace. Please log in instead.');
        }
      }
      const userId = 'user-fb-' + firebaseUser.uid;
      const createdAt = existingProfile?.createdAt || new Date().toISOString();
      const business: BusinessProfile & { ownerUid: string } = {
        ...businessData,
        id: businessId,
        ownerUid: firebaseUser.uid,
        owner: { ...businessData.owner, fullName: userData.fullName, phone: userData.phone, email, role: 'Business Owner' },
        createdAt
      };

      const profileSaved = await firestoreService.saveUserProfile(firebaseUser.uid, {
        fullName: userData.fullName,
        email,
        phone: userData.phone,
        businessId,
        role: 'owner',
        createdAt
      });
      if (!profileSaved) throw new Error('Could not save your account profile. Please try again.');

      const businessSaved = await firestoreService.saveBusiness(business);
      if (!businessSaved) throw new Error('Could not save your business profile. Please try again.');

      const inviteErrors: string[] = [];
      for (const member of teamMembers) {
        try {
          await firestoreService.createTeamInvitation({
            businessId,
            businessName: business.name,
            fullName: member.fullName.trim(),
            email: member.email.trim().toLowerCase(),
            role: member.role,
            createdByUid: firebaseUser.uid,
          });
        } catch (inviteError) {
          console.error(`Could not create ${member.role} invitation:`, inviteError);
          inviteErrors.push(member.email);
        }
      }

      const newUser: UserAccount = {
        id: userId,
        firebaseUid: firebaseUser.uid,
        fullName: userData.fullName,
        email,
        phone: userData.phone,
        businessId,
        role: 'owner',
        createdAt
      };

      setBusinesses(prev => [...prev.filter(b => b.id !== businessId), business]);
      setUsers(prev => [...prev.filter(u => u.firebaseUid !== firebaseUser.uid && u.id !== userId), newUser]);
      setAllProducts(prev => prev.filter(p => p.businessId !== businessId));
      setAllCustomers(prev => prev.filter(c => c.businessId !== businessId));
      setAllReceipts(prev => prev.filter(r => r.businessId !== businessId));
      setActiveBusinessIdState(businessId);
      setCurrentUserId(userId);

      addToast({
        type: 'success',
        title: 'Account & Business Created!',
        message: inviteErrors.length
          ? `Workspace is ready. Some invitations could not be created; you can retry them in Settings.`
          : `Welcome ${userData.fullName}! Your workspace for "${business.name}" is ready${teamMembers.length ? `, with ${teamMembers.length} team invitation${teamMembers.length === 1 ? '' : 's'}` : ''}.`
      });
      return businessId;
    } catch (error) {
      await authService.signOut();
      throw error;
    } finally {
      registrationInProgressRef.current = false;
    }
  };
  const joinTeamInvitation = async (inviteId: string, emailInput: string, password: string): Promise<{ success: boolean; verificationRequired?: boolean; message?: string }> => {
    if (demoMode || !firestoreService.isReady()) return { success: false, message: 'Team invitations need an active Firebase connection.' };
    const email = emailInput.trim().toLowerCase();
    registrationInProgressRef.current = true;
    try {
      const invitation = await firestoreService.getTeamInvitation(inviteId);
      if (!invitation || invitation.status !== 'pending') throw new Error('This invitation is expired or has already been used. Ask the Owner for a new one.');
      if (invitation.email.trim().toLowerCase() !== email) throw new Error(`This link was sent to ${invitation.email}. Sign up using that email address.`);

      let firebaseUser = authService.getCurrentUser();
      if (firebaseUser) firebaseUser = await authService.refreshCurrentUser();
      if (firebaseUser && (firebaseUser.email || '').toLowerCase() !== email) {
        await authService.signOut();
        firebaseUser = null;
      }
      if (!firebaseUser) {
        if (password.length < 6) throw new Error('Choose a password with at least 6 characters.');
        const signup = await authService.signUp(email, password, invitation.fullName);
        if (signup.user) firebaseUser = signup.user;
        else if (signup.error?.includes('already registered')) {
          const login = await authService.signIn(email, password);
          if (!login.user) throw new Error(login.error || 'This email already has an account. Enter its password to continue.');
          firebaseUser = login.user;
        } else throw new Error(signup.error || 'Could not create your team account.');
      }

      if (!firebaseUser.emailVerified) {
        await authService.sendVerificationEmail(`${window.location.origin}/join/${inviteId}`);
        return { success: false, verificationRequired: true, message: `We sent a verification link to ${email}. Verify the email, return here, then choose Continue.` };
      }

      await firestoreService.acceptTeamInvitation({
        invitation,
        uid: firebaseUser.uid,
        fullName: invitation.fullName,
        email,
        phone: firebaseUser.phoneNumber || ''
      });
      await ensureUserBusinessProfile(firebaseUser.uid, invitation.fullName, email, firebaseUser.phoneNumber || '');
      addToast({ type: 'success', title: 'Team access ready', message: `Welcome to ${invitation.businessName} as ${invitation.role}.` });
      return { success: true };
    } catch (error: any) {
      return { success: false, message: error?.message || 'Could not accept this team invitation.' };
    } finally {
      registrationInProgressRef.current = false;
    }
  };

  const getTeamInvitations = async (): Promise<TeamInvitation[]> => {
    if (currentUser?.role !== 'owner') throw new Error('Only the Owner can manage team invitations.');
    return firestoreService.listTeamInvitations(activeBusiness.id);
  };

  const inviteTeamMember = async (member: { fullName: string; email: string; role: TeamRole }): Promise<TeamInvitation> => {
    if (currentUser?.role !== 'owner' || !currentUser.firebaseUid) throw new Error('Only the Owner can invite team members.');
    const email = member.email.trim().toLowerCase();
    if (email === currentUser.email.trim().toLowerCase()) throw new Error('Use a different email for a team member.');
    const invitation = await firestoreService.createTeamInvitation({
      businessId: activeBusiness.id,
      businessName: activeBusiness.name,
      fullName: member.fullName.trim(),
      email,
      role: member.role,
      createdByUid: currentUser.firebaseUid,
    });
    recordActivity({ action: 'invited a team member', targetType: 'business', targetId: invitation.id, targetName: member.fullName, details: `${member.role} · ${email}` });
    return invitation;
  };

  const revokeTeamInvitation = async (inviteId: string): Promise<void> => {
    if (currentUser?.role !== 'owner') throw new Error('Only the Owner can change team access.');
    await firestoreService.setTeamInvitationStatus(inviteId, 'revoked');
    addToast({ type: 'success', title: 'Invitation revoked', message: 'This team link can no longer be used.' });
  };

  // Firebase connect
  const connectFirebase = async (config: FirebaseConfig): Promise<boolean> => {
    if (demoMode) return false;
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
    if (demoMode) return;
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
    if (demoMode) return { success: false, count: 0, error: 'Cloud sync is disabled in the demo.' };
    const res = await firestoreService.syncLocalToCloud({
      businesses: [{ ...activeBusiness, ownerUid: currentUser?.firebaseUid }],
      products: products.map(product => ({ ...product, ownerUid: currentUser?.firebaseUid })),
      customers: customers.map(customer => ({ ...customer, ownerUid: currentUser?.firebaseUid })),
      receipts: receipts.map(receipt => ({ ...receipt, ownerUid: currentUser?.firebaseUid }))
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

  const refreshWorkspace = useCallback(async (options?: {
    onAfterRefresh?: () => Promise<void> | void;
    label?: string;
  }): Promise<boolean> => {
    if (isRefreshingWorkspace) return false;
    setIsRefreshingWorkspace(true);
    try {
      if (demoMode) {
        if (options?.onAfterRefresh) await options.onAfterRefresh();
        addToast({
          type: 'success',
          title: 'Refreshed in Place',
          message: `${options?.label || 'Demo workspace'} updated without reloading the page.`
        });
        return true;
      }

      if (!isFirebaseConnected || !firestoreService.isReady()) {
        if (options?.onAfterRefresh) await options.onAfterRefresh();
        addToast({
          type: 'info',
          title: 'Local View Refreshed',
          message: 'Workspace data updated in place.'
        });
        return false;
      }

      await flushPendingCloudWrites();
      const cloudData = await firestoreService.fetchAllForBusiness(activeBusiness.id);
      if (!cloudData) {
        addToast({
          type: 'error',
          title: 'Refresh Failed',
          message: 'Could not reach Cloud Firestore. Your local changes remain saved on this device.'
        });
        return false;
      }

      const pendingBiz = pendingWritesRef.current.find(
        task => task.ownerUid === currentUser?.firebaseUid && task.collection === 'businesses' && task.docId === activeBusiness.id
      );
      const latestBiz = pendingBiz?.operation === 'save' ? (pendingBiz.payload as BusinessProfile) : cloudData.business;
      if (latestBiz) {
        setBusinesses(prev => [...prev.filter(b => b.id !== latestBiz.id), latestBiz]);
      }

      setAllProducts(prev => [
        ...prev.filter(p => p.businessId !== activeBusiness.id),
        ...mergePendingWrites('products', cloudData.products, activeBusiness.id)
      ]);
      setAllCustomers(prev => [
        ...prev.filter(c => c.businessId !== activeBusiness.id),
        ...mergePendingWrites('customers', cloudData.customers, activeBusiness.id)
      ]);
      setAllReceipts(prev => [
        ...prev.filter(r => r.businessId !== activeBusiness.id),
        ...mergePendingWrites('receipts', cloudData.receipts, activeBusiness.id)
      ]);

      if (currentUser?.role === 'owner') {
        const latestActivity = await firestoreService.getBusinessActivity(activeBusiness.id);
        setActivities(latestActivity);
      }

      if (options?.onAfterRefresh) {
        await options.onAfterRefresh();
      }

      addToast({
        type: 'success',
        title: 'Refreshed in Place',
        message: `${options?.label || 'Workspace'} updated with latest data without reloading.`
      });
      return true;
    } catch (error) {
      console.error('In-place workspace refresh error:', error);
      addToast({
        type: 'error',
        title: 'Refresh Error',
        message: 'Could not refresh workspace data right now.'
      });
      return false;
    } finally {
      setIsRefreshingWorkspace(false);
    }
  }, [activeBusiness.id, addToast, currentUser?.firebaseUid, currentUser?.role, demoMode, flushPendingCloudWrites, isFirebaseConnected, isRefreshingWorkspace]);

  const syncFromCloud = async (): Promise<boolean> => {
    if (demoMode) return false;
    return refreshWorkspace({ label: 'Cloud workspace' });
  };

  // Business operations
  const registerNewBusiness = (businessData: Omit<BusinessProfile, 'id' | 'createdAt'>): string => {
    if (!isOwner) {
      denyRoleAction('Only the Owner can create another business workspace.');
      return activeBusiness.id;
    }
    const newId = 'biz-' + Date.now();
    const newBusiness: BusinessProfile = {
      ...businessData,
      id: newId,
      createdAt: new Date().toISOString(),
    };

    setBusinesses(prev => [...prev, newBusiness]);
    setActiveBusinessIdState(newId);
    
    // Cloud sync
    trackCloudWrite({ collection: 'businesses', operation: 'save', docId: newBusiness.id, payload: { ...newBusiness, ownerUid: currentUser?.firebaseUid }, label: 'Business profile' });

    addToast({
      type: 'success',
      title: 'Business Registered Successfully!',
      message: `Welcome to ${newBusiness.name}. Your independent workspace is ready.`
    });
    return newId;
  };

  const updateBusinessProfile = (updates: Partial<BusinessProfile>) => {
    if (!isOwner) return denyRoleAction('Only the Owner can change business profile details.');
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
      trackCloudWrite({ collection: 'businesses', operation: 'save', docId: finalBiz.id, payload: { ...finalBiz, ownerUid: currentUser?.firebaseUid }, label: 'Business profile' });
    }

    addToast({
      type: 'success',
      title: 'Profile Updated',
      message: 'Business information was successfully saved.'
    });
  };

  const updateBrandingSettings = (updates: Partial<BusinessProfile['brandingSettings']>) => {
    if (!isOwner) return denyRoleAction('Only the Owner can change receipt branding and settings.');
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
      trackCloudWrite({ collection: 'businesses', operation: 'save', docId: finalBiz.id, payload: { ...finalBiz, ownerUid: currentUser?.firebaseUid }, label: 'Business branding' });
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
    if (!isOwner) return denyRoleAction('Only the Owner can remove a business workspace.');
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
    if (!isOwner) return denyRoleAction('Only the Owner can reset workspace data.');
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
    if (!isOwner) return denyRoleAction('Only the Owner can clear workspace data.');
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
    if (!canManageRecords) {
      denyRoleAction('Employees can update stock, but only Managers or the Owner can add products.');
      throw new Error('Employees can update stock, but cannot add products.');
    }
    const newProduct: Product = {
      ...productData,
      id: 'prod-' + Date.now(),
      businessId: activeBusiness.id,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    setAllProducts(prev => [newProduct, ...prev]);
    trackCloudWrite({ collection: 'products', operation: 'save', docId: newProduct.id, payload: { ...newProduct, ownerUid: currentUser?.firebaseUid }, label: 'Product' });
    addToast({
      type: 'success',
      title: 'Product Added',
      message: `${newProduct.name} is now available in your catalog.`
    });
    return newProduct;
  };

  const updateProduct = (id: string, updates: Partial<Product>) => {
    if (!canManageRecords) return denyRoleAction('Employees can update stock only. Ask a Manager to edit product details.');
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
      trackCloudWrite({ collection: 'products', operation: 'save', docId: finalProd.id, payload: { ...finalProd, ownerUid: currentUser?.firebaseUid }, label: 'Product' });
      recordActivity({ action: 'updated a product', targetType: 'product', targetId: finalProd.id, targetName: finalProd.name });
    }
    addToast({
      type: 'success',
      title: 'Product Updated',
      message: 'Changes saved successfully.'
    });
  };

  const deleteProduct = (id: string) => {
    if (!canManageRecords) return denyRoleAction('Employees cannot delete products.');
    const removed = products.find(product => product.id === id);
    setAllProducts(prev => prev.filter(p => p.id !== id));
    trackCloudWrite({ collection: 'products', operation: 'delete', docId: id, label: 'Product deletion' });
    recordActivity({ action: 'deleted a product', targetType: 'product', targetId: id, targetName: removed?.name || id });
    addToast({
      type: 'info',
      title: 'Product Removed',
      message: 'Item removed from your catalog.'
    });
  };

  const adjustStock = (id: string, delta: number) => {
    const originalProduct = products.find(product => product.id === id) as (Product & { ownerUid?: string }) | undefined;
    const recordOwnerUid = originalProduct?.ownerUid || (activeBusiness as BusinessProfile & { ownerUid?: string }).ownerUid || currentUser?.firebaseUid;
    let updatedProd: Product | null = null;
    let previousStock: number | null = null;
    setAllProducts(prev => prev.map(p => {
      if (p.id === id) {
        previousStock = p.stock;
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
      trackCloudWrite({ collection: 'products', operation: 'save', docId: finalProd.id, payload: { ...finalProd, ownerUid: recordOwnerUid }, label: 'Product stock update' });
      recordActivity({ action: 'updated product stock', targetType: 'product', targetId: finalProd.id, targetName: finalProd.name, details: `${previousStock} → ${finalProd.stock}` });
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
    trackCloudWrite({ collection: 'customers', operation: 'save', docId: newCustomer.id, payload: { ...newCustomer, ownerUid: currentUser?.firebaseUid }, label: 'Customer' });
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
      trackCloudWrite({ collection: 'customers', operation: 'save', docId: finalCust.id, payload: { ...finalCust, ownerUid: currentUser?.firebaseUid }, label: 'Customer' });
      recordActivity({ action: 'updated a customer', targetType: 'customer', targetId: finalCust.id, targetName: finalCust.name });
    }
    addToast({
      type: 'success',
      title: 'Customer Updated',
      message: 'Customer information updated successfully.'
    });
  };

  const deleteCustomer = (id: string) => {
    if (!canManageRecords) return denyRoleAction('Employees cannot delete customer records.');
    const removed = customers.find(customer => customer.id === id);
    setAllCustomers(prev => prev.filter(c => c.id !== id));
    trackCloudWrite({ collection: 'customers', operation: 'delete', docId: id, label: 'Customer deletion' });
    recordActivity({ action: 'deleted a customer', targetType: 'customer', targetId: id, targetName: removed?.name || id });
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
    trackCloudWrite({ collection: 'receipts', operation: 'save', docId: newReceipt.id, payload: { ...newReceipt, ownerUid: currentUser?.firebaseUid }, label: 'Receipt' });
    recordActivity({ action: 'created a receipt', targetType: 'receipt', targetId: newReceipt.id, targetName: newReceipt.receiptNumber, details: `${activeBusiness.currencySymbol}${newReceipt.grandTotal.toFixed(2)}` });

    addToast({
      type: 'success',
      title: 'Receipt Created!',
      message: `Receipt #${newReceipt.receiptNumber} added to your receipt history. Cloud sync status will appear separately.`
    });

    return newReceipt;
  };

  const updateReceipt = (id: string, updates: Partial<Receipt>) => {
    if (!canManageRecords) return denyRoleAction('Employees cannot edit saved receipts.');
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
      trackCloudWrite({ collection: 'receipts', operation: 'save', docId: finalRec.id, payload: { ...finalRec, ownerUid: currentUser?.firebaseUid }, label: 'Receipt' });
      recordActivity({ action: 'updated a receipt', targetType: 'receipt', targetId: finalRec.id, targetName: finalRec.receiptNumber });
    }
    addToast({
      type: 'success',
      title: 'Receipt Updated',
      message: 'Receipt details updated.'
    });
  };

  const deleteReceipt = (id: string) => {
    if (!canManageRecords) return denyRoleAction('Employees cannot delete receipts.');
    const removed = receipts.find(receipt => receipt.id === id);
    setAllReceipts(prev => prev.filter(r => r.id !== id));
    trackCloudWrite({ collection: 'receipts', operation: 'delete', docId: id, label: 'Receipt deletion' });
    recordActivity({ action: 'deleted a receipt', targetType: 'receipt', targetId: id, targetName: removed?.receiptNumber || id });
    addToast({
      type: 'info',
      title: 'Receipt Deleted',
      message: 'Receipt record removed from history.'
    });
  };

  const markReceiptStatus = (id: string, status: Receipt['paymentStatus'], amountPaid?: number) => {
    if (!canManageRecords) return denyRoleAction('Only Managers or the Owner can change receipt payment status.');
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
      trackCloudWrite({ collection: 'receipts', operation: 'save', docId: finalRec.id, payload: { ...finalRec, ownerUid: currentUser?.firebaseUid }, label: 'Receipt payment status' });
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
        isDemoMode: demoMode,
        workspaceBasePath: demoMode ? '/demo' : '/app',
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
        joinTeamInvitation,
        inviteTeamMember,
        getTeamInvitations,
        revokeTeamInvitation,
        activities,
        isFirebaseConnected,
        firebaseProjectId,
        pendingCloudWriteCount: pendingCloudWrites.filter(task => task.ownerUid === currentUser?.firebaseUid).length,
        isSyncingCloudWrites,
        isRefreshingWorkspace,
        retryCloudWrites,
        refreshWorkspace,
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
