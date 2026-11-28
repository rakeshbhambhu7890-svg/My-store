import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Minus,
  Plus,
  Receipt,
  Search,
  ShoppingBag,
  Trash2,
  UserPlus,
} from 'lucide-react';
import { TranslationDictionary } from '../i18n/types';
import {
  BillItem,
  PaymentMode,
  Product,
  UdharCustomer,
} from '../types';
import { formatINR } from '../utils/storage';

interface BillingViewProps {
  products: Product[];
  customers: UdharCustomer[];
  onCreateBill: (payload: {
    items: BillItem[];
    paymentMode: PaymentMode;
    customerName?: string;
    customerPhone?: string;
  }) => void;
  t: TranslationDictionary;
}

interface BillDraftRow {
  rowId: string;
  productId: string;
  name: string;
  qty: string;
  purchasePrice: string;
  sellingPrice: string;
}

function makeEmptyRow(indexOffset = 0): BillDraftRow {
  const id = `${Date.now()}-${indexOffset}-${Math.random().toString(36).slice(2, 7)}`;
  return {
    rowId: id,
    productId: `manual-${id}`,
    name: '',
    qty: '1',
    purchasePrice: '',
    sellingPrice: '',
  };
}

function makeInitialRows(count = 3): BillDraftRow[] {
  return Array.from({ length: count }, (_, idx) => makeEmptyRow(idx));
}

