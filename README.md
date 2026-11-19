# SmartBiz OS

SmartBiz OS is a responsive business workspace for products and inventory, customers, receipts, and sales analytics. It is a React + TypeScript single-page app backed by Firebase Authentication and Cloud Firestore.

## Contents

- [Features](#features)
- [Requirements](#requirements)
- [Local setup](#local-setup)
- [Firebase setup](#firebase-setup)
- [Using the app](#using-the-app)
- [Importing JSON](#importing-json)
- [Data and privacy](#data-and-privacy)
- [Build and deploy](#build-and-deploy)
- [Troubleshooting](#troubleshooting)

## Features

- Email/password signup with a guided business profile setup, login, and logout.
- Business-specific product catalog, stock updates, customer directory, receipts, and receipt history.
- Receipt printing, PDF export, and sharing options.
- Sales analytics with Chart.js line, bar, and doughnut charts; the sales chart supports 7, 14, 30, and 90 day ranges.
- Dashboard sales charts, low-stock indicators, outstanding balance reminders, and quick actions.
- Cross-device Firestore updates for the signed-in business when connected.
- Product and customer import from JSON files.
- Public Home, About, Help, Contact, Privacy, Terms, and read-only `/demo` pages.
- Light and dark themes. The selected theme is remembered in the browser.
- Escape closes the topmost open dialog, menu, or drawer.

## Requirements

- Node.js 20 or newer (Node.js 22 LTS recommended).
- npm.
- A Firebase project for Authentication and Cloud Firestore features.
- Firebase CLI only if you plan to deploy Hosting.

## Local setup

```bash
npm install
Copy-Item .env.example .env
```

Fill `.env` with your Firebase **Web app** configuration (see [Firebase setup](#firebase-setup)), then run:

```bash
npm run dev
```

Vite prints the local development URL, usually `http://localhost:5173`.

Check TypeScript and create a production build with:

```bash
npm run build
```

The output is written to `dist/`.

## Firebase setup

1. Create or select a Firebase project and register a **Web app** in Project settings.
2. Copy its Web app configuration into `.env`, using the variable names in `.env.example`:

   ```dotenv
   VITE_FIREBASE_API_KEY=your-web-api-key
   VITE_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
   VITE_FIREBASE_PROJECT_ID=your-project-id
   VITE_FIREBASE_STORAGE_BUCKET=your-project.firebasestorage.app
   VITE_FIREBASE_MESSAGING_SENDER_ID=your-sender-id
   VITE_FIREBASE_APP_ID=your-web-app-id
   VITE_FIREBASE_MEASUREMENT_ID=your-measurement-id
   ```

3. In Firebase Authentication, enable Email/Password. Enable Google or Phone providers only if you want those sign-in methods.
4. Create a Cloud Firestore database and configure rules that restrict each user's reads and writes to their own business records.
5. Add your local and production website domains to Firebase Authentication's authorized domains.

The app also supports setting Firebase configuration from its Settings page. Local configuration is stored in that browser only.

### Firebase keys and security

`.env` and `.env.*` are ignored by Git; `.env.example` is a placeholder template. Never add a Firebase Admin SDK private key, service account JSON, or other server secret to this frontend project.

Vite's `VITE_*` values are included in the browser build, so putting a Firebase Web API key in `.env` keeps it out of source control but does **not** make it secret from website visitors. Restrict the Web API key to the required APIs and allowed website referrers. Firestore Security Rules and Authentication must enforce data access. Do not use `allow read, write: if true` on a live database: that grants public access to the database.

## Using the app

### Signup and login

1. Open `/signup`, enter an email and password, then continue to business setup.
2. Enter owner details and business information, then launch the workspace.
3. Later, log in with the same email and password. The app loads the business associated with that Firebase account.
4. If a signup created the Firebase Auth account but business setup did not finish, retry setup with the same email and password to resume it.

### Workspace pages

- `/app`: sales and operational dashboard.
- `/app/products`: add, edit, search, adjust stock, and import products.
- `/app/customers`: manage customer details and import customers.
- `/app/receipts/new`: create a receipt. Unavailable or out-of-stock physical products cannot be sold; service and digital items are not limited by physical stock.
- `/app/receipts`: browse and manage receipt history.
- `/app/analytics`: inspect sales, payments, products, and customer charts.
- `/app/settings`: edit the business profile, branding, currency, and tax defaults.
- `/demo`: read-only sample Software Company workspace. Demo data is not connected to a user's account.

Use the business switcher in the workspace navbar to change between available business workspaces. Use the theme toggle in the navbar to switch Light/Dark mode.

## Importing JSON

Choose **Import JSON** on the Products or Customers page. A file can contain an array directly or an object with the relevant array property. The importer assigns IDs and business IDs; do not include those fields in the file.

### Products

Required: `name` and numeric `price`. Supported optional values include `sku`, `category`, `type` (`physical`, `service`, or `digital`), `description`, `costPrice`, `taxRate`, `stock`, `lowStockThreshold`, `isAvailable`, `imageUrl`, and `unit`.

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

Required: `name`. Supported optional values include `phone`, `email`, `address`, `group` (`Regular`, `VIP`, `Wholesale`, `Corporate`, or `Walk-in`), and `notes`.

```json
{
  "customers": [
    { "name": "Ayesha Khan", "phone": "+923001234567", "email": "ayesha@example.com", "group": "Regular" }
  ]
}
```

Rows without required fields are skipped. An invalid JSON file or a file with no valid rows shows an import error.

## Data and privacy

The workspace caches business records in browser local storage for local persistence. When Firebase is configured and the user is signed in, the app also saves records to Firestore and listens for updates to the current business. A cloud-save error is reported in the app; a browser-local copy does not itself guarantee that a record reached Firestore.

The Firestore data model uses `users/{uid}` for account profiles and collections for `businesses`, `products`, `customers`, and `receipts`. Business-owned records carry a business ID and owner UID. Configure and test rules in Firebase for your actual schema before using real customer or financial data.

## Build and deploy

```bash
npm run build
firebase login
firebase use <your-project-id>
firebase deploy --only hosting
```

The repository's `firebase.json` publishes `dist/` and rewrites routes to `index.html` for client-side routing. Set the production `VITE_FIREBASE_*` variables in the environment used to build the site, then build and deploy. Do not commit `.env`.

## Troubleshooting

- **Firebase Auth is not initialized:** check that `.env` has the API key, project ID, and app ID, then restart Vite.
- **Firestore permission error:** review Firestore Rules and confirm the signed-in user has access to their own documents.
- **Signup says the email already exists:** log in with that account or resume incomplete business setup with the same credentials.
- **Cloud changes do not appear on another device:** confirm both devices are online, signed into the same Firebase account, and using the same Firebase project.
- **JSON import rejects rows:** check the required fields and JSON examples above.
