import React, { useMemo, useState } from 'react';
import {
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  IndianRupee,
  Phone,
  ReceiptText,
  Search,
} from 'lucide-react';
import { TranslationDictionary } from '../i18n/types';
import { Bill, ShopProfile, UdharCustomer } from '../types';
import { formatDateTime, formatINR } from '../utils/storage';
import { PaymentModal } from './PaymentModal';

interface UdharKhataViewProps {
  customers: UdharCustomer[];
  bills: Bill[];
  shop: ShopProfile;
  onRecordPayment: (customerId: string, amount: number, note?: string) => void;
  onViewReceipt: (bill: Bill) => void;
  t: TranslationDictionary;
}

type UdharFilter = 'all' | 'pending' | 'cleared';

export const UdharKhataView: React.FC<UdharKhataViewProps> = ({
  customers,
  bills,
  shop,
  onRecordPayment,
  onViewReceipt,
  t,
}) => {
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<UdharFilter>('all');
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [activePaymentCustomerId, setActivePaymentCustomerId] = useState<string | null>(
    null
  );

  const summary = useMemo(() => {
    const totalReceivable = customers.reduce((acc, c) => acc + c.balance, 0);
    const pendingAccounts = customers.filter((c) => c.balance > 0).length;
    const clearedAccounts = customers.filter((c) => c.balance <= 0).length;
    return { totalReceivable, pendingAccounts, clearedAccounts };
  }, [customers]);

  const filteredCustomers = useMemo(() => {
    const q = search.trim().toLowerCase();
    return customers
      .filter((c) => {
        const matches =
          c.name.toLowerCase().includes(q) || c.phone.includes(q);
        if (!matches) return false;
        if (filter === 'pending') return c.balance > 0;
        if (filter === 'cleared') return c.balance <= 0;
        return true;
      })
      .sort((a, b) => {
        if (a.balance > 0 && b.balance <= 0) return -1;
        if (a.balance <= 0 && b.balance > 0) return 1;
        return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
      });
  }, [customers, search, filter]);

  const activePaymentCustomer = useMemo(
    () => customers.find((c) => c.id === activePaymentCustomerId) || null,
    [customers, activePaymentCustomerId]
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
          {t.udharTitle}
        </h1>
      </div>

      {/* Summary Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
        <div className="bg-white border border-slate-200 rounded-2xl p-4 flex items-center justify-between">
          <div>
            <div className="text-xs font-semibold text-slate-500">
              {t.totalReceivable}
            </div>
            <div className="text-2xl font-extrabold font-mono tabular-nums text-rose-600 mt-1">
              {formatINR(summary.totalReceivable)}
            </div>
          </div>
          <span className="w-10 h-10 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center">
            <IndianRupee className="w-5 h-5" />
          </span>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-4 flex items-center justify-between">
          <div>
            <div className="text-xs font-semibold text-slate-500">
              {t.pendingAccounts}
            </div>
            <div className="text-2xl font-extrabold font-mono tabular-nums text-slate-900 mt-1">
              {summary.pendingAccounts}
            </div>
          </div>
          <span className="w-10 h-10 rounded-xl bg-slate-100 text-slate-700 flex items-center justify-center">
            <BookOpen className="w-5 h-5" />
          </span>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-4 flex items-center justify-between">
          <div>
            <div className="text-xs font-semibold text-slate-500">
              {t.clearedAccounts}
            </div>
            <div className="text-2xl font-extrabold font-mono tabular-nums text-emerald-700 mt-1">
              {summary.clearedAccounts}
            </div>
          </div>
          <span className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center">
            <CheckCircle2 className="w-5 h-5" />
          </span>
        </div>
      </div>

      {/* Search & Filter Container */}
      <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
        <div className="p-4 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t.searchCustomerPlaceholder}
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
              onClick={() => setFilter('pending')}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold whitespace-nowrap transition-colors ${
                filter === 'pending'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {t.filterPending}
            </button>
            <button
              type="button"
              onClick={() => setFilter('cleared')}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold whitespace-nowrap transition-colors ${
                filter === 'cleared'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {t.filterCleared}
            </button>
          </div>
        </div>

        {/* Customer List */}
        {filteredCustomers.length === 0 ? (
          <div className="p-10 text-center space-y-1">
            <div className="text-sm font-semibold text-slate-700">
              {t.noUdharCustomers}
            </div>
            <p className="text-xs text-slate-500">{t.noUdharDesc}</p>
          </div>
        ) : (
          <div className="divide-y divide-slate-200">
            {filteredCustomers.map((customer) => {
              const isCleared = customer.balance <= 0;
              const isExpanded = expandedId === customer.id;

              return (
                <div key={customer.id} className="bg-white">
                  <div className="p-4 sm:px-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-slate-50/70 transition-colors">
                    {/* Customer Identity */}
                    <div className="min-w-0 space-y-1">
                      <div className="flex items-center gap-2.5 flex-wrap">
                        <span className="text-base font-bold text-slate-900">
                          {customer.name}
                        </span>
                        <span aria-hidden="true" className="text-slate-300">
                          ·
                        </span>
                        <span className="inline-flex items-center gap-1 text-xs font-mono text-slate-600">
                          <Phone className="w-3 h-3" />
                          +91 {customer.phone}
                        </span>
                      </div>
                      <div className="text-xs text-slate-500 flex items-center gap-2">
                        <span>{formatDateTime(customer.updatedAt)}</span>
                        <span aria-hidden="true">·</span>
                        <span
                          className={`font-bold ${
                            isCleared ? 'text-emerald-700' : 'text-rose-600'
                          }`}
                        >
                          {isCleared ? t.accountCleared : t.balanceDue}
                        </span>
                      </div>
                    </div>

                    {/* Balance & Actions */}
                    <div className="flex flex-wrap items-center justify-between sm:justify-end gap-3 shrink-0">
                      <div className="text-left sm:text-right mr-2">
                        <div className="text-[11px] font-medium text-slate-500">
                          {isCleared ? t.accountCleared : t.balanceDue}
                        </div>
                        <div
                          className={`text-lg sm:text-xl font-extrabold font-mono tabular-nums ${
                            isCleared ? 'text-emerald-700' : 'text-rose-600'
                          }`}
                        >
                          {formatINR(customer.balance)}
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            setExpandedId(isExpanded ? null : customer.id)
                          }
                          className="min-h-[40px] px-3 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-100 text-slate-700 text-xs font-semibold flex items-center gap-1.5 transition-colors whitespace-nowrap"
                        >
                          <span>
                            {isExpanded ? t.hideHistory : t.viewHistory}
                          </span>
                          {isExpanded ? (
                            <ChevronUp className="w-3.5 h-3.5" />
                          ) : (
                            <ChevronDown className="w-3.5 h-3.5" />
                          )}
                        </button>

                        {!isCleared && (
                          <button
                            type="button"
                            onClick={() =>
                              setActivePaymentCustomerId(customer.id)
                            }
                            className="min-h-[40px] px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold flex items-center gap-1.5 transition-colors whitespace-nowrap"
                          >
                            <IndianRupee className="w-3.5 h-3.5" />
                            <span>{t.paymentReceivedBtn}</span>
                          </button>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Expandable Bill & Payment History */}
                  {isExpanded && (
                    <div className="px-4 sm:px-5 pb-4 pt-2 bg-slate-50/70 border-t border-slate-100">
                      <div className="text-xs font-bold text-slate-600 mb-2">
                        {t.billHistory}
                      </div>
                      <div className="divide-y divide-slate-200/70 bg-white border border-slate-200 rounded-xl overflow-hidden">
                        {customer.transactions
                          .slice()
                          .reverse()
                          .map((tx) => {
                            const isPayment = tx.type === 'payment';
                            const linkedBill = tx.billId
                              ? bills.find((b) => b.id === tx.billId)
                              : undefined;

                            return (
                              <div
                                key={tx.id}
                                className="px-3.5 py-2.5 flex items-center justify-between gap-3 text-xs"
                              >
                                <div className="min-w-0">
                                  <div className="flex items-center gap-2 font-semibold text-slate-800">
                                    <span
                                      className={
                                        isPayment
                                          ? 'text-emerald-700'
                                          : 'text-rose-600'
                                      }
                                    >
                                      {isPayment
                                        ? t.paymentEntry
                                        : `${t.billEntry}${
                                            tx.billNumber
                                              ? ` · ${tx.billNumber}`
                                              : ''
                                          }`}
                                    </span>
                                    {tx.note && (
                                      <>
                                        <span
                                          aria-hidden="true"
                                          className="text-slate-300"
                                        >
                                          ·
                                        </span>
                                        <span className="text-slate-500 font-normal">
                                          {tx.note}
                                        </span>
                                      </>
                                    )}
                                  </div>
                                  {tx.itemsSummary && (
                                    <div className="text-[11px] text-slate-500 truncate mt-0.5">
                                      {tx.itemsSummary}
                                    </div>
                                  )}
                                  <div className="text-[11px] text-slate-400 mt-0.5">
                                    {formatDateTime(tx.dateISO)}
                                  </div>
                                </div>

                                <div className="flex items-center gap-2.5 shrink-0">
                                  <span
                                    className={`font-mono font-bold tabular-nums text-sm ${
                                      isPayment
                                        ? 'text-emerald-700'
                                        : 'text-rose-600'
                                    }`}
                                  >
                                    {isPayment ? '-' : '+'}
                                    {formatINR(tx.amount)}
                                  </span>

                                  {linkedBill && (
                                    <button
                                      type="button"
                                      onClick={() => onViewReceipt(linkedBill)}
                                      className="p-1.5 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100"
                                      title={t.viewReceipt}
                                    >
                                      <ReceiptText className="w-3.5 h-3.5" />
                                    </button>
                                  )}
                                </div>
                              </div>
                            );
                          })}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Payment Received Modal */}
      <PaymentModal
        key={activePaymentCustomer?.id || 'closed'}
        customer={activePaymentCustomer}
        shop={shop}
        onConfirmPayment={onRecordPayment}
        onClose={() => setActivePaymentCustomerId(null)}
        t={t}
      />
    </div>
  );
};
