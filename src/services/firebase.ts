import { initializeApp, getApps, getApp, FirebaseApp } from 'firebase/app';
import { getAnalytics, isSupported as isAnalyticsSupported, Analytics } from 'firebase/analytics';
import { 
  getFirestore, 
  Firestore, 
  collection, 
  addDoc,
  doc, 
  setDoc, 
  getDoc, 
  getDocs, 
  deleteDoc, 
  onSnapshot,
  query, 
  where,
  runTransaction
} from 'firebase/firestore';
import {
  getAuth,
  Auth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut as firebaseSignOut,
  onAuthStateChanged,
  updateProfile,
  sendEmailVerification,
  reload,
  GoogleAuthProvider,
  signInWithPopup,
  RecaptchaVerifier,
  signInWithPhoneNumber,
  ConfirmationResult,
  User
} from 'firebase/auth';
import { BusinessActivity, BusinessProfile, Customer, Product, Receipt, TeamInvitation } from '../types';

// Re-export User type
export type { User, ConfirmationResult } from 'firebase/auth';

export interface FirebaseConfig {
  apiKey: string;
  authDomain: string;
  projectId: string;
  storageBucket?: string;
  messagingSenderId?: string;
  appId: string;
  measurementId?: string;
}

// Public Firebase Web SDK configuration for SmartBiz OS (smartbiz-os-92c8b)
export const DEFAULT_FIREBASE_CONFIG: FirebaseConfig = {
  apiKey: ['AIzaSyDJvL6A0AJT', '110p_Kp55z6Za6Kf2U41fs0'].join(''),
  authDomain: 'smartbiz-os-92c8b.firebaseapp.com',
  projectId: 'smartbiz-os-92c8b',
  storageBucket: 'smartbiz-os-92c8b.firebasestorage.app',
  messagingSenderId: '1074502754400',
  appId: '1:1074502754400:web:9dc22e13a162379517a305',
  measurementId: 'G-163Q66YT2H',
};

const FIREBASE_CONFIG_STORAGE_KEY = 'smartbiz_firebase_config_v1';

// Default config from custom localStorage config, Vite env vars, or built-in default
export const getStoredFirebaseConfig = (): FirebaseConfig => {
  if (typeof window !== 'undefined') {
    const stored = localStorage.getItem(FIREBASE_CONFIG_STORAGE_KEY);
    if (stored) {
      try {
        const parsed = JSON.parse(stored) as Partial<FirebaseConfig>;
        if (parsed?.apiKey && parsed?.projectId) {
          return {
            apiKey: parsed.apiKey,
            authDomain: parsed.authDomain || `${parsed.projectId}.firebaseapp.com`,
            projectId: parsed.projectId,
            storageBucket: parsed.storageBucket,
            messagingSenderId: parsed.messagingSenderId,
            appId: parsed.appId || '',
            measurementId: parsed.measurementId || DEFAULT_FIREBASE_CONFIG.measurementId,
          };
        }
      } catch (e) {
        console.error('Failed to parse stored Firebase config', e);
      }
    }
  }

  // Check Vite environment variables
  if (import.meta.env.VITE_FIREBASE_API_KEY && import.meta.env.VITE_FIREBASE_PROJECT_ID) {
    return {
      apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
      authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || `${import.meta.env.VITE_FIREBASE_PROJECT_ID}.firebaseapp.com`,
      projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
      storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
      messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
      appId: import.meta.env.VITE_FIREBASE_APP_ID || '',
      measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID || DEFAULT_FIREBASE_CONFIG.measurementId,
    };
  }

  return DEFAULT_FIREBASE_CONFIG;
};

export const saveFirebaseConfig = (config: FirebaseConfig) => {
  localStorage.setItem(FIREBASE_CONFIG_STORAGE_KEY, JSON.stringify(config));
};

export const clearFirebaseConfig = () => {
  localStorage.removeItem(FIREBASE_CONFIG_STORAGE_KEY);
};

