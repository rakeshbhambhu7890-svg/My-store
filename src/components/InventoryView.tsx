import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Edit3,
  Package,
  Plus,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { TranslationDictionary } from '../i18n/types';
import { Product } from '../types';
import { formatINR } from '../utils/storage';

interface InventoryViewProps {
  products: Product[];
  onAddProduct: (data: Omit<Product, 'id' | 'updatedAt'>) => void;
  onAddBulkProducts: (items: Omit<Product, 'id' | 'updatedAt'>[]) => void;
  onUpdateProduct: (id: string, data: Omit<Product, 'id' | 'updatedAt'>) => void;
  onDeleteProduct: (id: string) => void;
  t: TranslationDictionary;
}

type StockFilter = 'all' | 'low' | 'out';

interface BulkRow {
  key: string;
  name: string;
  purchasePrice: string;
  sellingPrice: string;
  stock: string;
}

function createEmptyBulkRows(count: number): BulkRow[] {
  return Array.from({ length: count }, (_, idx) => ({
    key: `row-${Date.now()}-${idx}-${Math.random().toString(36).slice(2, 6)}`,
    name: '',
    purchasePrice: '',
    sellingPrice: '',
    stock: '',
  }));
}

export const InventoryView: React.FC<InventoryViewProps> = ({
  products,
  onAddProduct,
  onAddBulkProducts,
  onUpdateProduct,
  onDeleteProduct,
  t,
}) => {
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<StockFilter>('all');
  const [modalOpen, setModalOpen] = useState(false);
  const [addMode, setAddMode] = useState<'single' | 'bulk'>('single');
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  // Single item form state
  const [name, setName] = useState('');
  const [purchasePrice, setPurchasePrice] = useState('');
  const [sellingPrice, setSellingPrice] = useState('');
  const [stock, setStock] = useState('');

  // Bulk 10-item form state
  const [bulkRows, setBulkRows] = useState<BulkRow[]>(() => createEmptyBulkRows(5));

  const summary = useMemo(() => {
    const totalProducts = products.length;
    const stockValue = products.reduce(
      (acc, p) => acc + Math.max(0, p.stock) * p.purchasePrice,
      0
    );
    const lowStockCount = products.filter((p) => p.stock <= 5).length;
    return { totalProducts, stockValue, lowStockCount };
  }, [products]);

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      const matchesQuery = p.name.toLowerCase().includes(q);
      if (!matchesQuery) return false;
      if (filter === 'low') return p.stock > 0 && p.stock <= 5;
      if (filter === 'out') return p.stock <= 0;
      return true;
    });
  }, [products, search, filter]);

  const openAddModal = (defaultMode: 'single' | 'bulk' = 'single') => {
    setEditingProduct(null);
    setAddMode(defaultMode);
    setName('');
    setPurchasePrice('');
    setSellingPrice('');
    setStock('');
    setBulkRows(createEmptyBulkRows(5));
    setModalOpen(true);
  };

  const openEditModal = (product: Product) => {
    setEditingProduct(product);
    setAddMode('single');
    setName(product.name);
    setPurchasePrice(String(product.purchasePrice));
    setSellingPrice(String(product.sellingPrice));
    setStock(String(product.stock));
    setModalOpen(true);
  };

  const handleSingleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = name.trim();
    if (!trimmedName) return;

    const cost = Math.max(0, Number(purchasePrice) || 0);
    const sell = Math.max(0, Number(sellingPrice) || 0);
    const qty = Math.max(0, Math.floor(Number(stock) || 0));

    if (editingProduct) {
      onUpdateProduct(editingProduct.id, {
        name: trimmedName,
        purchasePrice: cost,
        sellingPrice: sell,
        stock: qty,
      });
    } else {
      onAddProduct({
        name: trimmedName,
        purchasePrice: cost,
        sellingPrice: sell,
        stock: qty,
      });
    }
    setModalOpen(false);
  };

  const handleBulkSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const validItems = bulkRows
      .filter((r) => r.name.trim().length > 0)
      .slice(0, 10)
      .map((r) => ({
        name: r.name.trim(),
        purchasePrice: Math.max(0, Number(r.purchasePrice) || 0),
        sellingPrice: Math.max(0, Number(r.sellingPrice) || 0),
        stock: Math.max(0, Math.floor(Number(r.stock) || 0)),
      }));

    if (validItems.length === 0) return;
    onAddBulkProducts(validItems);
    setModalOpen(false);
  };

  const updateBulkRow = (key: string, field: keyof BulkRow, value: string) => {
    setBulkRows((prev) =>
      prev.map((row) => (row.key === key ? { ...row, [field]: value } : row))
    );
  };

  const addBulkRow = () => {
    if (bulkRows.length >= 10) return;
    setBulkRows((prev) => [...prev, ...createEmptyBulkRows(1)]);
  };

  const removeBulkRow = (key: string) => {
    if (bulkRows.length <= 1) return;
    setBulkRows((prev) => prev.filter((r) => r.key !== key));
  };

  const previewCost = Number(purchasePrice) || 0;
  const previewSell = Number(sellingPrice) || 0;
  const previewProfit = previewSell - previewCost;
  const validBulkCount = bulkRows.filter((r) => r.name.trim().length > 0).length;

  return (
    <div className="space-y-6">
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
          {t.inventoryTitle}
        </h1>
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => openAddModal('bulk')}
            className="min-h-[44px] px-4 py-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 text-sm font-semibold flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
          >
            <Plus className="w-4 h-4 text-[#0A2E6E]" />
            <span>{t.bulkAddMode || 'Bulk Add (Up to 10)'}</span>
          </button>
          <button
            type="button"
            onClick={() => openAddModal('single')}
            className="min-h-[44px] px-4 py-2 rounded-xl bg-[#0A2E6E] hover:bg-blue-950 text-white text-sm font-semibold flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            <span>{t.addProduct}</span>
          </button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
        <div className="bg-white border border-slate-200 rounded-2xl p-4 flex items-center justify-between">
          <div>
            <div className="text-xs font-semibold text-slate-500">{t.totalProducts}</div>
            <div className="text-2xl font-extrabold font-mono tabular-nums text-slate-900 mt-1">
              {summary.totalProducts}
            </div>
          </div>
          <span className="w-10 h-10 rounded-xl bg-blue-50 text-[#0A2E6E] flex items-center justify-center">
            <Package className="w-5 h-5" />
          </span>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-4 flex items-center justify-between">
          <div>
            <div className="text-xs font-semibold text-slate-500">{t.stockValueCost}</div>
            <div className="text-2xl font-extrabold font-mono tabular-nums text-slate-900 mt-1">
              {formatINR(summary.stockValue)}
            </div>
          </div>
          <span className="text-xs font-mono font-semibold text-slate-500">COGS</span>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-4 flex items-center justify-between">
          <div>
            <div className="text-xs font-semibold text-slate-500">{t.lowStockAlerts}</div>
            <div
              className={`text-2xl font-extrabold font-mono tabular-nums mt-1 ${
                summary.lowStockCount > 0 ? 'text-rose-600' : 'text-emerald-700'
              }`}
            >
              {summary.lowStockCount}
            </div>
          </div>
          <span
            className={`w-10 h-10 rounded-xl flex items-center justify-center ${
              summary.lowStockCount > 0
                ? 'bg-rose-50 text-rose-600'
                : 'bg-emerald-50 text-emerald-700'
            }`}
          >
            <AlertTriangle className="w-5 h-5" />
          </span>
        </div>
      </div>

      {/* Search & Filter Toolbar */}
      <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
        <div className="p-4 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t.searchProducts}
              className="w-full h-10 pl-9 pr-3 rounded-lg border border-slate-300 text-sm focus:outline-none focus:border-[#0A2E6E]"
            />
          </div>

          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg self-start sm:self-auto">
            <button
              type="button"
              onClick={() => setFilter('all')}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold whitespace-nowrap transition-colors ${
                filter === 'all'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {t.filterAll}
            </button>
            <button
              type="button"
              onClick={() => setFilter('low')}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold whitespace-nowrap transition-colors ${
                filter === 'low'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {t.filterLowStock}
            </button>
            <button
              type="button"
              onClick={() => setFilter('out')}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold whitespace-nowrap transition-colors ${
                filter === 'out'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {t.filterOutOfStock}
            </button>
          </div>
        </div>

        {/* Desktop Table / Empty State */}
        {filteredProducts.length === 0 ? (
          <div className="p-10 text-center space-y-3">
            <div className="text-sm font-semibold text-slate-700">{t.noProductsFound}</div>
            {products.length === 0 && (
              <>
                <p className="text-xs text-slate-500">
                  {t.emptyInventoryDesc || 'Add 1 to 10 items at once to start billing.'}
                </p>
                <div className="flex items-center justify-center gap-2.5 pt-1">
                  <button
                    type="button"
                    onClick={() => openAddModal('bulk')}
                    className="min-h-[40px] px-4 py-2 rounded-xl bg-[#0A2E6E] text-white text-xs font-semibold"
                  >
                    + {t.bulkAddMode || 'Bulk Add (Up to 10)'}
                  </button>
                </div>
              </>
            )}
          </div>
        ) : (
          <>
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600">
                  <tr>
                    <th className="py-3 px-4 text-left">{t.productName}</th>
                    <th className="py-3 px-4 text-right">{t.purchasePrice}</th>
                    <th className="py-3 px-4 text-right">{t.sellingPrice}</th>
                    <th className="py-3 px-4 text-right">{t.profitPerUnit}</th>
                    <th className="py-3 px-4 text-right">{t.stockQty}</th>
                    <th className="py-3 px-4 text-right">{t.actions}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredProducts.map((p) => {
                    const unitProfit = p.sellingPrice - p.purchasePrice;
                    const isLow = p.stock > 0 && p.stock <= 5;
                    const isOut = p.stock <= 0;

                    return (
                      <tr key={p.id} className="hover:bg-slate-50/70 transition-colors">
                        <td className="py-3 px-4 font-semibold text-slate-900">{p.name}</td>
                        <td className="py-3 px-4 text-right font-mono tabular-nums text-slate-600">
                          {formatINR(p.purchasePrice)}
                        </td>
                        <td className="py-3 px-4 text-right font-mono tabular-nums font-semibold text-slate-900">
                          {formatINR(p.sellingPrice)}
                        </td>
                        <td
                          className={`py-3 px-4 text-right font-mono tabular-nums font-semibold ${
                            unitProfit >= 0 ? 'text-emerald-700' : 'text-rose-600'
                          }`}
                        >
                          {unitProfit >= 0 ? '+' : ''}
                          {formatINR(unitProfit)}
                        </td>
                        <td className="py-3 px-4 text-right font-mono tabular-nums">
                          <span
                            className={`font-bold ${
                              isOut
                                ? 'text-rose-600'
                                : isLow
                                ? 'text-amber-600'
                                : 'text-slate-900'
                            }`}
                          >
                            {p.stock}
                          </span>
                          {(isOut || isLow) && (
                            <span
                              className={`block text-[11px] font-sans font-medium ${
                                isOut ? 'text-rose-600' : 'text-amber-600'
                              }`}
                            >
                              {isOut ? t.outOfStock : t.lowStock}
                            </span>
                          )}
                        </td>
                        <td className="py-3 px-4 text-right">
                          {confirmDeleteId === p.id ? (
                            <div className="inline-flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => {
                                  onDeleteProduct(p.id);
                                  setConfirmDeleteId(null);
                                }}
                                className="px-2.5 py-1 rounded-lg bg-rose-600 text-white text-xs font-semibold hover:bg-rose-700"
                              >
                                {t.deleteItem}
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(null)}
                                className="px-2.5 py-1 rounded-lg border border-slate-300 text-xs font-semibold text-slate-600 hover:bg-slate-100"
                              >
                                {t.cancel}
                              </button>
                            </div>
                          ) : (
                            <div className="inline-flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => openEditModal(p)}
                                aria-label={t.edit}
                                className="p-2 rounded-lg text-slate-600 hover:text-[#0A2E6E] hover:bg-blue-50 transition-colors"
                              >
                                <Edit3 className="w-4 h-4" />
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(p.id)}
                                aria-label={t.deleteItem}
                                className="p-2 rounded-lg text-slate-500 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Mobile Card List */}
            <div className="md:hidden divide-y divide-slate-100">
              {filteredProducts.map((p) => {
                const unitProfit = p.sellingPrice - p.purchasePrice;
                const isLow = p.stock > 0 && p.stock <= 5;
                const isOut = p.stock <= 0;

                return (
                  <div key={p.id} className="p-4 space-y-2.5">
                    <div className="flex items-start justify-between gap-3">
                      <div className="font-semibold text-sm text-slate-900">{p.name}</div>
                      <span
                        className={`text-xs font-mono font-bold tabular-nums shrink-0 ${
                          isOut
                            ? 'text-rose-600'
                            : isLow
                            ? 'text-amber-600'
                            : 'text-slate-700'
                        }`}
                      >
                        {t.stockQty}: {p.stock}
                      </span>
                    </div>

                    <div className="flex items-center justify-between text-xs text-slate-600">
                      <div className="flex items-center gap-2 font-mono tabular-nums">
                        <span>
                          {t.purchasePrice.split(' ')[0]}: {formatINR(p.purchasePrice)}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="font-semibold text-slate-900">
                          {t.sellingPrice.split(' ')[0]}: {formatINR(p.sellingPrice)}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span
                          className={`font-semibold ${
                            unitProfit >= 0 ? 'text-emerald-700' : 'text-rose-600'
                          }`}
                        >
                          +{formatINR(unitProfit)}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center justify-end gap-2 pt-1">
                      {confirmDeleteId === p.id ? (
                        <>
                          <button
                            type="button"
                            onClick={() => {
                              onDeleteProduct(p.id);
                              setConfirmDeleteId(null);
                            }}
                            className="min-h-[36px] px-3 rounded-lg bg-rose-600 text-white text-xs font-semibold"
                          >
                            {t.deleteItem}
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(null)}
                            className="min-h-[36px] px-3 rounded-lg border border-slate-300 text-xs font-semibold text-slate-600"
                          >
                            {t.cancel}
                          </button>
                        </>
                      ) : (
                        <>
                          <button
                            type="button"
                            onClick={() => openEditModal(p)}
                            className="min-h-[36px] px-3 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 flex items-center gap-1.5"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                            <span>{t.edit}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(p.id)}
                            className="min-h-[36px] px-3 rounded-lg border border-slate-200 text-xs font-semibold text-rose-600 flex items-center gap-1.5"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>{t.deleteItem}</span>
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}
      </div>

      {/* Add / Bulk Add / Edit Product Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="product-modal-title"
        >
          <div
            className={`bg-white w-full rounded-t-2xl sm:rounded-2xl border border-slate-200 shadow-2xl overflow-hidden max-h-[92vh] flex flex-col ${
              addMode === 'bulk' && !editingProduct ? 'sm:max-w-2xl' : 'sm:max-w-md'
            }`}
          >
            <div className="px-5 py-3.5 border-b border-slate-200 flex items-center justify-between bg-slate-50 shrink-0">
              <h2 id="product-modal-title" className="text-sm font-bold text-slate-900">
                {editingProduct ? t.editProductTitle : t.addProductTitle}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label={t.cancel}
                className="w-9 h-9 rounded-lg flex items-center justify-center text-slate-500 hover:bg-slate-200/70"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Mode Switcher when Adding */}
            {!editingProduct && (
              <div className="px-5 pt-3.5 shrink-0">
                <div className="grid grid-cols-2 gap-1 p-1 bg-slate-100 rounded-xl">
                  <button
                    type="button"
                    onClick={() => setAddMode('single')}
                    className={`py-2 px-3 rounded-lg text-xs font-semibold transition-colors ${
                      addMode === 'single'
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {t.singleItemMode || 'Single Item'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setAddMode('bulk')}
                    className={`py-2 px-3 rounded-lg text-xs font-semibold transition-colors ${
                      addMode === 'bulk'
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {t.bulkAddMode || 'Bulk Add (Up to 10)'}
                  </button>
                </div>
              </div>
            )}

            {addMode === 'single' || editingProduct ? (
              <form onSubmit={handleSingleSubmit} className="p-5 space-y-4 overflow-y-auto">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {t.productName}
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g., Fortune Oil 1L"
                    autoFocus
                    className="w-full h-11 px-3 rounded-lg border border-slate-300 text-sm focus:outline-none focus:border-[#0A2E6E]"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      {t.purchasePrice} (₹)
                    </label>
                    <input
                      type="number"
                      required
                      min={0}
                      step="any"
                      inputMode="decimal"
                      value={purchasePrice}
                      onChange={(e) => setPurchasePrice(e.target.value)}
                      className="w-full h-11 px-3 rounded-lg border border-slate-300 text-sm font-mono tabular-nums focus:outline-none focus:border-[#0A2E6E]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      {t.sellingPrice} (₹)
                    </label>
                    <input
                      type="number"
                      required
                      min={0}
                      step="any"
                      inputMode="decimal"
                      value={sellingPrice}
                      onChange={(e) => setSellingPrice(e.target.value)}
                      className="w-full h-11 px-3 rounded-lg border border-slate-300 text-sm font-mono tabular-nums focus:outline-none focus:border-[#0A2E6E]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 items-end">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      {t.stockQty}
                    </label>
                    <input
                      type="number"
                      required
                      min={0}
                      step={1}
                      inputMode="numeric"
                      value={stock}
                      onChange={(e) => setStock(e.target.value)}
                      className="w-full h-11 px-3 rounded-lg border border-slate-300 text-sm font-mono tabular-nums focus:outline-none focus:border-[#0A2E6E]"
                    />
                  </div>

                  <div className="h-11 px-3 rounded-lg bg-slate-50 border border-slate-200 flex items-center justify-between text-xs">
                    <span className="text-slate-500">{t.profitPerUnit}</span>
                    <span
                      className={`font-mono font-bold tabular-nums ${
                        previewProfit >= 0 ? 'text-emerald-700' : 'text-rose-600'
                      }`}
                    >
                      {previewProfit >= 0 ? '+' : ''}
                      {formatINR(previewProfit)}
                    </span>
                  </div>
                </div>

                <div className="pt-2 flex gap-2.5">
                  <button
                    type="button"
                    onClick={() => setModalOpen(false)}
                    className="flex-1 min-h-[44px] px-4 py-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-sm font-semibold"
                  >
                    {t.cancel}
                  </button>
                  <button
                    type="submit"
                    className="flex-1 min-h-[44px] px-4 py-2 rounded-xl bg-[#0A2E6E] hover:bg-blue-950 text-white text-sm font-semibold"
                  >
                    {t.saveProduct}
                  </button>
                </div>
              </form>
            ) : (
              <form onSubmit={handleBulkSubmit} className="p-5 space-y-4 overflow-y-auto">
                <div className="space-y-2.5 max-h-[50vh] overflow-y-auto pr-1">
                  {bulkRows.map((row, idx) => (
                    <div
                      key={row.key}
                      className="grid grid-cols-12 gap-2 items-center bg-slate-50 p-2.5 rounded-xl border border-slate-200"
                    >
                      <span className="col-span-1 text-xs font-mono font-bold text-slate-400 text-center">
                        {idx + 1}.
                      </span>
                      <input
                        type="text"
                        value={row.name}
                        onChange={(e) => updateBulkRow(row.key, 'name', e.target.value)}
                        placeholder={t.productName}
                        className="col-span-11 sm:col-span-4 h-10 px-2.5 rounded-lg border border-slate-300 bg-white text-xs sm:text-sm focus:outline-none focus:border-[#0A2E6E]"
                      />
                      <input
                        type="number"
                        min={0}
                        step="any"
                        inputMode="decimal"
                        value={row.purchasePrice}
                        onChange={(e) =>
                          updateBulkRow(row.key, 'purchasePrice', e.target.value)
                        }
                        placeholder={t.customCostPrice}
                        className="col-span-4 sm:col-span-2 h-10 px-2 rounded-lg border border-slate-300 bg-white text-xs font-mono tabular-nums focus:outline-none focus:border-[#0A2E6E]"
                      />
                      <input
                        type="number"
                        min={0}
                        step="any"
                        inputMode="decimal"
                        value={row.sellingPrice}
                        onChange={(e) =>
                          updateBulkRow(row.key, 'sellingPrice', e.target.value)
                        }
                        placeholder={t.customSellPrice}
                        className="col-span-4 sm:col-span-2 h-10 px-2 rounded-lg border border-slate-300 bg-white text-xs font-mono tabular-nums focus:outline-none focus:border-[#0A2E6E]"
                      />
                      <input
                        type="number"
                        min={0}
                        step={1}
                        inputMode="numeric"
                        value={row.stock}
                        onChange={(e) => updateBulkRow(row.key, 'stock', e.target.value)}
                        placeholder={t.qty}
                        className="col-span-3 sm:col-span-2 h-10 px-2 rounded-lg border border-slate-300 bg-white text-xs font-mono tabular-nums focus:outline-none focus:border-[#0A2E6E]"
                      />
                      <button
                        type="button"
                        disabled={bulkRows.length <= 1}
                        onClick={() => removeBulkRow(row.key)}
                        aria-label="Remove row"
                        className="col-span-1 h-9 flex items-center justify-center text-slate-400 hover:text-rose-600 disabled:opacity-30"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>

                <div className="flex items-center justify-between">
                  <button
                    type="button"
                    disabled={bulkRows.length >= 10}
                    onClick={addBulkRow}
                    className="h-9 px-3 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 disabled:opacity-40 text-xs font-semibold text-[#0A2E6E]"
                  >
                    {t.addRow || '+ Add Row'} ({bulkRows.length}/10)
                  </button>
                  <span className="text-xs font-mono text-slate-500 tabular-nums">
                    {validBulkCount} / 10
                  </span>
                </div>

                <div className="pt-1 flex gap-2.5">
                  <button
                    type="button"
                    onClick={() => setModalOpen(false)}
                    className="flex-1 min-h-[44px] px-4 py-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-sm font-semibold"
                  >
                    {t.cancel}
                  </button>
                  <button
                    type="submit"
                    disabled={validBulkCount === 0}
                    className="flex-1 min-h-[44px] px-4 py-2 rounded-xl bg-[#0A2E6E] hover:bg-blue-950 disabled:bg-slate-200 disabled:text-slate-400 text-white text-sm font-semibold"
                  >
                    {t.saveAllItems || 'Save All Items'} ({validBulkCount})
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
