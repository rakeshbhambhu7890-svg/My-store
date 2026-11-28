import {
  Bill,
  LanguageCode,
  MonthlyExpenseRecord,
  Product,
  ShopProfile,
  UdharCustomer,
} from '../types';

const KEYS = {
  PRODUCTS: 'vk_store_products',
  BILLS: 'vk_store_bills',
  CUSTOMERS: 'vk_store_customers',
  EXPENSES: 'vk_store_expenses',
  SHOP_PROFILE: 'vk_store_profile',
  LANGUAGE: 'vk_store_language',
  BILL_SEQ: 'vk_store_bill_seq',
  CLEANED_V1_SEED: 'vk_v2_seed_removed',
};

const LEGACY_SEED_KEYS = [
  'vyaparkhata_products_v1',
  'vyaparkhata_bills_v1',
  'vyaparkhata_customers_v1',
  'vyaparkhata_expenses_v1',
  'vyaparkhata_shop_profile_v1',
  'vyaparkhata_bill_seq_v1',
];

function ensureLegacySeedRemoved(): void {
  if (localStorage.getItem(KEYS.CLEANED_V1_SEED) === 'true') return;
  LEGACY_SEED_KEYS.forEach((k) => localStorage.removeItem(k));
  // Preserve previously chosen language if present
  const oldLang = localStorage.getItem('vyaparkhata_language_v1');
  if (oldLang && !localStorage.getItem(KEYS.LANGUAGE)) {
    localStorage.setItem(KEYS.LANGUAGE, oldLang);
  }
  localStorage.removeItem('vyaparkhata_language_v1');
  localStorage.setItem(KEYS.CLEANED_V1_SEED, 'true');
}

export function getTodayKey(date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getMonthKey(date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  return `${y}-${m}`;
}

export function isSameDay(isoString: string, dayKey: string): boolean {
  const d = new Date(isoString);
  return getTodayKey(d) === dayKey;
}

export function isSameMonth(isoString: string, monthKey: string): boolean {
  const d = new Date(isoString);
  return getMonthKey(d) === monthKey;
}

export function formatINR(amount: number): string {
  const rounded = Math.round(amount * 100) / 100;
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: Number.isInteger(rounded) ? 0 : 2,
  }).format(rounded);
}

