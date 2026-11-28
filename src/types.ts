export type ActiveTab = 'dashboard' | 'billing' | 'udhar' | 'inventory';

export type PaymentMode = 'paid' | 'udhar';

export type LanguageCode =
  | 'en'
  | 'hi'
  | 'as'
  | 'bn'
  | 'brx'
  | 'doi'
  | 'gu'
  | 'kn'
  | 'ks'
  | 'kok'
  | 'mai'
  | 'ml'
  | 'mni'
  | 'mr'
  | 'ne'
  | 'or'
  | 'pa'
  | 'sa'
  | 'sat'
  | 'sd'
  | 'ta'
  | 'te'
  | 'ur';

export interface Product {
  id: string;
  name: string;
  purchasePrice: number;
  sellingPrice: number;
  stock: number;
  unit?: string;
  updatedAt: string;
}

export interface BillItem {
  productId: string;
  name: string;
  qty: number;
  purchasePrice: number;
  sellingPrice: number;
}

export interface Bill {
  id: string;
  billNumber: string;
  dateISO: string;
  items: BillItem[];
  totalAmount: number;
  totalCost: number;
  profit: number;
  paymentMode: PaymentMode;
  customerId?: string;
  customerName?: string;
  customerPhone?: string;
}

export interface UdharTransaction {
  id: string;
  type: 'bill' | 'payment';
  amount: number;
  dateISO: string;
  billId?: string;
  billNumber?: string;
  itemsSummary?: string;
  note?: string;
}

export interface UdharCustomer {
  id: string;
  name: string;
  phone: string; // 10 digits
  totalCredit: number;
  totalPaid: number;
  balance: number;
  status: 'pending' | 'cleared';
  updatedAt: string;
  transactions: UdharTransaction[];
}

export interface MonthlyExpenseRecord {
  rent: number;
  electricity: number;
  staff: number;
  other: number;
}

export interface ShopProfile {
  shopName: string;
  ownerName: string;
  phone: string;
  address: string;
}