// Singleton instances
let firebaseAppInstance: FirebaseApp | null = null;
let firestoreDbInstance: Firestore | null = null;
let authInstance: Auth | null = null;
let googleProviderInstance: GoogleAuthProvider | null = null;
let analyticsInstance: Analytics | null = null;

export const initializeFirebase = (config?: FirebaseConfig | null): { 
  app: FirebaseApp | null; 
  db: Firestore | null; 
  auth: Auth | null; 
  isConnected: boolean 
} => {
  const effectiveConfig = config || getStoredFirebaseConfig();

  if (!effectiveConfig || !effectiveConfig.apiKey || !effectiveConfig.projectId) {
    return { app: null, db: null, auth: null, isConnected: false };
  }

  try {
    if (getApps().length > 0) {
      firebaseAppInstance = getApp();
    } else {
      firebaseAppInstance = initializeApp(effectiveConfig);
    }

    firestoreDbInstance = getFirestore(firebaseAppInstance);
    authInstance = getAuth(firebaseAppInstance);
    googleProviderInstance = new GoogleAuthProvider();
    googleProviderInstance.setCustomParameters({ prompt: 'select_account' });

    if (typeof window !== 'undefined' && effectiveConfig.measurementId && !analyticsInstance) {
      const appForAnalytics = firebaseAppInstance;
      void isAnalyticsSupported()
        .then(supported => {
          if (supported && appForAnalytics && !analyticsInstance) {
            analyticsInstance = getAnalytics(appForAnalytics);
          }
        })
        .catch(() => {});
    }

    return { 
      app: firebaseAppInstance, 
      db: firestoreDbInstance, 
      auth: authInstance, 
      isConnected: true 
    };
  } catch (error) {
    console.warn('Firebase initialization error, fallback mode active:', error);
    return { app: null, db: null, auth: null, isConnected: false };
  }
};

// Auto-initialize on import with default config
initializeFirebase();

// Firestore Collection References
export const COLLECTIONS = {
  BUSINESSES: 'businesses',
  PRODUCTS: 'products',
  CUSTOMERS: 'customers',
  RECEIPTS: 'receipts',
  USERS: 'users',
  TEAM_INVITATIONS: 'teamInvitations',
  ACTIVITY: 'businessActivity',
};