export function formatDateTime(isoString: string): string {
  const d = new Date(isoString);
  return d.toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

const DEFAULT_SHOP_PROFILE: ShopProfile = {
  shopName: 'My Store',
  ownerName: '',
  phone: '',
  address: '',
};

export function loadProducts(): Product[] {
  ensureLegacySeedRemoved();
  const raw = localStorage.getItem(KEYS.PRODUCTS);
  if (!raw) return [];
  try {
    return JSON.parse(raw) as Product[];
  } catch {
    return [];
  }
}

export function saveProducts(products: Product[]): void {
  localStorage.setItem(KEYS.PRODUCTS, JSON.stringify(products));
}

export function loadBills(): Bill[] {
  ensureLegacySeedRemoved();
  const raw = localStorage.getItem(KEYS.BILLS);
  if (!raw) return [];
  try {
    return JSON.parse(raw) as Bill[];
  } catch {
    return [];
  }
}

export function saveBills(bills: Bill[]): void {
  localStorage.setItem(KEYS.BILLS, JSON.stringify(bills));
}

export function loadCustomers(): UdharCustomer[] {
  ensureLegacySeedRemoved();
  const raw = localStorage.getItem(KEYS.CUSTOMERS);
  if (!raw) return [];
  try {
    return JSON.parse(raw) as UdharCustomer[];
  } catch {
    return [];
  }
}

export function saveCustomers(customers: UdharCustomer[]): void {
  localStorage.setItem(KEYS.CUSTOMERS, JSON.stringify(customers));
}

export function loadExpensesMap(): Record<string, MonthlyExpenseRecord> {
  ensureLegacySeedRemoved();
  const raw = localStorage.getItem(KEYS.EXPENSES);
  if (!raw) return {};
  try {
    return JSON.parse(raw) as Record<string, MonthlyExpenseRecord>;
  } catch {
    return {};
  }
}

export function saveExpensesMap(expenses: Record<string, MonthlyExpenseRecord>): void {
  localStorage.setItem(KEYS.EXPENSES, JSON.stringify(expenses));
}

export function loadShopProfile(): ShopProfile {
  ensureLegacySeedRemoved();
  const raw = localStorage.getItem(KEYS.SHOP_PROFILE);
  if (!raw) return DEFAULT_SHOP_PROFILE;
  try {
    return JSON.parse(raw) as ShopProfile;
  } catch {
    return DEFAULT_SHOP_PROFILE;
  }
}

export function saveShopProfile(profile: ShopProfile): void {
  localStorage.setItem(KEYS.SHOP_PROFILE, JSON.stringify(profile));
}

export function loadLanguage(): LanguageCode {
  ensureLegacySeedRemoved();
  const raw = localStorage.getItem(KEYS.LANGUAGE);
  return (raw as LanguageCode) || 'en';
}

export function saveLanguage(lang: LanguageCode): void {
  localStorage.setItem(KEYS.LANGUAGE, lang);
}

export function getNextBillNumber(): string {
  const raw = localStorage.getItem(KEYS.BILL_SEQ);
  const current = raw ? parseInt(raw, 10) : 1000;
  const next = Number.isNaN(current) ? 1001 : current + 1;
  localStorage.setItem(KEYS.BILL_SEQ, String(next));
  return `INV-${next}`;
}

export function clearAllShopData(): void {
  localStorage.removeItem(KEYS.PRODUCTS);
  localStorage.removeItem(KEYS.BILLS);
  localStorage.removeItem(KEYS.CUSTOMERS);
  localStorage.removeItem(KEYS.EXPENSES);
  localStorage.removeItem(KEYS.BILL_SEQ);
}

export function formatWhatsAppBillText(bill: Bill, shop: ShopProfile): string {
  const statusText = bill.paymentMode === 'paid' ? 'PAID (Cash / Online)' : 'UDHAR (Credit Pending)';
  const lines: string[] = [
    `*${shop.shopName}*`,
    ...(shop.address ? [shop.address] : []),
    `--------------------------------`,
    `Bill No: *${bill.billNumber}*`,
    `Date: ${formatDateTime(bill.dateISO)}`,
    ...(bill.customerName ? [`Customer: ${bill.customerName}`] : []),
    `Status: *${statusText}*`,
    `--------------------------------`,
    `*Items:*`,
    ...bill.items.map(
      (item, idx) =>
        `${idx + 1}. ${item.name} (${item.qty} x ${formatINR(item.sellingPrice)}) = ${formatINR(
          item.qty * item.sellingPrice
        )}`
    ),
    `--------------------------------`,
    `*Total Amount: ${formatINR(bill.totalAmount)}*`,
    `Thank you for your business!`,
  ];
  return lines.join('\n');
}

export function buildWhatsAppBillUrl(bill: Bill, shop: ShopProfile): string {
  const text = encodeURIComponent(formatWhatsAppBillText(bill, shop));
  const cleanPhone = (bill.customerPhone || '').replace(/\D/g, '');
  if (cleanPhone.length === 10) {
    return `https://wa.me/91${cleanPhone}?text=${text}`;
  }
  if (cleanPhone.length > 10) {
    return `https://wa.me/${cleanPhone}?text=${text}`;
  }
  return `https://wa.me/?text=${text}`;
}

export function buildWhatsAppPaymentUrl(
  customer: UdharCustomer,
  paidAmount: number,
  remainingBalance: number,
  shop: ShopProfile,
  note?: string
): string {
  const statusLine =
    remainingBalance <= 0
      ? `Account Status: *CLEARED (₹0 Due)* ✅`
      : `Remaining Udhar Balance: *${formatINR(remainingBalance)}*`;

  const lines: string[] = [
    `*${shop.shopName}*`,
    `Payment Receipt Confirmation`,
    `--------------------------------`,
    `Dear *${customer.name}*,`,
    `We have received your payment of *${formatINR(paidAmount)}*${note ? ` (${note})` : ''}.`,
    statusLine,
    `Date: ${formatDateTime(new Date().toISOString())}`,
    `--------------------------------`,
    `Thank you!`,
  ];

  const text = encodeURIComponent(lines.join('\n'));
  const cleanPhone = customer.phone.replace(/\D/g, '');
  const target = cleanPhone.length === 10 ? `91${cleanPhone}` : cleanPhone;
  return `https://wa.me/${target}?text=${text}`;
}
