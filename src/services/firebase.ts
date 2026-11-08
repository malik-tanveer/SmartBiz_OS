import { initializeApp, getApps, getApp, FirebaseApp } from 'firebase/app';
import { 
  getFirestore, 
  Firestore, 
  collection, 
  doc, 
  setDoc, 
  getDoc, 
  getDocs, 
  deleteDoc, 
  query, 
  where,
  enableIndexedDbPersistence
} from 'firebase/firestore';
import {
  getAuth,
  Auth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut as firebaseSignOut,
  onAuthStateChanged,
  updateProfile,
  User
} from 'firebase/auth';
import { BusinessProfile, Customer, Product, Receipt } from '../types';

// Re-export the User type so other files can import it from here
export type { User } from 'firebase/auth';

export interface FirebaseConfig {
  apiKey: string;
  authDomain: string;
  projectId: string;
  storageBucket?: string;
  messagingSenderId?: string;
  appId: string;
}

const FIREBASE_CONFIG_STORAGE_KEY = 'smartbiz_firebase_config_v1';

// Default config from environment or stored custom config
export const getStoredFirebaseConfig = (): FirebaseConfig | null => {
  const stored = localStorage.getItem(FIREBASE_CONFIG_STORAGE_KEY);
  if (stored) {
    try {
      return JSON.parse(stored);
    } catch (e) {
      console.error('Failed to parse stored Firebase config', e);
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
    };
  }

  return null;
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

export const initializeFirebase = (config?: FirebaseConfig | null): { app: FirebaseApp | null; db: Firestore | null; auth: Auth | null; isConnected: boolean } => {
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
    return { app: firebaseAppInstance, db: firestoreDbInstance, auth: authInstance, isConnected: true };
  } catch (error) {
    console.warn('Firebase initialization error, falling back to local storage engine:', error);
    return { app: null, db: null, auth: null, isConnected: false };
  }
};

// Firestore Collection References
export const COLLECTIONS = {
  BUSINESSES: 'businesses',
  PRODUCTS: 'products',
  CUSTOMERS: 'customers',
  RECEIPTS: 'receipts',
  USERS: 'users',
};

// ─────────────────────────────────────────────────────────────────────────────
// Firebase Authentication Service
// ─────────────────────────────────────────────────────────────────────────────
export const authService = {
  /**
   * Create a new user with email & password, then set the displayName.
   */
  signUp: async (
    email: string,
    password: string,
    displayName: string
  ): Promise<{ user: User | null; error: string | null }> => {
    if (!authInstance) {
      return { user: null, error: 'Firebase Auth is not initialized. Please configure Firebase first.' };
    }
    try {
      const credential = await createUserWithEmailAndPassword(authInstance, email, password);
      // Set the display name on the newly created user
      await updateProfile(credential.user, { displayName });
      return { user: credential.user, error: null };
    } catch (err: any) {
      console.error('Auth signUp error:', err);
      const message = err?.message || 'Sign-up failed. Please try again.';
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
      return { user: null, error: 'Firebase Auth is not initialized. Please configure Firebase first.' };
    }
    try {
      const credential = await signInWithEmailAndPassword(authInstance, email, password);
      return { user: credential.user, error: null };
    } catch (err: any) {
      console.error('Auth signIn error:', err);
      const message = err?.message || 'Sign-in failed. Please check your credentials.';
      return { user: null, error: message };
    }
  },

  /**
   * Sign out the current user.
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
   * Subscribe to authentication state changes.
   * Returns an unsubscribe function.
   */
  onAuthChange: (callback: (user: User | null) => void): (() => void) => {
    if (!authInstance) {
      console.warn('Firebase Auth is not initialized. Auth state listener not attached.');
      // Return a no-op unsubscribe so callers don't need to null-check
      return () => {};
    }
    return onAuthStateChanged(authInstance, callback);
  },

  /**
   * Returns the currently signed-in user, or null.
   */
  getCurrentUser: (): User | null => {
    if (!authInstance) return null;
    return authInstance.currentUser;
  },
};

