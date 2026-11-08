import { BusinessCategory, ReceiptBrandingSettings } from '../types';

export interface CategoryMetadata {
  id: BusinessCategory;
  name: string;
  iconName: string;
  description: string;
  sampleProducts: string[];
  suggestedTax: number;
}

export const BUSINESS_CATEGORIES: CategoryMetadata[] = [
  {
    id: 'Medical Store / Pharmacy',
    name: 'Medical Store / Pharmacy',
    iconName: 'Pill',
    description: 'Prescription medicines, surgical supplies, OTC drugs, health supplements',
    sampleProducts: ['Amoxicillin 500mg', 'Paracetamol 500mg', 'Vitamin C 1000mg', 'Digital Thermometer', 'Surgical Face Mask (Box)'],
    suggestedTax: 5,
  },
  {
    id: 'Restaurant / Cafe',
    name: 'Restaurant / Cafe',
    iconName: 'UtensilsCrossed',
    description: 'Dine-in, takeaway, artisan bakery, specialty coffee, cloud kitchens',
    sampleProducts: ['Artisan Cappuccino', 'Gourmet Beef Burger', 'Margherita Woodfired Pizza', 'Truffle French Fries', 'Fresh Berry Cheesecake'],
    suggestedTax: 10,
  },
  {
    id: 'Grocery Store / Supermarket',
    name: 'Grocery Store / Supermarket',
    iconName: 'ShoppingBasket',
    description: 'Daily fresh produce, pantry essentials, household consumables, beverages',
    sampleProducts: ['Organic Whole Milk 1L', 'Farm Fresh Eggs (12pk)', 'Basmati Rice 5kg', 'Extra Virgin Olive Oil 750ml', 'Whole Grain Bread'],
    suggestedTax: 0,
  },
  {
    id: 'Clothing Store / Boutique',
    name: 'Clothing Store / Boutique',
    iconName: 'Shirt',
    description: 'Apparel, footwear, fashion accessories, couture & ready-to-wear',
    sampleProducts: ['Tailored Cotton Blazer', 'Slim-fit Denim Trousers', 'Silk Evening Scarf', 'Leather Formal Oxford Shoes', 'Casual Linen Shirt'],
    suggestedTax: 12,
  },
  {
    id: 'Electronics & Mobile',
    name: 'Electronics & Mobile',
    iconName: 'Smartphone',
    description: 'Mobile smartphones, laptops, audio gear, accessories and repair services',
    sampleProducts: ['Wireless Noise-Canceling Earbuds', 'Fast USB-C 65W GaN Charger', 'Tempered Glass Screen Protector', 'MagSafe Power Bank 10000mAh', 'USB 3.2 Hub Adapter'],
    suggestedTax: 15,
  },
  {
    id: 'Salon & Beauty',
    name: 'Salon & Beauty',
    iconName: 'Sparkles',
    description: 'Hair styling, spa treatments, skincare therapies, cosmetic retail',
    sampleProducts: ['Executive Haircut & Styling', 'Deep Hydration Facial Treatment', 'Aromatherapy Full Body Massage', 'Argan Oil Hair Serum 100ml', 'Deluxe Manicure & Pedicure'],
    suggestedTax: 8,
  },
  {
    id: 'Freelancer / Consultant',
    name: 'Freelancer / Consultant',
    iconName: 'Briefcase',
    description: 'Designers, copywriters, legal advisors, business strategists & contractors',
    sampleProducts: ['Brand Identity Design Sprint', 'Full-stack UI/UX Prototyping (Hourly)', 'SEO Content Strategy Retainer', 'Technical Architecture Audit', 'Advisory Session (60 min)'],
    suggestedTax: 0,
  },
  {
    id: 'Software Company',
    name: 'Software Company',
    iconName: 'Code',
    description: 'Custom software development, SaaS subscriptions, cloud maintenance',
    sampleProducts: ['Enterprise Cloud Hosting (Monthly)', 'Custom API Integration Module', 'Monthly Software SLA Maintenance', 'Security Penetration Testing', 'Dedicated Developer Sprint (Weekly)'],
    suggestedTax: 10,
  },
  {
    id: 'Educational Institute',
    name: 'Educational Institute',
    iconName: 'GraduationCap',
    description: 'Schools, academies, tutoring centers, professional certification courses',
    sampleProducts: ['Full-Stack Bootcamp Tuition', 'Registration & Exam Assessment Fee', 'Course Workbooks & Lab Kit', 'One-on-One Tutoring Session', 'Certificate Issuance Fee'],
    suggestedTax: 0,
  },
  {
    id: 'Construction & Contracting',
    name: 'Construction & Contracting',
    iconName: 'Hammer',
    description: 'Civil construction, renovation, architectural builds, site supervision',
    sampleProducts: ['Architectural Blueprint Planning', 'Site Excavation & Foundation Work', 'High-Grade Concrete Pouring (sq ft)', 'Drywall & Ceiling Installation', 'Electrical Wiring Overhaul'],
    suggestedTax: 8,
  },
  {
    id: 'Real Estate',
    name: 'Real Estate',
    iconName: 'Building2',
    description: 'Property brokerage, commercial leasing, residential sales & appraisal',
    sampleProducts: ['Commercial Lease Brokerage Fee', 'Property Valuation & Survey Report', 'Tenant Vetting & Documentation', 'Property Marketing Package', 'Asset Management Monthly Retainer'],
    suggestedTax: 5,
  },
  {
    id: 'Automobile & Repair',
    name: 'Automobile & Repair',
    iconName: 'Car',
    description: 'Vehicle maintenance, tire service, auto body repair, spare parts',
    sampleProducts: ['Synthetic Motor Oil Change & Filter', 'Ceramic Brake Pads Replacement', 'Computerized Wheel Alignment', 'Engine Diagnostic Scan', 'AC Recharge & Cabin Filter Service'],
    suggestedTax: 10,
  },
  {
    id: 'Hardware Store',
    name: 'Hardware Store',
    iconName: 'Wrench',
    description: 'Power tools, building hardware, plumbing supplies, paints & fasteners',
    sampleProducts: ['Cordless Brushless Drill 20V', 'Weatherproof Acrylic Paint 1 Gallon', 'High-Tensile Steel Screws Box (100ct)', 'Brass Ball Valve 1/2-Inch', 'Heavy-Duty 25ft Tape Measure'],
    suggestedTax: 10,
  },
  {
    id: 'Online Store / E-commerce',
    name: 'Online Store / E-commerce',
    iconName: 'Globe',
    description: 'Direct-to-consumer online brands, dropshipping, multi-channel retailers',
    sampleProducts: ['Ergonomic Memory Foam Pillow', 'Insulated Stainless Steel Flask 1L', 'Minimalist Leather Cardholder', 'Aroma Diffuser with Essential Oils', 'Express Courier Delivery Fee'],
    suggestedTax: 10,
  },
  {
    id: 'General Store',
    name: 'General Store',
    iconName: 'Store',
    description: 'Neighborhood convenience items, daily goods, stationary & sundries',
    sampleProducts: ['Rechargeable LED Emergency Torch', 'Notebook & Gel Pen Set', 'AA Alkaline Batteries (4-Pack)', 'Multi-surface Cleaning Spray 500ml', 'Snack & Beverage Combo Pack'],
    suggestedTax: 5,
  },
  {
    id: 'Other',
    name: 'Other',
    iconName: 'Layers',
    description: 'Custom specialized business models and unique service providers',
    sampleProducts: ['Standard Service Consultation', 'Custom Project Milestone 1', 'Specialized Material Supply', 'Hourly Skilled Labor', 'Expedited Delivery Handling'],
    suggestedTax: 10,
  },
];

