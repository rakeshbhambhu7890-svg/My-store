import { useEffect, useMemo, useState } from 'react';
import { BillingView } from './components/BillingView';
import { DashboardView } from './components/DashboardView';
import { Header } from './components/Header';
import { InventoryView } from './components/InventoryView';
import { MobileNav } from './components/MobileNav';
import { ReceiptModal } from './components/ReceiptModal';
import { ShopSettingsModal } from './components/ShopSettingsModal';
import { UdharKhataView } from './components/UdharKhataView';
import { getTranslations } from './i18n';
import { getLanguageOption } from './i18n/languages';
import {
  ActiveTab,
  Bill,
  BillItem,
  LanguageCode,
  MonthlyExpenseRecord,
  PaymentMode,
  Product,
  ShopProfile,
  UdharCustomer,
} from './types';
import {
  clearAllShopData,
  getNextBillNumber,
  loadBills,
  loadCustomers,
  loadExpensesMap,
  loadLanguage,
  loadProducts,
  loadShopProfile,
  saveBills,
  saveCustomers,
  saveExpensesMap,
  saveLanguage,
  saveProducts,
  saveShopProfile,
} from './utils/storage';

export default function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('dashboard');
  const [language, setLanguage] = useState<LanguageCode>(() => loadLanguage());
  const [shopProfile, setShopProfile] = useState<ShopProfile>(() => loadShopProfile());
  const [products, setProducts] = useState<Product[]>(() => loadProducts());
  const [bills, setBills] = useState<Bill[]>(() => loadBills());
  const [customers, setCustomers] = useState<UdharCustomer[]>(() => loadCustomers());
  const [expensesMap, setExpensesMap] = useState<Record<string, MonthlyExpenseRecord>>(
    () => loadExpensesMap()
  );

  const [activeReceiptBill, setActiveReceiptBill] = useState<Bill | null>(null);
  const [shopModalOpen, setShopModalOpen] = useState(false);

  const t = useMemo(() => getTranslations(language), [language]);
  const langMeta = useMemo(() => getLanguageOption(language), [language]);

  useEffect(() => {
    document.documentElement.lang = language;
    document.documentElement.dir = langMeta.rtl ? 'rtl' : 'ltr';
  }, [language, langMeta.rtl]);

  const handleLanguageChange = (nextLang: LanguageCode) => {
    setLanguage(nextLang);
    saveLanguage(nextLang);
  };

  const handleSaveShopProfile = (profile: ShopProfile) => {
    setShopProfile(profile);
    saveShopProfile(profile);
  };

  const handleUpdateMonthExpense = (
    monthKey: string,
    record: MonthlyExpenseRecord
  ) => {
    setExpensesMap((prev) => {
      const next = { ...prev, [monthKey]: record };
      saveExpensesMap(next);
      return next;
    });
  };

  const handleAddProduct = (data: Omit<Product, 'id' | 'updatedAt'>) => {
    const newProduct: Product = {
      ...data,
      id: `prod-${Date.now()}`,
      updatedAt: new Date().toISOString(),
    };
    setProducts((prev) => {
      const next = [newProduct, ...prev];
      saveProducts(next);
      return next;
    });
  };

  const handleAddBulkProducts = (items: Omit<Product, 'id' | 'updatedAt'>[]) => {
    const now = Date.now();
    const nowISO = new Date(now).toISOString();
    const newProducts: Product[] = items.map((data, idx) => ({
      ...data,
      id: `prod-${now}-${idx}`,
      updatedAt: nowISO,
    }));
    setProducts((prev) => {
      const next = [...newProducts, ...prev];
      saveProducts(next);
      return next;
    });
  };

  const handleUpdateProduct = (
    id: string,
    data: Omit<Product, 'id' | 'updatedAt'>
  ) => {
    setProducts((prev) => {
      const next = prev.map((p) =>
        p.id === id ? { ...p, ...data, updatedAt: new Date().toISOString() } : p
      );
      saveProducts(next);
      return next;
    });
  };

  const handleDeleteProduct = (id: string) => {
    setProducts((prev) => {
      const next = prev.filter((p) => p.id !== id);
      saveProducts(next);
      return next;
    });
  };

  const handleCreateBill = (payload: {
    items: BillItem[];
    paymentMode: PaymentMode;
    customerName?: string;
    customerPhone?: string;
  }) => {
    const nowISO = new Date().toISOString();
    const billId = `bill-${Date.now()}`;
    const billNumber = getNextBillNumber();

    const totalAmount =
      Math.round(
        payload.items.reduce((acc, i) => acc + i.qty * i.sellingPrice, 0) * 100
      ) / 100;
    const totalCost =
      Math.round(
        payload.items.reduce((acc, i) => acc + i.qty * i.purchasePrice, 0) * 100
      ) / 100;
    const profit = Math.round((totalAmount - totalCost) * 100) / 100;

    let customerId: string | undefined;

    if (payload.paymentMode === 'udhar' && payload.customerPhone && payload.customerName) {
      const cleanPhone = payload.customerPhone;
      const cleanName = payload.customerName;
      const itemsSummary = payload.items
        .map((i) => `${i.name} × ${i.qty}`)
        .join(', ');

      const existing = customers.find((c) => c.phone === cleanPhone);
      if (existing) {
        customerId = existing.id;
        const nextCustomers = customers.map((c) => {
          if (c.id !== existing.id) return c;
          const nextBalance = Math.round((c.balance + totalAmount) * 100) / 100;
          return {
            ...c,
            name: cleanName,
            totalCredit: Math.round((c.totalCredit + totalAmount) * 100) / 100,
            balance: nextBalance,
            status: nextBalance > 0 ? ('pending' as const) : ('cleared' as const),
            updatedAt: nowISO,
            transactions: [
              ...c.transactions,
              {
                id: `tx-${Date.now()}`,
                type: 'bill' as const,
                amount: totalAmount,
                dateISO: nowISO,
                billId,
                billNumber,
                itemsSummary,
              },
            ],
          };
        });
        setCustomers(nextCustomers);
        saveCustomers(nextCustomers);
      } else {
        customerId = `cust-${Date.now()}`;
        const newCustomer: UdharCustomer = {
          id: customerId,
          name: cleanName,
          phone: cleanPhone,
          totalCredit: totalAmount,
          totalPaid: 0,
          balance: totalAmount,
          status: 'pending',
          updatedAt: nowISO,
          transactions: [
            {
              id: `tx-${Date.now()}`,
              type: 'bill',
              amount: totalAmount,
              dateISO: nowISO,
              billId,
              billNumber,
              itemsSummary,
            },
          ],
        };
        const nextCustomers = [newCustomer, ...customers];
        setCustomers(nextCustomers);
        saveCustomers(nextCustomers);
      }
    }

    const newBill: Bill = {
      id: billId,
      billNumber,
      dateISO: nowISO,
      items: payload.items,
      totalAmount,
      totalCost,
      profit,
      paymentMode: payload.paymentMode,
      customerId,
      customerName: payload.customerName,
      customerPhone: payload.customerPhone,
    };

    const nextBills = [newBill, ...bills];
    setBills(nextBills);
    saveBills(nextBills);

    // Deduct sold quantities from inventory
    const soldQtyMap = new Map<string, number>();
    payload.items.forEach((item) => {
      soldQtyMap.set(
        item.productId,
        (soldQtyMap.get(item.productId) || 0) + item.qty
      );
    });

    const nextProducts = products.map((p) => {
      const sold = soldQtyMap.get(p.id);
      if (!sold) return p;
      return {
        ...p,
        stock: Math.max(0, p.stock - sold),
        updatedAt: nowISO,
      };
    });
    setProducts(nextProducts);
    saveProducts(nextProducts);

    // Open Digital Receipt Preview immediately
    setActiveReceiptBill(newBill);
  };

  const handleRecordPayment = (
    customerId: string,
    amount: number,
    note?: string
  ) => {
    const nowISO = new Date().toISOString();
    setCustomers((prev) => {
      const next = prev.map((c) => {
        if (c.id !== customerId) return c;
        const newBalance = Math.max(
          0,
          Math.round((c.balance - amount) * 100) / 100
        );
        return {
          ...c,
          totalPaid: Math.round((c.totalPaid + amount) * 100) / 100,
          balance: newBalance,
          status: newBalance <= 0 ? ('cleared' as const) : ('pending' as const),
          updatedAt: nowISO,
          transactions: [
            ...c.transactions,
            {
              id: `tx-${Date.now()}`,
              type: 'payment' as const,
              amount,
              dateISO: nowISO,
              note,
            },
          ],
        };
      });
      saveCustomers(next);
      return next;
    });
  };

  const handleExportBackup = () => {
    const backup = {
      exportedAt: new Date().toISOString(),
      shopProfile,
      products,
      bills,
      customers,
      expensesMap,
    };
    const blob = new Blob([JSON.stringify(backup, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `vyaparkhata-backup-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleClearAllData = () => {
    clearAllShopData();
    setProducts([]);
    setBills([]);
    setCustomers([]);
    setExpensesMap({});
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      <Header
        shopName={shopProfile.shopName}
        activeTab={activeTab}
        onTabChange={setActiveTab}
        language={language}
        onLanguageChange={handleLanguageChange}
        onOpenShopSettings={() => setShopModalOpen(true)}
        t={t}
      />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-5 sm:py-6 pb-20 md:pb-8">
        {activeTab === 'dashboard' && (
          <DashboardView
            bills={bills}
            customers={customers}
            expensesMap={expensesMap}
            onUpdateMonthExpense={handleUpdateMonthExpense}
            onNavigate={setActiveTab}
            onViewReceipt={setActiveReceiptBill}
            t={t}
          />
        )}

        {activeTab === 'billing' && (
          <BillingView
            products={products}
            customers={customers}
            onCreateBill={handleCreateBill}
            t={t}
          />
        )}

        {activeTab === 'udhar' && (
          <UdharKhataView
            customers={customers}
            bills={bills}
            shop={shopProfile}
            onRecordPayment={handleRecordPayment}
            onViewReceipt={setActiveReceiptBill}
            t={t}
          />
        )}

        {activeTab === 'inventory' && (
          <InventoryView
            products={products}
            onAddProduct={handleAddProduct}
            onAddBulkProducts={handleAddBulkProducts}
            onUpdateProduct={handleUpdateProduct}
            onDeleteProduct={handleDeleteProduct}
            t={t}
          />
        )}
      </main>

      <MobileNav activeTab={activeTab} onTabChange={setActiveTab} t={t} />

      <ReceiptModal
        bill={activeReceiptBill}
        shop={shopProfile}
        onClose={() => setActiveReceiptBill(null)}
        t={t}
      />

      <ShopSettingsModal
        key={shopModalOpen ? 'open' : 'closed'}
        isOpen={shopModalOpen}
        profile={shopProfile}
        onSave={handleSaveShopProfile}
        onExportBackup={handleExportBackup}
        onClearAllData={handleClearAllData}
        onClose={() => setShopModalOpen(false)}
        t={t}
      />
    </div>
  );
}
