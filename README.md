# SmartBiz OS

SmartBiz OS is a responsive business workspace for managing products and stock, customers, receipts, and sales analytics. It is a React + TypeScript single-page application. Firebase Authentication handles sign-in, and Cloud Firestore stores and synchronizes workspace records when Firebase is configured.

## Contents

- [Features](#features)
- [Requirements](#requirements)
- [Run locally](#run-locally)
- [Firebase setup](#firebase-setup)
- [Create an account and sign in](#create-an-account-and-sign-in)
- [Use the workspace](#use-the-workspace)
- [Import products and customers](#import-products-and-customers)
- [Where your data is stored and how it is protected](#where-your-data-is-stored-and-how-it-is-protected)
- [Build and deploy](#build-and-deploy)
- [Troubleshooting](#troubleshooting)

## Features

- Email and password signup, login, and logout.
- A business profile created during signup and linked to the signed-in account.
- Product and service catalog, physical stock adjustments, customers, receipts, and receipt history.
- Receipt templates, printing, PDF download, and sharing.
- Dashboard and Chart.js sales, payment, customer, and product analytics.
- Product and customer JSON import, plus business data JSON export from Settings.
- Firestore real-time updates and cross-device access for data that has reached the cloud.
- A pending-sync queue with automatic retry, manual retry, and online/sync status in the workspace sidebar.
- Responsive desktop tables and mobile cards for products, customers, and receipts.
- Public Home, About, Help, Contact, Privacy, and Terms pages.
- Interactive `/demo` workspace with Sofotonic sample data. Demo edits are temporary and are not written to the business database.
- Light and dark themes; Escape closes the topmost supported dialog or drawer.

## Requirements

- Node.js 20 or newer (Node.js 22 LTS recommended).
- npm.
- A Firebase project with a registered Web app, Email/Password Authentication, and Cloud Firestore.
- Firebase CLI only if deploying to Firebase Hosting.

## Run locally

Install dependencies and create your local environment file:

```powershell
npm install
Copy-Item .env.example .env
```

On macOS or Linux, use `cp .env.example .env` instead of `Copy-Item`.

Fill `.env` with the Firebase Web app configuration described in [Firebase setup](#firebase-setup), then start Vite:

```bash
npm run dev
```

Open the local URL printed by Vite, usually `http://localhost:5173`.

Create a production build with:

```bash
npm run build
```

The build is written to `dist/`. To preview that build locally, run `npm run preview`.

## Firebase setup

1. Create or select a project in the [Firebase Console](https://console.firebase.google.com/) and register a **Web app** in Project settings.
2. Copy the Web app configuration into `.env`, using the names in `.env.example`:

   ```dotenv
   VITE_FIREBASE_API_KEY=your-web-api-key
   VITE_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
   VITE_FIREBASE_PROJECT_ID=your-project-id
   VITE_FIREBASE_STORAGE_BUCKET=your-project.firebasestorage.app
   VITE_FIREBASE_MESSAGING_SENDER_ID=your-sender-id
   VITE_FIREBASE_APP_ID=your-web-app-id
   VITE_FIREBASE_MEASUREMENT_ID=your-measurement-id
   ```

   Use values from your own Firebase Web app. Restart the Vite dev server after changing `.env`.
3. In **Firebase Console → Authentication → Sign-in method**, enable **Email/Password**. Other providers are only needed if you enable their corresponding login flows.
4. Create a Cloud Firestore database.
5. Configure and test Firestore Security Rules so each signed-in user can access only the documents for their own account/business. This repository does not include a deployable Firestore rules file; the rules in your Firebase project control access. Never use `allow read, write: if true` on a live database.
6. Add the local and deployed website hostnames to **Authentication → Settings → Authorized domains**.

The Firebase Web config is public client configuration, not an admin secret. `VITE_*` values are embedded in the browser build. Do not put service-account JSON, Admin SDK credentials, or private server keys in `.env` or frontend code. Restrict the Web API key to the APIs and website referrers you need, and rely on Authentication plus Firestore Security Rules for access control.

## Create an account and sign in

1. Open `/signup` and enter an email plus a password of at least 6 characters.
2. Choose **Continue to Business Setup**. This opens the business registration steps; the account and business are created when the final setup is submitted.
3. Enter the owner's name and phone, business name and contact details, then choose the business category and currency.
4. Select **Launch My Business Workspace** and wait for the account and business save to finish. Errors appear in the setup dialog so you can correct the issue or retry.
5. Later, open `/login` and use the same email and password. The workspace associated with that Firebase account will load.
6. Select **Log Out** from the workspace account menu when finished.

If Firebase reports that an email is already registered, sign in with that account. If account creation succeeded but business setup did not complete, continue setup using the same credentials. A Firebase config is required for signup and login; without it, the app cannot create or authenticate cloud accounts.

## Use the workspace

- `/app` — dashboard with sales totals, stock alerts, recent activity, and charts.
- `/app/products` — add/edit products and services, search/filter the catalog, adjust physical stock, or import JSON.
- `/app/customers` — manage customer contact details, groups, purchase history, and JSON imports.
- `/app/receipts/new` — create a receipt. Physical products must be available and have enough stock; receipt creation deducts stock for linked products.
- `/app/receipts` — search and filter receipt history, change payment status, preview, share, or delete receipts.
- `/app/analytics` — inspect sales trends, payment mix, product performance, and customer activity. Switch between line/bar charts and date ranges.
- `/app/settings` — edit the business profile, branding, currency, and tax defaults; export a JSON backup.
- `/demo` — explore the Sofotonic sample workspace. Changes are session-only and are not saved to the account or cloud.

The workspace sidebar shows cloud status. When a cloud save is pending, the app queues it in this browser, retries automatically when possible, and offers a **Retry** action. Keep the source browser profile until pending changes show as synced; pending changes on one device are not yet available on another device.

Use the navbar theme control to switch Light/Dark mode. Use the business switcher if the signed-in account has multiple businesses.

## Import products and customers

On the Products or Customers page, choose **Import JSON**. A file may contain an array directly or an object with a `products` or `customers` array. IDs and business IDs are generated by the app; do not include them in imported rows.

### Products

Required fields: `name` and numeric `price`. Supported optional fields include `sku`, `category`, `type` (`physical`, `service`, or `digital`), `description`, `costPrice`, `taxRate`, `stock`, `lowStockThreshold`, `isAvailable`, `imageUrl`, and `unit`.

```json
[
  {
    "name": "Coffee Beans 1kg",
    "sku": "COF-001",
    "category": "Coffee",
    "type": "physical",
    "price": 1800,
    "costPrice": 1250,
    "stock": 24,
    "lowStockThreshold": 5,
    "isAvailable": true,
    "unit": "bag"
  }
]
```

### Customers

Required field: `name`. Supported optional fields include `phone`, `email`, `address`, `group` (`Regular`, `VIP`, `Wholesale`, `Corporate`, or `Walk-in`), and `notes`.

```json
{
  "customers": [
    {
      "name": "Ayesha Khan",
      "phone": "+923001234567",
      "email": "ayesha@example.com",
      "group": "Regular"
    }
  ]
}
```

Rows missing required fields are skipped. Invalid JSON or a file with no valid rows shows an import error.

## Where your data is stored and how it is protected

- **Firebase Authentication** handles account sign-in credentials. The app stores account profile details separately from passwords; it does not write the raw password into business documents.
- **Cloud Firestore** is the cloud database for user profiles and business, product, customer, and receipt records. Firebase documents that data is encrypted in transit and that Cloud Firestore encrypts stored data at rest. This is infrastructure encryption; SmartBiz OS does not add end-to-end/client-side encryption before writing records to Firestore. See [Firebase privacy and security](https://firebase.google.com/support/privacy/) and [Firestore server-side encryption](https://firebase.google.com/docs/firestore/enterprise/server-side-encryption).
- **Browser local storage** keeps a local copy of workspace data and pending sync writes. This copy is not separately encrypted by the app. Protect access to your device and browser profile, especially on shared computers.
- **Firestore access depends on your deployed Security Rules.** Firebase encryption does not replace access rules. Check the rules in your own project before storing real customer or financial records.
- **Cross-device use:** sign in on the other device with the same Firebase account, use the same configured Firebase project, and connect to the internet. Firestore-backed updates then load through the app's live subscription. Unsynced changes remain on the original browser until they successfully sync.
- **Demo data** is isolated from the signed-in business and is not saved to Firestore or local business storage.

## Build and deploy

The included `firebase.json` configures Firebase Hosting to publish `dist/` and rewrite app routes to `index.html`.

```bash
npm run build
firebase login
firebase use <your-project-id>
firebase deploy --only hosting
```

Set production `VITE_FIREBASE_*` variables in the environment that runs the production build, then rebuild and deploy. A local `.env` is ignored by Git and is not sent when you push code to GitHub. Pushing to GitHub alone does not deploy a new Firebase Hosting build unless you separately configure a deployment workflow. Never commit `.env`.

## Troubleshooting

- **“Account services are unavailable” / Firebase not initialized:** check that `.env` contains the Firebase API key, project ID, and Web app ID; restart Vite. For a deployed site, set the `VITE_FIREBASE_*` variables in the build environment and rebuild/deploy.
- **Email/password signup fails:** enable Email/Password under Firebase Authentication and check the authorized domain.
- **Firestore permission error:** review the rules deployed in your Firebase project and make sure they allow the signed-in account's intended operations. Do not open the database to public reads/writes to work around permission errors.
- **Changes are waiting to sync:** reconnect the device, keep the same browser profile open, and use the sidebar's **Retry** button if needed. Confirm the status changes to “All changes synced.”
- **Records do not appear on another device:** confirm both devices use the same Firebase project and same signed-in account, that the source device's pending writes are synced, and that both devices are online.
- **JSON import fails or skips records:** validate JSON syntax and required fields using the examples above.
