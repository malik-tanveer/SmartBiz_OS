export type BusinessCategory =
  | 'Medical Store / Pharmacy'
  | 'Restaurant / Cafe'
  | 'Grocery Store / Supermarket'
  | 'Clothing Store / Boutique'
  | 'Electronics & Mobile'
  | 'Salon & Beauty'
  | 'Freelancer / Consultant'
  | 'Software Company'
  | 'Educational Institute'
  | 'Construction & Contracting'
  | 'Real Estate'
  | 'Automobile & Repair'
  | 'Hardware Store'
  | 'Online Store / E-commerce'
  | 'General Store'
  | 'Other';

export interface BusinessOwner {
  fullName: string;
  phone: string;
  email: string;
  role?: string;
}

export interface UserAccount {
  id: string;
  firebaseUid?: string; // Firebase Auth UID
  fullName: string;
  email: string;
  password?: string;
  phone: string;
  businessId: string;
  role: 'owner' | 'manager' | 'employee';
  invitationId?: string;
  createdAt: string;
}

export type TeamRole = 'manager' | 'employee';

export interface TeamInvitation {
  id: string;
  businessId: string;
  businessName: string;
  fullName: string;
  email: string;
  role: TeamRole;
  status: 'pending' | 'accepted' | 'revoked';
  createdByUid: string;
  createdAt: string;
  acceptedUid?: string;
}

export interface BusinessActivity {
  id: string;
  businessId: string;
  actorUid: string;
  actorName: string;
  actorRole: UserAccount['role'];
  action: string;
  targetType: 'product' | 'customer' | 'receipt' | 'business';
  targetId: string;
  targetName: string;
  details?: string;
  createdAt: string;
}

export type ReceiptTemplateType = 
  | 'modern-minimalist'
  | 'corporate-executive'
  | 'thermal-pos'
  | 'boutique-elegance'
  | 'industrial-blueprint';

export type LogoPosition = 'left' | 'center' | 'right' | 'hidden';

export interface ReceiptBrandingSettings {
  template: ReceiptTemplateType;
  accentColor: string;
  logoPosition: LogoPosition;
  showLogo: boolean;
  showSku: boolean;
  showTaxColumn: boolean;
  showDiscountColumn: boolean;
  showNotes: boolean;
  showSignature: boolean;
  showQrCode: boolean;
  receiptPrefix: string;
  nextReceiptNumber: number;
  defaultFooterNote: string;
  termsAndConditions: string;
  paperSize: 'a4' | 'letter' | '80mm' | '58mm';
}

export interface BusinessProfile {
  id: string;
  name: string;
  tagline?: string;
  category: BusinessCategory;
  customCategory?: string;
  phone: string;
  email?: string;
  address?: string;
  city?: string;
  country?: string;
  taxNumber?: string; // Tax ID / VAT / GST / NTN
  logoUrl?: string;
  currency: string;
  currencySymbol: string;
  defaultTaxRate: number; // percentage, e.g. 10 for 10%
  owner: BusinessOwner;
  brandingSettings: ReceiptBrandingSettings;
  createdAt: string;
}

export type ProductType = 'physical' | 'service' | 'digital';

export interface Product {
  id: string;
  businessId: string;
  name: string;
  sku: string;
  category: string;
  type: ProductType;
  description?: string;
  price: number;
  costPrice?: number; // for profit calculation
  taxRate?: number; // specific item tax override or default
  stock: number;
  lowStockThreshold: number;
  isAvailable: boolean;
  imageUrl?: string;
  unit?: string; // pcs, hrs, kg, box, etc.
  createdAt: string;
  updatedAt: string;
}

export interface Customer {
  id: string;
  businessId: string;
  name: string;
  phone?: string;
  email?: string;
  address?: string;
  group?: 'Regular' | 'VIP' | 'Wholesale' | 'Corporate' | 'Walk-in';
  notes?: string;
  createdAt: string;
}

export interface ReceiptItem {
  id: string;
  productId?: string;
  name: string;
  sku?: string;
  description?: string;
  quantity: number;
  unitPrice: number;
  costPrice?: number;
  taxRate: number; // percentage
  discount: number; // flat discount amount or percentage
  discountType: 'percentage' | 'fixed';
  total: number;
}

export type PaymentMethod = 
  | 'Cash' 
  | 'Credit Card' 
  | 'Debit Card' 
  | 'Bank Transfer' 
  | 'Mobile / UPI / Wallet' 
  | 'Store Credit' 
  | 'Unpaid';

export type PaymentStatus = 'Paid' | 'Partially Paid' | 'Pending' | 'Cancelled';

export interface Receipt {
  id: string;
  businessId: string;
  receiptNumber: string; // e.g. REC-2026-0001
  date: string; // ISO date string
  dueDate?: string;
  
  // Customer info
  customerId?: string;
  customerName: string;
  customerPhone?: string;
  customerEmail?: string;
  customerAddress?: string;

  // Items
  items: ReceiptItem[];

  // Calculation breakdowns
  subtotal: number;
  itemDiscountsTotal: number;
  overallDiscountType: 'percentage' | 'fixed';
  overallDiscountValue: number;
  overallDiscountTotal: number;
  taxRate: number; // overall tax rate applied to taxable amount
  taxTotal: number;
  additionalChargeName?: string;
  additionalChargeAmount: number;
  grandTotal: number;
  
  // Payment info
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  amountPaid: number;
  balanceDue: number;

  // Customization snapshot at time of issue
  notes?: string;
  terms?: string;
  templateSnapshot?: ReceiptTemplateType;
  accentColorSnapshot?: string;

  createdAt: string;
}

export interface SmartSuggestion {
  id: string;
  title: string;
  description: string;
  category: 'profile' | 'inventory' | 'customer' | 'finance' | 'receipt';
  actionType: 'open-profile' | 'add-product' | 'add-customer' | 'create-receipt' | 'customize-receipt' | 'settings';
  isDismissed: boolean;
  priority: 'high' | 'medium' | 'low';
}

export interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'info' | 'warning';
  title: string;
  message?: string;
}