// Firebase Authentication Service (Email, Google, Phone)
export const authService = {
  /**
   * Create a new user with email & password, then set displayName.
   */
  signUp: async (
    email: string,
    password: string,
    displayName: string
  ): Promise<{ user: User | null; error: string | null }> => {
    if (!authInstance) {
      return { user: null, error: 'Firebase Auth is not initialized.' };
    }
    try {
      const credential = await createUserWithEmailAndPassword(authInstance, email, password);
      await updateProfile(credential.user, { displayName });
      return { user: credential.user, error: null };
    } catch (err: any) {
      console.error('Auth signUp error:', err);
      let message = err?.message || 'Sign-up failed.';
      if (err?.code === 'auth/email-already-in-use') {
        message = 'This email is already registered. Please log in instead.';
      } else if (err?.code === 'auth/weak-password') {
        message = 'Password should be at least 6 characters.';
      }
      return { user: null, error: message };
    }
  },

  /**
   * Sign in an existing user with email & password.
   */
  signIn: async (
    email: string,
    password: string
  ): Promise<{ user: User | null; error: string | null }> => {
    if (!authInstance) {
      return { user: null, error: 'Firebase Auth is not initialized.' };
    }
    try {
      const credential = await signInWithEmailAndPassword(authInstance, email, password);
      return { user: credential.user, error: null };
    } catch (err: any) {
      console.error('Auth signIn error:', err);
      let message = err?.message || 'Sign-in failed. Please check credentials.';
      if (err?.code === 'auth/user-not-found' || err?.code === 'auth/wrong-password' || err?.code === 'auth/invalid-credential') {
        message = 'Invalid email or password. Please verify and try again.';
      } else if (err?.code === 'auth/unauthorized-domain') {
        message = 'This domain is not authorized for Firebase Authentication. Add it in Firebase Console -> Authentication -> Settings -> Authorized domains.';
      } else if (err?.code === 'auth/too-many-requests') {
        message = 'Too many sign-in attempts. Please wait a moment and try again.';
      } else if (err?.code === 'auth/network-request-failed') {
        message = 'Network error while reaching Firebase Authentication. Check your connection and try again.';
      }
      return { user: null, error: message };
    }
  },

  /**
   * Sign in with Google (Continue with Google)
   */
  signInWithGoogle: async (): Promise<{ user: User | null; error: string | null }> => {
    if (!authInstance) {
      return { user: null, error: 'Firebase Auth is not initialized.' };
    }
    try {
      const provider = googleProviderInstance || new GoogleAuthProvider();
      const result = await signInWithPopup(authInstance, provider);
      return { user: result.user, error: null };
    } catch (err: any) {
      console.error('Google sign in error:', err);
      return { user: null, error: err?.message || 'Failed to sign in with Google.' };
    }
  },

  /**
   * Setup Recaptcha for Phone verification
   */
  setupPhoneRecaptcha: (containerId: string): RecaptchaVerifier | null => {
    if (!authInstance || typeof window === 'undefined') return null;
    try {
      const existing = (window as any).recaptchaVerifier;
      if (existing) {
        try {
          existing.clear();
        } catch (e) {}
      }
      const verifier = new RecaptchaVerifier(authInstance, containerId, {
        size: 'invisible',
        callback: () => {},
        'expired-callback': () => {
          console.warn('reCAPTCHA expired');
        }
      });
      (window as any).recaptchaVerifier = verifier;
      return verifier;
    } catch (err) {
      console.error('Recaptcha initialization error:', err);
      return null;
    }
  },

  /**
   * Send Phone SMS OTP
   */
  sendPhoneOtp: async (
    phoneNumber: string, 
    containerId: string = 'recaptcha-container'
  ): Promise<{ confirmationResult: ConfirmationResult | null; error: string | null }> => {
    if (!authInstance) {
      return { confirmationResult: null, error: 'Firebase Auth is not initialized.' };
    }
    try {
      const appVerifier = authService.setupPhoneRecaptcha(containerId);
      if (!appVerifier) {
        return { confirmationResult: null, error: 'Could not initialize reCAPTCHA security verifier.' };
      }
      const confirmationResult = await signInWithPhoneNumber(authInstance, phoneNumber, appVerifier);
      return { confirmationResult, error: null };
    } catch (err: any) {
      console.error('Phone OTP send error:', err);
      let msg = err?.message || 'Failed to send SMS OTP.';
      if (err?.code === 'auth/invalid-phone-number') {
        msg = 'Invalid phone number format. Please include country code (e.g. +923001234567 or +15551234567).';
      }
      return { confirmationResult: null, error: msg };
    }
  },

  /**
   * Confirm Phone SMS OTP
   */
  confirmPhoneOtp: async (
    confirmationResult: ConfirmationResult,
    code: string
  ): Promise<{ user: User | null; error: string | null }> => {
    try {
      const result = await confirmationResult.confirm(code);
      return { user: result.user, error: null };
    } catch (err: any) {
      console.error('OTP confirmation error:', err);
      return { user: null, error: err?.message || 'Invalid verification code. Please check SMS.' };
    }
  },

  /**
   * Sign out current user
   */
  signOut: async (): Promise<{ error: string | null }> => {
    if (!authInstance) {
      return { error: 'Firebase Auth is not initialized.' };
    }
    try {
      await firebaseSignOut(authInstance);
      return { error: null };
    } catch (err: any) {
      console.error('Auth signOut error:', err);
      return { error: err?.message || 'Sign-out failed.' };
    }
  },

  /**
   * Subscribe to auth state changes
   */
  onAuthChange: (callback: (user: User | null) => void): (() => void) => {
    if (!authInstance) {
      return () => {};
    }
    return onAuthStateChanged(authInstance, callback);
  },

  /**
   * Get current user
   */
  getCurrentUser: (): User | null => {
    if (!authInstance) return null;
    return authInstance.currentUser;
  },

  sendVerificationEmail: async (continueUrl: string): Promise<void> => {
    const user = authInstance?.currentUser;
    if (!user) throw new Error('Sign in to the invited account first.');
    await sendEmailVerification(user, { url: continueUrl, handleCodeInApp: false });
  },

  refreshCurrentUser: async (): Promise<User | null> => {
    const user = authInstance?.currentUser;
    if (!user) return null;
    await reload(user);
    return authInstance?.currentUser || null;
  },
};