export interface CurrencyOption {
  code: string;
  name: string;
  symbol: string;
}

export const CURRENCY_OPTIONS: CurrencyOption[] = [
  { code: 'USD', name: 'US Dollar', symbol: '$' },
  { code: 'EUR', name: 'Euro', symbol: '€' },
  { code: 'GBP', name: 'British Pound', symbol: '£' },
  { code: 'INR', name: 'Indian Rupee', symbol: '₹' },
  { code: 'AED', name: 'UAE Dirham', symbol: 'AED ' },
  { code: 'SAR', name: 'Saudi Riyal', symbol: 'SAR ' },
  { code: 'CAD', name: 'Canadian Dollar', symbol: 'CA$' },
  { code: 'AUD', name: 'Australian Dollar', symbol: 'AU$' },
  { code: 'PKR', name: 'Pakistani Rupee', symbol: 'Rs ' },
  { code: 'SGD', name: 'Singapore Dollar', symbol: 'SG$' },
  { code: 'MYR', name: 'Malaysian Ringgit', symbol: 'RM ' },
  { code: 'ZAR', name: 'South African Rand', symbol: 'R ' },
];

export const DEFAULT_BRANDING_SETTINGS: ReceiptBrandingSettings = {
  template: 'modern-minimalist',
  accentColor: '#4F7C82', // Brand Primary
  logoPosition: 'left',
  showLogo: true,
  showSku: true,
  showTaxColumn: true,
  showDiscountColumn: true,
  showNotes: true,
  showSignature: true,
  showQrCode: true,
  receiptPrefix: 'REC-',
  nextReceiptNumber: 1001,
  defaultFooterNote: 'Thank you for your business! We appreciate your partnership.',
  termsAndConditions: 'Goods once sold are subject to our standard 7-day exchange policy with original receipt.',
  paperSize: 'a4',
};