export const BillingView: React.FC<BillingViewProps> = ({
  products,
  customers,
  onCreateBill,
  t,
}) => {
  const [search, setSearch] = useState('');
  const [rows, setRows] = useState<BillDraftRow[]>(() => makeInitialRows(3));
  const [paymentMode, setPaymentMode] = useState<PaymentMode>('paid');
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => p.name.toLowerCase().includes(q));
  }, [products, search]);

  // Convert valid typed/picked rows into BillItem[]
  const activeCartItems: BillItem[] = useMemo(() => {
    return rows
      .filter((r) => r.name.trim().length > 0 && (Number(r.qty) || 0) > 0)
      .map((r) => ({
        productId: r.productId,
        name: r.name.trim(),
        qty: Math.max(1, Number(r.qty) || 1),
        purchasePrice: Math.max(0, Number(r.purchasePrice) || 0),
        sellingPrice: Math.max(0, Number(r.sellingPrice) || 0),
      }));
  }, [rows]);

  const updateRowField = (
    rowId: string,
    field: keyof BillDraftRow,
    value: string
  ) => {
    setErrorMsg('');
    setRows((prev) =>
      prev.map((row) => {
        if (row.rowId !== rowId) return row;
        if (field === 'name') {
          // If typed name exactly matches an inventory product, auto-fill prices & productId
          const matched = products.find(
            (p) => p.name.toLowerCase() === value.trim().toLowerCase()
          );
          if (matched) {
            return {
              ...row,
              name: value,
              productId: matched.id,
              purchasePrice: String(matched.purchasePrice),
              sellingPrice:
                row.sellingPrice === '' ? String(matched.sellingPrice) : row.sellingPrice,
            };
          }
          return { ...row, name: value };
        }
        return { ...row, [field]: value };
      })
    );
  };

  const addExtraBoxes = (count = 1) => {
    setRows((prev) => [
      ...prev,
      ...Array.from({ length: count }, (_, idx) => makeEmptyRow(prev.length + idx)),
    ]);
  };

  const removeRow = (rowId: string) => {
    setRows((prev) => {
      const next = prev.filter((r) => r.rowId !== rowId);
      return next.length > 0 ? next : [makeEmptyRow()];
    });
  };

  const clearAllRows = () => {
    setRows(makeInitialRows(3));
    setErrorMsg('');
  };

  const addProductFromInventory = (product: Product) => {
    setErrorMsg('');
    setRows((prev) => {
      // 1. If product is already in a row, increment its qty
      const existingIdx = prev.findIndex((r) => r.productId === product.id);
      if (existingIdx !== -1) {
        return prev.map((r, idx) =>
          idx === existingIdx
            ? { ...r, qty: String((Number(r.qty) || 0) + 1) }
            : r
        );
      }

      // 2. Otherwise fill the first completely empty row if one exists
      const emptyIdx = prev.findIndex((r) => r.name.trim() === '');
      if (emptyIdx !== -1) {
        return prev.map((r, idx) =>
          idx === emptyIdx
            ? {
                ...r,
                productId: product.id,
                name: product.name,
                qty: '1',
                purchasePrice: String(product.purchasePrice),
                sellingPrice: String(product.sellingPrice),
              }
            : r
        );
      }

      // 3. Otherwise append a new row
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      return [
        ...prev,
        {
          rowId: id,
          productId: product.id,
          name: product.name,
          qty: '1',
          purchasePrice: String(product.purchasePrice),
          sellingPrice: String(product.sellingPrice),
        },
      ];
    });
  };

  const adjustCartRowQty = (productId: string, delta: number) => {
    setRows((prev) =>
      prev
        .map((r) => {
          if (r.productId !== productId) return r;
          const nextQty = (Number(r.qty) || 1) + delta;
          if (nextQty <= 0) {
            return { ...r, name: '', qty: '1', sellingPrice: '', purchasePrice: '' };
          }
          return { ...r, qty: String(nextQty) };
        })
        .filter((r, idx, arr) => {
          // Keep at least 1 row
          if (arr.length <= 1) return true;
          return r.name.trim() !== '' || idx < 3;
        })
    );
  };

  const totals = useMemo(() => {
    const totalAmount = activeCartItems.reduce(
      (acc, i) => acc + i.qty * i.sellingPrice,
      0
    );
    const totalCost = activeCartItems.reduce(
      (acc, i) => acc + i.qty * i.purchasePrice,
      0
    );
    const totalItems = activeCartItems.reduce((acc, i) => acc + i.qty, 0);
    return {
      totalAmount,
      totalCost,
      profit: totalAmount - totalCost,
      totalItems,
    };
  }, [activeCartItems]);

  const handleSelectExistingCustomer = (customerId: string) => {
    const found = customers.find((c) => c.id === customerId);
    if (found) {
      setCustomerName(found.name);
      setCustomerPhone(found.phone);
      setErrorMsg('');
    }
  };

  const handleCheckout = () => {
    if (activeCartItems.length === 0) return;

    const cleanPhone = customerPhone.replace(/\D/g, '');
    const trimmedName = customerName.trim();

    if (paymentMode === 'udhar') {
      if (!trimmedName) {
        setErrorMsg(t.customerNameRequired);
        return;
      }
      if (cleanPhone.length !== 10) {
        setErrorMsg(t.invalidPhoneError);
        return;
      }
    } else if (cleanPhone.length > 0 && cleanPhone.length !== 10) {
      setErrorMsg(t.invalidPhoneError);
      return;
    }

    setErrorMsg('');
    onCreateBill({
      items: activeCartItems,
      paymentMode,
      customerName: trimmedName || undefined,
      customerPhone: cleanPhone || undefined,
    });

    setRows(makeInitialRows(3));
    setCustomerName('');
    setCustomerPhone('');
    setPaymentMode('paid');
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
          {t.billingTitle}
        </h1>
      </div>

      {/* Autocomplete options from saved Inventory */}
      <datalist id="inventory-item-suggestions">
        {products.map((p) => (
          <option key={p.id} value={p.name} />
        ))}
      </datalist>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Direct Item Boxes + Optional Saved Inventory Picker */}
        <div className="lg:col-span-7 space-y-5">
          {/* Direct Bill Item List (Multi-box entry) */}
          <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
            <div className="px-4 sm:px-5 py-3.5 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2 bg-slate-50/70">
              <div className="flex items-center gap-2">
                <Receipt className="w-4 h-4 text-[#0A2E6E]" />
                <h2 className="text-sm font-bold text-slate-900">
                  {t.billItemsListTitle || 'Bill Item List (Write Item Names)'}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => addExtraBoxes(1)}
                className="min-h-[36px] px-3 py-1.5 rounded-lg bg-[#0A2E6E] hover:bg-blue-950 text-white text-xs font-semibold flex items-center gap-1.5 transition-colors whitespace-nowrap"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>{t.addExtraBox || '+ Add Extra Item Box'}</span>
              </button>
            </div>

            <div className="p-3 sm:p-4 space-y-2.5">
              {/* Desktop Column Labels */}
              <div className="hidden sm:grid sm:grid-cols-12 gap-2 px-2 text-[11px] font-semibold text-slate-500">
                <div className="col-span-1 text-center">#</div>
                <div className="col-span-4">{t.productName}</div>
                <div className="col-span-2">{t.qty}</div>
                <div className="col-span-2">{t.rate} (₹)</div>
                <div className="col-span-2">{t.costOptionalPlaceholder || 'Cost ₹'}</div>
                <div className="col-span-1 text-right">{t.amount}</div>
              </div>

              {rows.map((row, index) => {
                const lineTotal =
                  (Number(row.qty) || 0) * (Number(row.sellingPrice) || 0);

                return (
                  <div
                    key={row.rowId}
                    className="grid grid-cols-12 gap-2 items-center p-2.5 rounded-xl bg-slate-50 border border-slate-200/90"
                  >
                    <span className="col-span-1 text-xs font-mono font-bold text-slate-400 text-center">
                      {index + 1}.
                    </span>

                    <div className="col-span-10 sm:col-span-4">
                      <input
                        type="text"
                        list="inventory-item-suggestions"
                        value={row.name}
                        onChange={(e) =>
                          updateRowField(row.rowId, 'name', e.target.value)
                        }
                        placeholder={
                          t.typeItemNamePlaceholder || 'Item name (e.g. Sugar 1kg)'
                        }
                        className="w-full h-10 px-2.5 rounded-lg border border-slate-300 bg-white text-sm focus:outline-none focus:border-[#0A2E6E]"
                      />
                    </div>

                    {/* Mobile remove button top-right */}
                    <button
                      type="button"
                      onClick={() => removeRow(row.rowId)}
                      aria-label="Remove item row"
                      className="col-span-1 sm:hidden h-10 flex items-center justify-center text-slate-400 hover:text-rose-600"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>

                    <div className="col-span-3 sm:col-span-2">
                      <input
                        type="number"
                        min={1}
                        step="any"
                        inputMode="decimal"
                        value={row.qty}
                        onChange={(e) =>
                          updateRowField(row.rowId, 'qty', e.target.value)
                        }
                        placeholder={t.qty}
                        aria-label={t.qty}
                        className="w-full h-10 px-2 rounded-lg border border-slate-300 bg-white text-xs sm:text-sm font-mono tabular-nums text-center focus:outline-none focus:border-[#0A2E6E]"
                      />
                    </div>

                    <div className="col-span-4 sm:col-span-2">
                      <input
                        type="number"
                        min={0}
                        step="any"
                        inputMode="decimal"
                        value={row.sellingPrice}
                        onChange={(e) =>
                          updateRowField(row.rowId, 'sellingPrice', e.target.value)
                        }
                        placeholder={t.customSellPrice || 'Price ₹'}
                        aria-label={t.sellingPrice}
                        className="w-full h-10 px-2 rounded-lg border border-slate-300 bg-white text-xs sm:text-sm font-mono tabular-nums focus:outline-none focus:border-[#0A2E6E]"
                      />
                    </div>

                    <div className="col-span-3 sm:col-span-2">
                      <input
                        type="number"
                        min={0}
                        step="any"
                        inputMode="decimal"
                        value={row.purchasePrice}
                        onChange={(e) =>
                          updateRowField(row.rowId, 'purchasePrice', e.target.value)
                        }
                        placeholder={t.costOptionalPlaceholder || 'Cost ₹'}
                        aria-label={t.purchasePrice}
                        className="w-full h-10 px-2 rounded-lg border border-slate-300 bg-white text-xs sm:text-sm font-mono tabular-nums focus:outline-none focus:border-[#0A2E6E]"
                      />
                    </div>

                    <div className="col-span-2 sm:col-span-1 flex items-center justify-end gap-1">
                      <span className="text-xs font-mono font-bold text-slate-800 tabular-nums truncate">
                        {lineTotal > 0 ? formatINR(lineTotal) : '₹0'}
                      </span>
                      <button
                        type="button"
                        onClick={() => removeRow(row.rowId)}
                        aria-label="Remove item row"
                        className="hidden sm:flex w-7 h-7 items-center justify-center text-slate-400 hover:text-rose-600 shrink-0"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}

              <div className="pt-1 flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => addExtraBoxes(1)}
                    className="min-h-[40px] px-3.5 py-2 rounded-xl border border-[#0A2E6E]/30 bg-blue-50/70 hover:bg-blue-100/70 text-[#0A2E6E] text-xs font-semibold flex items-center gap-1.5 transition-colors"
                  >
                    <Plus className="w-4 h-4" />
                    <span>{t.addExtraBox || '+ Add Extra Item Box'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => addExtraBoxes(5)}
                    className="min-h-[40px] px-3 py-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold transition-colors"
                  >
                    + 5
                  </button>
                </div>

                <span className="text-xs font-mono text-slate-500 tabular-nums">
                  {activeCartItems.length} / {rows.length}
                </span>
              </div>
            </div>
          </div>

          {/* Saved Inventory Quick-Tap Picker (if user has saved items in Inventory) */}
          {products.length > 0 && (
            <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
              <div className="p-4 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-50/70">
                <h2 className="text-xs font-bold text-slate-700">
                  {t.savedInventoryPicker || 'Or Tap Saved Inventory Items'}
                </h2>
                <div className="relative flex-1 max-w-xs">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder={t.searchProducts}
                    className="w-full h-9 pl-9 pr-3 rounded-lg border border-slate-300 bg-white text-xs focus:outline-none focus:border-[#0A2E6E]"
                  />
                </div>
              </div>

              <div className="p-4 grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-72 overflow-y-auto">
                {filteredProducts.map((product) => {
                  const inRow = rows.find((r) => r.productId === product.id);
                  const isOut = product.stock <= 0;
                  const isLow = product.stock > 0 && product.stock <= 5;

                  return (
                    <button
                      key={product.id}
                      type="button"
                      onClick={() => addProductFromInventory(product)}
                      className={`p-3 rounded-xl border text-left flex items-center justify-between gap-3 transition-colors min-h-[58px] ${
                        inRow
                          ? 'border-[#0A2E6E] bg-blue-50/50'
                          : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50'
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="text-sm font-semibold text-slate-900 truncate">
                          {product.name}
                        </div>
                        <div className="flex items-center gap-2 text-xs mt-0.5">
                          <span className="font-mono font-bold text-[#0A2E6E] tabular-nums">
                            {formatINR(product.sellingPrice)}
                          </span>
                          <span aria-hidden="true" className="text-slate-300">
                            ·
                          </span>
                          <span
                            className={`font-mono tabular-nums ${
                              isOut
                                ? 'text-rose-600 font-semibold'
                                : isLow
                                ? 'text-amber-600 font-semibold'
                                : 'text-slate-500'
                            }`}
                          >
                            {product.stock} {t.inStock}
                          </span>
                        </div>
                      </div>

                      <div className="shrink-0">
                        {inRow ? (
                          <span className="w-8 h-8 rounded-lg bg-[#0A2E6E] text-white font-mono text-xs font-bold flex items-center justify-center tabular-nums">
                            {inRow.qty}
                          </span>
                        ) : (
                          <span className="w-8 h-8 rounded-lg bg-slate-100 text-slate-700 flex items-center justify-center">
                            <Plus className="w-4 h-4" />
                          </span>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Right Column: Active Bill Summary & Checkout */}
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl overflow-hidden lg:sticky lg:top-20">
          <div className="px-5 py-3.5 border-b border-slate-200 flex items-center justify-between bg-slate-50/70">
            <div className="flex items-center gap-2">
              <ShoppingBag className="w-4 h-4 text-[#0A2E6E]" />
              <h2 className="text-sm font-bold text-slate-900">
                {t.currentBill} ({totals.totalItems})
              </h2>
            </div>
            {activeCartItems.length > 0 && (
              <button
                type="button"
                onClick={clearAllRows}
                className="text-xs font-semibold text-rose-600 hover:underline"
              >
                {t.clearCart}
              </button>
            )}
          </div>

          <div className="p-5 space-y-5">
            {/* Live Preview of Filled Bill Items */}
            {activeCartItems.length === 0 ? (
              <div className="py-8 text-center space-y-1.5 border border-dashed border-slate-200 rounded-xl bg-slate-50/50">
                <Receipt className="w-7 h-7 text-slate-300 mx-auto" />
                <div className="text-sm font-semibold text-slate-700">
                  {t.emptyCartTitle}
                </div>
                <p className="text-xs text-slate-500 max-w-xs mx-auto px-4">
                  {t.emptyCartDesc}
                </p>
              </div>
            ) : (
              <div className="divide-y divide-slate-100 max-h-72 overflow-y-auto pr-1">
                {activeCartItems.map((item) => (
                  <div
                    key={item.productId}
                    className="py-2.5 flex items-center justify-between gap-2"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="text-xs sm:text-sm font-semibold text-slate-900 truncate">
                        {item.name}
                      </div>
                      <div className="text-[11px] font-mono text-slate-500 tabular-nums">
                        {formatINR(item.sellingPrice)} × {item.qty}
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <div className="flex items-center border border-slate-200 rounded-lg bg-slate-50">
                        <button
                          type="button"
                          onClick={() => adjustCartRowQty(item.productId, -1)}
                          aria-label="Decrease quantity"
                          className="w-8 h-8 flex items-center justify-center text-slate-700 hover:bg-slate-200/70 rounded-l-lg"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="w-8 text-center font-mono text-xs font-bold tabular-nums">
                          {item.qty}
                        </span>
                        <button
                          type="button"
                          onClick={() => adjustCartRowQty(item.productId, 1)}
                          aria-label="Increase quantity"
                          className="w-8 h-8 flex items-center justify-center text-slate-700 hover:bg-slate-200/70 rounded-r-lg"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <div className="w-16 text-right font-mono text-xs sm:text-sm font-bold text-slate-900 tabular-nums">
                        {formatINR(item.qty * item.sellingPrice)}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Totals Summary */}
            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
              <div className="flex items-center justify-between text-xs text-slate-500">
                <span>{t.estimatedProfit}</span>
                <span className="font-mono font-semibold text-emerald-700 tabular-nums">
                  +{formatINR(totals.profit)}
                </span>
              </div>
              <div className="flex items-center justify-between pt-1 border-t border-slate-200">
                <span className="text-sm font-bold text-slate-900">{t.grandTotal}</span>
                <span className="text-xl font-extrabold font-mono text-[#0A2E6E] tabular-nums">
                  {formatINR(totals.totalAmount)}
                </span>
              </div>
            </div>

            {/* Payment Mode Selection */}
            <div className="space-y-2">
              <label className="block text-xs font-bold text-slate-700">
                {t.paymentMode}
              </label>
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    setPaymentMode('paid');
                    setErrorMsg('');
                  }}
                  className={`min-h-[44px] px-3 py-2 rounded-xl border text-xs sm:text-sm font-semibold flex items-center justify-center gap-1.5 transition-colors ${
                    paymentMode === 'paid'
                      ? 'bg-emerald-600 border-emerald-600 text-white'
                      : 'bg-white border-slate-300 text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span className="truncate">{t.cashOnlinePaid}</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setPaymentMode('udhar');
                    setErrorMsg('');
                  }}
                  className={`min-h-[44px] px-3 py-2 rounded-xl border text-xs sm:text-sm font-semibold flex items-center justify-center gap-1.5 transition-colors ${
                    paymentMode === 'udhar'
                      ? 'bg-rose-600 border-rose-600 text-white'
                      : 'bg-white border-slate-300 text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <UserPlus className="w-4 h-4 shrink-0" />
                  <span className="truncate">{t.udharCredit}</span>
                </button>
              </div>
            </div>

            {/* Customer Details */}
            <div className="space-y-3 pt-1">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-700">
                  {t.customerDetails}
                </span>
                <span
                  className={`text-[11px] font-medium ${
                    paymentMode === 'udhar' ? 'text-rose-600 font-semibold' : 'text-slate-500'
                  }`}
                >
                  {paymentMode === 'udhar' ? t.requiredForUdhar : t.optionalForPaid}
                </span>
              </div>

              {customers.length > 0 && (
                <select
                  value=""
                  onChange={(e) => handleSelectExistingCustomer(e.target.value)}
                  className="w-full h-10 px-3 rounded-lg border border-slate-300 bg-slate-50 text-xs text-slate-700 focus:outline-none focus:border-[#0A2E6E]"
                >
                  <option value="">{t.selectExistingCustomer}</option>
                  {customers.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name} ({c.phone})
                    </option>
                  ))}
                </select>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <input
                  type="text"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder={t.customerName}
                  className="w-full h-11 px-3 rounded-lg border border-slate-300 text-sm focus:outline-none focus:border-[#0A2E6E]"
                />
                <input
                  type="tel"
                  inputMode="numeric"
                  maxLength={10}
                  value={customerPhone}
                  onChange={(e) =>
                    setCustomerPhone(e.target.value.replace(/\D/g, '').slice(0, 10))
                  }
                  placeholder={t.whatsappNumber}
                  className="w-full h-11 px-3 rounded-lg border border-slate-300 text-sm font-mono focus:outline-none focus:border-[#0A2E6E]"
                />
              </div>

              {errorMsg && (
                <div className="text-xs font-semibold text-rose-600 bg-rose-50 border border-rose-200 rounded-lg px-3 py-2">
                  {errorMsg}
                </div>
              )}
            </div>

            <button
              type="button"
              disabled={activeCartItems.length === 0}
              onClick={handleCheckout}
              className="w-full min-h-[48px] px-4 py-3 rounded-xl bg-[#0A2E6E] hover:bg-blue-950 disabled:bg-slate-200 disabled:text-slate-400 text-white text-sm font-bold flex items-center justify-center gap-2 transition-colors"
            >
              <Receipt className="w-4 h-4" />
              <span>{t.generateBill}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