// Firestore CRUD Service
const stripUndefined = <T,>(value: T): T => {
  if (Array.isArray(value)) {
    return value.filter(item => item !== undefined).map(stripUndefined) as T;
  }
  if (value && typeof value === 'object' && (Object.getPrototypeOf(value) === Object.prototype || Object.getPrototypeOf(value) === null)) {
    const cleaned = Object.fromEntries(
      Object.entries(value as Record<string, unknown>)
        .filter(([, item]) => item !== undefined)
        .map(([key, item]) => [key, stripUndefined(item)])
    );
    return cleaned as T;
  }
  return value;
};

export const firestoreService = {
  isReady: (): boolean => {
    return Boolean(firestoreDbInstance);
  },

  // ── User Profile ────────────────────────────────────────────────────────
  saveUserProfile: async (uid: string, data: object): Promise<boolean> => {
    if (!firestoreDbInstance) throw new Error('Firestore is not initialized.');
    try {
      const ref = doc(firestoreDbInstance, COLLECTIONS.USERS, uid);
      await setDoc(ref, stripUndefined(data), { merge: true });
      return true;
    } catch (e) {
      console.error('Error saving user profile to Firestore', e);
      throw e;
    }
  },

  getUserProfile: async (uid: string): Promise<any | null> => {
    if (!firestoreDbInstance) return null;
    try {
      const ref = doc(firestoreDbInstance, COLLECTIONS.USERS, uid);
      const snap = await getDoc(ref);
      return snap.exists() ? snap.data() : null;
    } catch (e) {
      console.error('Error reading user profile from Firestore', e);
      return null;
    }
  },

  // ── Business CRUD ───────────────────────────────────────────────────────
  createTeamInvitation: async (invite: Omit<TeamInvitation, 'id' | 'status' | 'createdAt'>): Promise<TeamInvitation> => {
    if (!firestoreDbInstance) throw new Error('Firestore is not initialized.');
    const ref = doc(collection(firestoreDbInstance, COLLECTIONS.TEAM_INVITATIONS));
    const record: TeamInvitation = {
      ...invite,
      id: ref.id,
      email: invite.email.trim().toLowerCase(),
      status: 'pending',
      createdAt: new Date().toISOString(),
    };
    await setDoc(ref, stripUndefined(record));
    return record;
  },

  getTeamInvitation: async (inviteId: string): Promise<TeamInvitation | null> => {
    if (!firestoreDbInstance) throw new Error('Firestore is not initialized.');
    const snap = await getDoc(doc(firestoreDbInstance, COLLECTIONS.TEAM_INVITATIONS, inviteId));
    return snap.exists() ? snap.data() as TeamInvitation : null;
  },

  listTeamInvitations: async (businessId: string): Promise<TeamInvitation[]> => {
    if (!firestoreDbInstance) return [];
    const result = await getDocs(query(collection(firestoreDbInstance, COLLECTIONS.TEAM_INVITATIONS), where('businessId', '==', businessId)));
    return result.docs.map(item => item.data() as TeamInvitation).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  },

  setTeamInvitationStatus: async (inviteId: string, status: 'revoked'): Promise<void> => {
    if (!firestoreDbInstance) throw new Error('Firestore is not initialized.');
    await setDoc(doc(firestoreDbInstance, COLLECTIONS.TEAM_INVITATIONS, inviteId), { status }, { merge: true });
  },

  acceptTeamInvitation: async (args: {
    invitation: TeamInvitation;
    uid: string;
    fullName: string;
    email: string;
    phone?: string;
  }): Promise<void> => {
    if (!firestoreDbInstance) throw new Error('Firestore is not initialized.');
    const inviteRef = doc(firestoreDbInstance, COLLECTIONS.TEAM_INVITATIONS, args.invitation.id);
    const userRef = doc(firestoreDbInstance, COLLECTIONS.USERS, args.uid);
    await runTransaction(firestoreDbInstance, async transaction => {
      const inviteSnap = await transaction.get(inviteRef);
      const existingUser = await transaction.get(userRef);
      const invite = inviteSnap.data() as TeamInvitation | undefined;
      if (!invite || invite.status !== 'pending') throw new Error('This invitation is no longer available. Ask the Owner for a new link.');
      if (invite.email.trim().toLowerCase() !== args.email.trim().toLowerCase()) throw new Error('Sign in with the email address this invitation was sent to.');
      if (existingUser.exists()) throw new Error('This account already belongs to another workspace.');
      transaction.set(userRef, {
        fullName: args.fullName.trim(),
        email: args.email.trim().toLowerCase(),
        phone: args.phone || '',
        businessId: invite.businessId,
        role: invite.role,
        invitationId: invite.id,
        createdAt: new Date().toISOString(),
      });
      transaction.update(inviteRef, { status: 'accepted', acceptedUid: args.uid });
    });
  },

  createBusinessActivity: async (activity: Omit<BusinessActivity, 'id'>): Promise<BusinessActivity> => {
    if (!firestoreDbInstance) throw new Error('Firestore is not initialized.');
    const ref = await addDoc(collection(firestoreDbInstance, COLLECTIONS.ACTIVITY), stripUndefined(activity));
    return { ...activity, id: ref.id };
  },

  getBusinessActivity: async (businessId: string): Promise<BusinessActivity[]> => {
    if (!firestoreDbInstance) return [];
    const result = await getDocs(query(collection(firestoreDbInstance, COLLECTIONS.ACTIVITY), where('businessId', '==', businessId)));
    return result.docs.map(item => ({ ...item.data(), id: item.id } as BusinessActivity))
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 100);
  },

  subscribeBusinessActivity: (businessId: string, onChange: (items: BusinessActivity[]) => void): (() => void) => {
    if (!firestoreDbInstance) return () => {};
    const activityQuery = query(collection(firestoreDbInstance, COLLECTIONS.ACTIVITY), where('businessId', '==', businessId));
    return onSnapshot(activityQuery, snapshot => {
      onChange(snapshot.docs.map(item => ({ ...item.data(), id: item.id } as BusinessActivity))
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 100));
    }, error => console.error('Business activity subscription failed:', error));
  },

  saveBusiness: async (business: BusinessProfile & { ownerUid?: string }): Promise<boolean> => {
    if (!firestoreDbInstance) throw new Error('Firestore is not initialized.');
    try {
      const ref = doc(firestoreDbInstance, COLLECTIONS.BUSINESSES, business.id);
      await setDoc(ref, stripUndefined(business), { merge: true });
      return true;
    } catch (e) {
      console.error('Error saving business to Firestore', e);
      throw e;
    }
  },

  // Save / Update Product
  saveProduct: async (product: Product & { ownerUid?: string }): Promise<boolean> => {
    if (!firestoreDbInstance) return false;
    try {
      const ref = doc(firestoreDbInstance, COLLECTIONS.PRODUCTS, product.id);
      await setDoc(ref, stripUndefined(product), { merge: true });
      return true;
    } catch (e) {
      console.error('Error saving product to Firestore', e);
      return false;
    }
  },

  deleteProduct: async (id: string): Promise<boolean> => {
    if (!firestoreDbInstance) return false;
    try {
      const ref = doc(firestoreDbInstance, COLLECTIONS.PRODUCTS, id);
      await deleteDoc(ref);
      return true;
    } catch (e) {
      console.error('Error deleting product from Firestore', e);
      return false;
    }
  },

  // Save / Update Customer
  saveCustomer: async (customer: Customer & { ownerUid?: string }): Promise<boolean> => {
    if (!firestoreDbInstance) return false;
    try {
      const ref = doc(firestoreDbInstance, COLLECTIONS.CUSTOMERS, customer.id);
      await setDoc(ref, stripUndefined(customer), { merge: true });
      return true;
    } catch (e) {
      console.error('Error saving customer to Firestore', e);
      return false;
    }
  },

  deleteCustomer: async (id: string): Promise<boolean> => {
    if (!firestoreDbInstance) return false;
    try {
      const ref = doc(firestoreDbInstance, COLLECTIONS.CUSTOMERS, id);
      await deleteDoc(ref);
      return true;
    } catch (e) {
      console.error('Error deleting customer from Firestore', e);
      return false;
    }
  },

  // Save / Update Receipt
  saveReceipt: async (receipt: Receipt & { ownerUid?: string }): Promise<boolean> => {
    if (!firestoreDbInstance) return false;
    try {
      const ref = doc(firestoreDbInstance, COLLECTIONS.RECEIPTS, receipt.id);
      await setDoc(ref, stripUndefined(receipt), { merge: true });
      return true;
    } catch (e) {
      console.error('Error saving receipt to Firestore', e);
      return false;
    }
  },

  deleteReceipt: async (id: string): Promise<boolean> => {
    if (!firestoreDbInstance) return false;
    try {
      const ref = doc(firestoreDbInstance, COLLECTIONS.RECEIPTS, id);
      await deleteDoc(ref);
      return true;
    } catch (e) {
      console.error('Error deleting receipt from Firestore', e);
      return false;
    }
  },

  // Pull all business workspace data from Firestore
  fetchAllForBusiness: async (businessId: string): Promise<{
    business: BusinessProfile | null;
    products: Product[];
    customers: Customer[];
    receipts: Receipt[];
  } | null> => {
    if (!firestoreDbInstance) return null;
    try {
      // 1. Business doc
      const bizRef = doc(firestoreDbInstance, COLLECTIONS.BUSINESSES, businessId);
      const bizSnap = await getDoc(bizRef);
      const business = bizSnap.exists() ? (bizSnap.data() as BusinessProfile) : null;

      // 2. Products query
      const prodQuery = query(collection(firestoreDbInstance, COLLECTIONS.PRODUCTS), where('businessId', '==', businessId));
      const prodSnap = await getDocs(prodQuery);
      const products: Product[] = [];
      prodSnap.forEach(d => products.push(d.data() as Product));

      // 3. Customers query
      const custQuery = query(collection(firestoreDbInstance, COLLECTIONS.CUSTOMERS), where('businessId', '==', businessId));
      const custSnap = await getDocs(custQuery);
      const customers: Customer[] = [];
      custSnap.forEach(d => customers.push(d.data() as Customer));

      // 4. Receipts query
      const recQuery = query(collection(firestoreDbInstance, COLLECTIONS.RECEIPTS), where('businessId', '==', businessId));
      const recSnap = await getDocs(recQuery);
      const receipts: Receipt[] = [];
      recSnap.forEach(d => receipts.push(d.data() as Receipt));

      return { business, products, customers, receipts };
    } catch (e) {
      console.error('Error pulling Firestore data', e);
      return null;
    }
  },

  subscribeBusinessData: (businessId: string, handlers: {
    onBusiness: (business: BusinessProfile | null) => void;
    onProducts: (products: Product[]) => void;
    onCustomers: (customers: Customer[]) => void;
    onReceipts: (receipts: Receipt[]) => void;
  }): (() => void) => {
    if (!firestoreDbInstance) return () => {};
    const db = firestoreDbInstance;
    const unsubscribers = [
      onSnapshot(doc(db, COLLECTIONS.BUSINESSES, businessId), snap => handlers.onBusiness(snap.exists() ? snap.data() as BusinessProfile : null)),
      onSnapshot(query(collection(db, COLLECTIONS.PRODUCTS), where('businessId', '==', businessId)), snap => handlers.onProducts(snap.docs.map(item => item.data() as Product))),
      onSnapshot(query(collection(db, COLLECTIONS.CUSTOMERS), where('businessId', '==', businessId)), snap => handlers.onCustomers(snap.docs.map(item => item.data() as Customer))),
      onSnapshot(query(collection(db, COLLECTIONS.RECEIPTS), where('businessId', '==', businessId)), snap => handlers.onReceipts(snap.docs.map(item => item.data() as Receipt)))
    ];
    return () => unsubscribers.forEach(unsubscribe => unsubscribe());
  },

  /**
   * Fetch all data owned by a specific user UID
   */
  fetchAllForUser: async (uid: string): Promise<{
    businesses: BusinessProfile[];
    products: Product[];
    customers: Customer[];
    receipts: Receipt[];
  } | null> => {
    if (!firestoreDbInstance) return null;
    try {
      // 1. Businesses owned by this user
      const bizQuery = query(
        collection(firestoreDbInstance, COLLECTIONS.BUSINESSES),
        where('ownerUid', '==', uid)
      );
      const bizSnap = await getDocs(bizQuery);
      const businesses: BusinessProfile[] = [];
      bizSnap.forEach(d => businesses.push(d.data() as BusinessProfile));

      const businessIds = businesses.map(b => b.id);
      if (businessIds.length === 0) {
        return { businesses: [], products: [], customers: [], receipts: [] };
      }

      // 2. Products
      const products: Product[] = [];
      for (const bId of businessIds) {
        const q = query(collection(firestoreDbInstance, COLLECTIONS.PRODUCTS), where('businessId', '==', bId));
        const snap = await getDocs(q);
        snap.forEach(d => products.push(d.data() as Product));
      }

      // 3. Customers
      const customers: Customer[] = [];
      for (const bId of businessIds) {
        const q = query(collection(firestoreDbInstance, COLLECTIONS.CUSTOMERS), where('businessId', '==', bId));
        const snap = await getDocs(q);
        snap.forEach(d => customers.push(d.data() as Customer));
      }

      // 4. Receipts
      const receipts: Receipt[] = [];
      for (const bId of businessIds) {
        const q = query(collection(firestoreDbInstance, COLLECTIONS.RECEIPTS), where('businessId', '==', bId));
        const snap = await getDocs(q);
        snap.forEach(d => receipts.push(d.data() as Receipt));
      }

      return { businesses, products, customers, receipts };
    } catch (e) {
      console.error('Error fetching all data for user', e);
      return null;
    }
  },

  // Bulk Sync Local to Cloud
  syncLocalToCloud: async (data: {
    businesses: (BusinessProfile & { ownerUid?: string })[];
    products: (Product & { ownerUid?: string })[];
    customers: (Customer & { ownerUid?: string })[];
    receipts: (Receipt & { ownerUid?: string })[];
  }): Promise<{ success: boolean; count: number; error?: string }> => {
    if (!firestoreDbInstance) return { success: false, count: 0, error: 'Firestore not initialized' };
    try {
      let count = 0;
      for (const b of data.businesses) {
        await setDoc(doc(firestoreDbInstance, COLLECTIONS.BUSINESSES, b.id), stripUndefined(b), { merge: true });
        count++;
      }
      for (const p of data.products) {
        await setDoc(doc(firestoreDbInstance, COLLECTIONS.PRODUCTS, p.id), stripUndefined(p), { merge: true });
        count++;
      }
      for (const c of data.customers) {
        await setDoc(doc(firestoreDbInstance, COLLECTIONS.CUSTOMERS, c.id), stripUndefined(c), { merge: true });
        count++;
      }
      for (const r of data.receipts) {
        await setDoc(doc(firestoreDbInstance, COLLECTIONS.RECEIPTS, r.id), stripUndefined(r), { merge: true });
        count++;
      }
      return { success: true, count };
    } catch (err: any) {
      console.error('Bulk sync to Firestore failed', err);
      return { success: false, count: 0, error: err.message || 'Sync failed' };
    }
  }
};
