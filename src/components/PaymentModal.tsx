import React, { useState } from 'react';
import { CheckCircle2, IndianRupee, MessageCircle, X } from 'lucide-react';
import { TranslationDictionary } from '../i18n/types';
import { ShopProfile, UdharCustomer } from '../types';
import { buildWhatsAppPaymentUrl, formatINR } from '../utils/storage';

interface PaymentModalProps {
  customer: UdharCustomer | null;
  shop: ShopProfile;
  onConfirmPayment: (customerId: string, amount: number, note?: string) => void;
  onClose: () => void;
  t: TranslationDictionary;
}

export const PaymentModal: React.FC<PaymentModalProps> = ({
  customer,
  shop,
  onConfirmPayment,
  onClose,
  t,
}) => {
  const [amountStr, setAmountStr] = useState('');
  const [note, setNote] = useState('');
  const [error, setError] = useState('');
  const [completed, setCompleted] = useState<{
    paidAmount: number;
    remaining: number;
    note?: string;
  } | null>(null);

  if (!customer) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const numeric = Number(amountStr);
    if (!numeric || numeric <= 0 || numeric > customer.balance) {
      setError(t.invalidAmountError);
      return;
    }

    const cleanNote = note.trim() || undefined;
    const remaining = Math.max(0, Math.round((customer.balance - numeric) * 100) / 100);
    onConfirmPayment(customer.id, numeric, cleanNote);
    setCompleted({
      paidAmount: numeric,
      remaining,
      note: cleanNote,
    });
    setError('');
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="payment-modal-title"
    >
      <div className="bg-white w-full sm:max-w-md rounded-t-2xl sm:rounded-2xl border border-slate-200 shadow-2xl overflow-hidden">
        <div className="px-5 py-3.5 border-b border-slate-200 flex items-center justify-between bg-slate-50">
          <div className="flex items-center gap-2">
            <IndianRupee className="w-4 h-4 text-emerald-700" />
            <h2 id="payment-modal-title" className="text-sm font-bold text-slate-900">
              {completed ? t.paymentSuccessTitle : t.receivePaymentTitle}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.close}
            className="w-9 h-9 rounded-lg flex items-center justify-center text-slate-500 hover:bg-slate-200/70"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {completed ? (
          <div className="p-6 space-y-5 text-center">
            <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-6 h-6" />
            </div>

            <div>
              <div className="text-base font-bold text-slate-900">{customer.name}</div>
              <div className="text-xs font-mono text-slate-500 mt-0.5">
                +91 {customer.phone}
              </div>
              <div className="text-2xl font-extrabold font-mono text-emerald-700 tabular-nums mt-3">
                {formatINR(completed.paidAmount)}
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between text-sm">
              <span className="text-slate-600 font-medium">{t.remainingBalance}</span>
              {completed.remaining <= 0 ? (
                <span className="font-bold text-emerald-700">
                  {formatINR(0)} · {t.accountCleared}
                </span>
              ) : (
                <span className="font-mono font-bold text-rose-600 tabular-nums">
                  {formatINR(completed.remaining)}
                </span>
              )}
            </div>

            <div className="flex flex-col sm:flex-row gap-2.5 pt-1">
              <a
                href={buildWhatsAppPaymentUrl(
                  customer,
                  completed.paidAmount,
                  completed.remaining,
                  shop,
                  completed.note
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 min-h-[44px] px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold flex items-center justify-center gap-2 transition-colors"
              >
                <MessageCircle className="w-4 h-4 shrink-0" />
                <span>{t.sendWhatsAppConfirm}</span>
              </a>
              <button
                type="button"
                onClick={onClose}
                className="min-h-[44px] px-4 py-2.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 text-sm font-semibold"
              >
                {t.done}
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="p-5 space-y-4">
            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between">
              <div>
                <div className="text-sm font-bold text-slate-900">{customer.name}</div>
                <div className="text-xs font-mono text-slate-500">+91 {customer.phone}</div>
              </div>
              <div className="text-right">
                <div className="text-[11px] font-medium text-slate-500">
                  {t.currentBalance}
                </div>
                <div className="text-lg font-extrabold font-mono text-rose-600 tabular-nums">
                  {formatINR(customer.balance)}
                </div>
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-semibold text-slate-700">
                  {t.amountReceived}
                </label>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      setAmountStr(String(customer.balance));
                      setError('');
                    }}
                    className="px-2 py-1 rounded-md bg-emerald-50 hover:bg-emerald-100 text-emerald-700 text-[11px] font-semibold transition-colors"
                  >
                    {t.fullAmount}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setAmountStr(String(Math.round((customer.balance / 2) * 100) / 100));
                      setError('');
                    }}
                    className="px-2 py-1 rounded-md bg-slate-100 hover:bg-slate-200 text-slate-700 text-[11px] font-semibold transition-colors"
                  >
                    {t.halfAmount}
                  </button>
                </div>
              </div>

              <input
                type="number"
                required
                min={1}
                max={customer.balance}
                step="any"
                inputMode="decimal"
                autoFocus
                value={amountStr}
                onChange={(e) => {
                  setAmountStr(e.target.value);
                  setError('');
                }}
                placeholder="0"
                className="w-full h-12 px-3 rounded-xl border border-slate-300 text-lg font-mono font-bold tabular-nums focus:outline-none focus:border-[#0A2E6E]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                {t.paymentNote}
              </label>
              <input
                type="text"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder={t.paymentNotePlaceholder}
                className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm focus:outline-none focus:border-[#0A2E6E]"
              />
            </div>

            {error && (
              <div className="text-xs font-semibold text-rose-600 bg-rose-50 border border-rose-200 rounded-lg px-3 py-2">
                {error}
              </div>
            )}

            <div className="pt-1 flex gap-2.5">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 min-h-[44px] px-4 py-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-sm font-semibold"
              >
                {t.cancel}
              </button>
              <button
                type="submit"
                className="flex-1 min-h-[44px] px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold"
              >
                {t.confirmPayment}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
