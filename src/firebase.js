// Import the functions you need from the SDKs you need
import { initializeApp, getApps, getApp } from "firebase/app";
import { getAnalytics, isSupported } from "firebase/analytics";
import { 
  getFirestore, 
  collection, 
  doc, 
  setDoc, 
  getDoc, 
  getDocs, 
  deleteDoc, 
  query, 
  where 
} from "firebase/firestore";
import { 
  getAuth, 
  GoogleAuthProvider, 
  signInWithPopup, 
  createUserWithEmailAndPassword, 
  signInWithEmailAndPassword, 
  signOut, 
  onAuthStateChanged, 
  updateProfile,
  RecaptchaVerifier,
  signInWithPhoneNumber
} from "firebase/auth";

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
export const firebaseConfig = {
  apiKey: "AIzaSyDJvL6A0AJT110p_Kp55z6Za6Kf2U41fs0",
  authDomain: "smartbiz-os-92c8b.firebaseapp.com",
  projectId: "smartbiz-os-92c8b",
  storageBucket: "smartbiz-os-92c8b.firebasestorage.app",
  messagingSenderId: "1074502754400",
  appId: "1:1074502754400:web:9dc22e13a162379517a305",
  measurementId: "G-163Q66YT2H"
};

// Initialize Firebase App
export const app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);

// Initialize Firestore Database
export const db = getFirestore(app);

// Initialize Firebase Auth
export const auth = getAuth(app);

// Google Auth Provider
export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: "select_account" });

// Initialize Analytics safely
export let analytics = null;
if (typeof window !== "undefined") {
  isSupported().then((supported) => {
    if (supported) {
      analytics = getAnalytics(app);
    }
  }).catch(() => {});
}

// ─────────────────────────────────────────────────────────────────────────────
// Authentication Helpers
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Sign in with Google Popup
 */
export const signInWithGoogle = async () => {
  try {
    const result = await signInWithPopup(auth, googleProvider);
    return { user: result.user, error: null };
  } catch (error) {
    console.error("Google sign in error:", error);
    return { user: null, error: error.message || "Failed to sign in with Google." };
  }
};

/**
 * Setup Recaptcha for Phone verification
 */
export const setupPhoneRecaptcha = (elementOrId) => {
  if (typeof window === "undefined") return null;
  if (window.recaptchaVerifier) {
    try {
      window.recaptchaVerifier.clear();
    } catch (e) {}
  }
  window.recaptchaVerifier = new RecaptchaVerifier(auth, elementOrId, {
    size: "invisible",
    callback: () => {
      // reCAPTCHA solved
    },
    "expired-callback": () => {
      console.warn("Recaptcha expired");
    }
  });
  return window.recaptchaVerifier;
};

/**
 * Send SMS OTP Code to Phone Number
 * @param {string} phoneNumber e.g. "+923001234567"
 * @param {string} recaptchaContainerId
 */
export const sendPhoneOtp = async (phoneNumber, recaptchaContainerId = "recaptcha-container") => {
  try {
    const appVerifier = setupPhoneRecaptcha(recaptchaContainerId);
    const confirmationResult = await signInWithPhoneNumber(auth, phoneNumber, appVerifier);
    return { confirmationResult, error: null };
  } catch (error) {
    console.error("Phone OTP send error:", error);
    return { confirmationResult: null, error: error.message || "Could not send verification SMS." };
  }
};

export default app;