// ─────────────────────────────────────────────────────────────────────────────
// Firestore CRUD operations with smart fallback
// ─────────────────────────────────────────────────────────────────────────────
export const firestoreService = {
  // Check if active
  isReady: (): boolean => {
    return Boolean(firestoreDbInstance);
  },

  // ── User Profile ────────────────────────────────────────────────────────

  /**
   * Save (create or merge) a user profile document at `users/{uid}`.
   */
  saveUserProfile: async (uid: string, data: object): Promise<boolean> => {
    if (!firestoreDbInstance) return false;
    try {
      const ref = doc(firestoreDbInstance, COLLECTIONS.USERS, uid);
      await setDoc(ref, data, { merge: true });
      return true;
    } catch (e) {
      console.error('Error saving user profile to Firestore', e);
      return false;
    }
  },

  /**
   * Read a user profile document from `users/{uid}`.
   */
  getUserProfile: async (uid: string): Promise<object | null> => {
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

  // Save / Update Business
  saveBusiness: async (business: BusinessProfile): Promise<boolean> => {
    if (!firestoreDbInstance) return false;
    try {
      const ref = doc(firestoreDbInstance, COLLECTIONS.BUSINESSES, business.id);
      await setDoc(ref, business, { merge: true });
      return true;
    } catch (e) {
      console.error('Error saving business to Firestore', e);
      return false;
    }
  },

  // Save / Update Product
  saveProduct: async (product: Product): Promise<boolean> => {
    if (!firestoreDbInstance) return false;
    try {
      const ref = doc(firestoreDbInstance, COLLECTIONS.PRODUCTS, product.id);
      await setDoc(ref, product, { merge: true });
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
  saveCustomer: async (customer: Customer): Promise<boolean> => {
    if (!firestoreDbInstance) return false;
    try {
      const ref = doc(firestoreDbInstance, COLLECTIONS.CUSTOMERS, customer.id);
      await setDoc(ref, customer, { merge: true });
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
  saveReceipt: async (receipt: Receipt): Promise<boolean> => {
    if (!firestoreDbInstance) return false;
    try {
      const ref = doc(firestoreDbInstance, COLLECTIONS.RECEIPTS, receipt.id);
      await setDoc(ref, receipt, { merge: true });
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

  /**
   * Fetch all data owned by a specific user.
   * Finds businesses where `ownerId === uid`, then fetches their products,
   * customers, and receipts.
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
        where('ownerId', '==', uid)
      );
      const bizSnap = await getDocs(bizQuery);
      const businesses: BusinessProfile[] = [];
      bizSnap.forEach(d => businesses.push(d.data() as BusinessProfile));

      if (businesses.length === 0) {
        return { businesses: [], products: [], customers: [], receipts: [] };
      }

      const businessIds = businesses.map(b => b.id);

      // 2. Products for those businesses
      const products: Product[] = [];
      for (const bId of businessIds) {
        const q = query(collection(firestoreDbInstance!, COLLECTIONS.PRODUCTS), where('businessId', '==', bId));
        const snap = await getDocs(q);
        snap.forEach(d => products.push(d.data() as Product));
      }

      // 3. Customers for those businesses
      const customers: Customer[] = [];
      for (const bId of businessIds) {
        const q = query(collection(firestoreDbInstance!, COLLECTIONS.CUSTOMERS), where('businessId', '==', bId));
        const snap = await getDocs(q);
        snap.forEach(d => customers.push(d.data() as Customer));
      }

      // 4. Receipts for those businesses
      const receipts: Receipt[] = [];
      for (const bId of businessIds) {
        const q = query(collection(firestoreDbInstance!, COLLECTIONS.RECEIPTS), where('businessId', '==', bId));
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
    businesses: BusinessProfile[];
    products: Product[];
    customers: Customer[];
    receipts: Receipt[];
  }): Promise<{ success: boolean; count: number; error?: string }> => {
    if (!firestoreDbInstance) return { success: false, count: 0, error: 'Firestore not initialized' };
    try {
      let count = 0;
      for (const b of data.businesses) {
        await setDoc(doc(firestoreDbInstance, COLLECTIONS.BUSINESSES, b.id), b, { merge: true });
        count++;
      }
      for (const p of data.products) {
        await setDoc(doc(firestoreDbInstance, COLLECTIONS.PRODUCTS, p.id), p, { merge: true });
        count++;
      }
      for (const c of data.customers) {
        await setDoc(doc(firestoreDbInstance, COLLECTIONS.CUSTOMERS, c.id), c, { merge: true });
        count++;
      }
      for (const r of data.receipts) {
        await setDoc(doc(firestoreDbInstance, COLLECTIONS.RECEIPTS, r.id), r, { merge: true });
        count++;
      }
      return { success: true, count };
    } catch (err: any) {
      console.error('Bulk sync to Firestore failed', err);
      return { success: false, count: 0, error: err.message || 'Sync failed' };
    }
  }
};
