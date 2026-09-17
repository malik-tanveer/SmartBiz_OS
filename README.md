# SmartBiz OS (Invoicify Pro) 🚀

> **Next-Generation Cloud POS, Thermal Receipt Generator & Real-Time Multi-Tenant Business Management Suite**  
> **Lead Architect & Developer:** **Tanveer Developer**  
> **Firebase Project:** `smartbiz-os-92c8b`

---

## 🌟 Overview

**SmartBiz OS** is an enterprise-grade, cloud-powered Business Operating System and Point-of-Sale (POS) platform designed for retail, wholesale, pharmacies, supermarkets, and service enterprises. It empowers business owners to manage invoices, thermal receipts, products, inventory, customers, and analytics from any device with real-time Firebase cloud synchronization.

---

## ✨ Key Features & Capabilities

### 1. 🖨️ Professional 80mm POS & Thermal Receipt Generator
- **Multi-Format Receipt Printing**: Support for 80mm thermal receipt format, standard 58mm compact format, and full A4 invoice layouts.
- **Dynamic QR Code Integration**: Auto-generated QR codes on every receipt for fast verification, customer feedback, and instant digital payments.
- **Direct Multi-Channel Dispatch**: Send receipts directly to customers via **WhatsApp Direct Link**, **Email**, or **SMS**.
- **Real-Time Tax & Discount Calculations**: Automated GST/VAT calculation, line-item discounts, custom payment methods (Cash, Card, Bank Transfer, JazzCash, EasyPaisa, UPI).

### 2. 🔐 Multi-Provider Firebase Authentication
- **Continue with Google**: One-click Google OAuth authentication with automatic profile creation.
- **Email & Password**: Secure enterprise login and registration with validation and profile linking.
- **Phone SMS OTP Verification**: Integrated Firebase phone auth with invisible reCAPTCHA for OTP verification.
- **Automatic State Persistence**: Cross-device session persistence powered by Firebase Auth and Firestore.

### 3. 🏢 Strict Multi-Tenant Data Isolation
- **Clean Slate for New Users**: When a new business registers, they start with a clean workspace (0 products, 0 receipts, 0 customers) rather than dummy template data.
- **Cross-Device Recovery**: Logging in from any computer, tablet, or phone immediately pulls your business profile, inventory, and customer database from Cloud Firestore.
- **Unique Identification**: Every user, business, receipt, product, and customer is assigned a globally unique ID (`users/{uid}`, `businesses/{bizId}`, `receipts/{recId}`, etc.).

### 4. 📦 Inventory & Stock Control
- Real-time stock decrement upon receipt completion.
- Low-stock warning indicators and batch tracking.
- Fast SKU/Barcode search and category filters.

### 5. 👥 Customer Relationship Management (CRM)
- Customer transaction history and lifetime spend tracking.
- Quick auto-fill customer details directly on invoice checkout.
- Direct contact links via phone, email, and WhatsApp.

### 6. 📊 Real-Time Financial & Sales Analytics
- Interactive revenue charts, top-selling products, and payment breakdown.
- Daily, weekly, monthly, and yearly revenue tracking.
- Average order value (AOV) and customer acquisition trends.

---

## 🌐 Public & Workspace Navigation Architecture

SmartBiz OS provides a modern UI architecture separating public marketing pages from the authenticated business workspace:

### Public Pages (Unified `PublicNavbar` & `PublicFooter`):
- **`/`**: Brand Landing Page with hero section, live feature showcase, feature highlights, and interactive demo.
- **`/about`**: About Us page highlighting the platform mission, vision, and creator (**Tanveer Developer**).
- **`/help`**: Help Center with categorized FAQs, thermal printer configuration guides, and troubleshooting steps.
- **`/contact`**: Contact & Support page with inquiry form and direct contact channels.
- **`/privacy`**: Comprehensive Privacy Policy explaining data storage, Firestore encryption, and user rights.
- **`/terms`**: Terms & Conditions detailing license terms, usage rules, and SLA.
- **`/login`**: Multi-provider login & business registration portal.

### Authenticated Workspace (`/app/*`):
- **`/app`**: Real-time Business Executive Dashboard.
- **`/app/receipts`**: Receipt History, reprint, share modal, and PDF export.
- **`/app/receipts/new`**: Fast POS Receipt Builder with live thermal preview.
- **`/app/products`**: Product & Inventory Manager.
- **`/app/customers`**: Customer CRM & Ledger.
- **`/app/analytics`**: Sales & Revenue Intelligence.
- **`/app/settings`**: Business Profile Customizer (logo, currency, tax rates, thermal printer width, QR configuration).

---

## 🛠️ Tech Stack & Architecture

| Technology | Purpose |
| :--- | :--- |
| **React 18** + **TypeScript** | High-performance frontend UI with strict type safety |
| **Vite** | Ultra-fast build tool and development server |
| **Tailwind CSS** | Custom responsive design system with custom brand palette |
| **Lucide Icons** | Crisp, scalable SVG iconography |
| **Firebase App & Auth** | Multi-provider authentication (Google, Phone OTP, Email) |
| **Cloud Firestore** | Real-time multi-tenant NoSQL database with offline persistence |
| **Firebase Analytics** | Usage tracking and performance metrics |
| **Firebase Hosting** | High-speed global CDN deployment with SPA URL rewriting |

---

## 📁 Firebase Configuration (`src/firebase.js`)

Firebase is initialized with official production credentials:

```javascript
import { initializeApp, getApps, getApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth, GoogleAuthProvider } from "firebase/auth";
import { getAnalytics, isSupported } from "firebase/analytics";

export const firebaseConfig = {
  apiKey: "AIzaSyDJvL6A0AJT110p_Kp55z6Za6Kf2U41fs0",
  authDomain: "smartbiz-os-92c8b.firebaseapp.com",
  projectId: "smartbiz-os-92c8b",
  storageBucket: "smartbiz-os-92c8b.firebasestorage.app",
  messagingSenderId: "1074502754400",
  appId: "1:1074502754400:web:9dc22e13a162379517a305",
  measurementId: "G-163Q66YT2H"
};

export const app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);
export const db = getFirestore(app);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
```

### Firestore Database Schema

- **`users/{uid}`**: Stores user credentials, phone, linked `businessId`, and registration timestamps.
- **`businesses/{businessId}`**: Stores legal business name, tagline, address, phone, logo URL, currency symbol, default tax rate, and receipt footer text.
- **`products/{productId}`**: Stores product name, SKU, price, cost price, current stock, category, and `ownerUid` / `businessId`.
- **`customers/{customerId}`**: Stores customer full name, phone number, email, address, total spent, and invoice count.
- **`receipts/{receiptId}`**: Stores complete invoice payload, line items, discounts, taxes, payment mode, cashier details, timestamp, and unique invoice number.

---

## 🚀 Getting Started

### 1. Prerequisites
- **Node.js** (v18.0.0 or later recommended)
- **npm** or **yarn** or **pnpm**
- **Firebase CLI** (`npm install -g firebase-tools`)

### 2. Installation
```bash
# Clone or navigate to the project directory
cd Product

# Install dependencies
npm install
```

### 3. Run Development Server
```bash
npm run dev
```
Open your browser at `http://localhost:5173`.

### 4. Build for Production
```bash
npm run build
```
The optimized bundle will be generated in the `dist/` directory.

### 5. Deploy to Firebase Hosting
```bash
# Login to your Firebase account (if not already logged in)
firebase login

# Deploy hosting directly to smartbiz-os-92c8b
firebase deploy --only hosting
```

---

## 👨‍💻 Author & Credits

- **Creator & Lead Architect**: **Tanveer Developer**
- **Platform**: SmartBiz OS (Invoicify Pro)
- **License**: MIT License & proprietary rights reserved.
