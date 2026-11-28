import React, { useState } from 'react';
import { Check, Copy, MessageCircle, ReceiptText, X } from 'lucide-react';
import { TranslationDictionary } from '../i18n/types';
import { Bill, ShopProfile } from '../types';
import {
  buildWhatsAppBillUrl,
  formatDateTime,
  formatINR,
  formatWhatsAppBillText,
} from '../utils/storage';

interface ReceiptModalProps {
  bill: Bill | null;
  shop: ShopProfile;
  onClose: () => void;
  t: TranslationDictionary;
}

export const ReceiptModal: React.FC<ReceiptModalProps> = ({
  bill,
  shop,
  onClose,
  t,
}) => {
  const [copied, setCopied] = useState(false);

  if (!bill) return null;

  const waUrl = buildWhatsAppBillUrl(bill, shop);
  const plainText = formatWhatsAppBillText(bill, shop);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(plainText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback ignored if clipboard permission unavailable
    }
  };

  const isPaid = bill.paymentMode === 'paid';

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="receipt-modal-title"
    >
      <div className="bg-white w-full sm:max-w-md rounded-t-2xl sm:rounded-2xl border border-slate-200 shadow-2xl overflow-hidden max-h-[92vh] flex flex-col">
        {/* Top Modal Header */}
        <div className="px-5 py-3.5 border-b border-slate-200 flex items-center justify-between bg-slate-50">
          <div className="flex items-center gap-2">
            <ReceiptText className="w-4 h-4 text-[#0A2E6E]" />
            <h2 id="receipt-modal-title" className="text-sm font-bold text-slate-900">
              {t.digitalReceipt}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.close}
            className="w-9 h-9 rounded-lg flex items-center justify-center text-slate-500 hover:bg-slate-200/70 hover:text-slate-900 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Receipt Body */}
        <div className="p-5 overflow-y-auto space-y-4">
          {/* Shop Identity */}
          <div className="text-center pb-3 border-b border-dashed border-slate-300">
            <div className="text-lg font-extrabold text-slate-900 tracking-tight">
              {shop.shopName}
            </div>
            {shop.address && (
              <div className="text-xs text-slate-500 mt-0.5">{shop.address}</div>
            )}
            {shop.phone && (
              <div className="text-xs font-mono text-slate-500 mt-0.5">+91 {shop.phone}</div>
            )}
          </div>

          {/* Bill Metadata */}
          <div className="grid grid-cols-2 gap-y-2 text-xs">
            <div>
              <span className="text-slate-500">{t.billNumber}: </span>
              <span className="font-mono font-semibold text-slate-900">{bill.billNumber}</span>
            </div>
            <div className="text-right">
              <span
                className={`font-bold tracking-wide ${
                  isPaid ? 'text-emerald-700' : 'text-rose-600'
                }`}
              >
                {isPaid ? t.statusPaid : t.statusUdhar}
              </span>
            </div>
            <div className="col-span-2 text-slate-500">
              {t.dateTime}: <span className="text-slate-800">{formatDateTime(bill.dateISO)}</span>
            </div>
            {(bill.customerName || bill.customerPhone) && (
              <div className="col-span-2 pt-1 text-slate-700">
                <span className="text-slate-500">{t.customerName}: </span>
                <span className="font-semibold">{bill.customerName || '-'}</span>
                {bill.customerPhone && (
                  <span className="font-mono text-slate-500"> · +91 {bill.customerPhone}</span>
                )}
              </div>
            )}
          </div>

          {/* Itemized Table */}
          <div className="border-y border-slate-200 py-2">
            <table className="w-full text-xs">
              <thead>
                <tr className="text-slate-500 border-b border-slate-100">
                  <th className="py-1.5 text-left font-semibold">{t.item}</th>
                  <th className="py-1.5 text-right font-semibold">{t.qty}</th>
                  <th className="py-1.5 text-right font-semibold">{t.rate}</th>
                  <th className="py-1.5 text-right font-semibold">{t.amount}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {bill.items.map((item, idx) => (
                  <tr key={`${item.productId}-${idx}`} className="text-slate-800">
                    <td className="py-2 pr-2 font-medium">{item.name}</td>
                    <td className="py-2 text-right font-mono tabular-nums">{item.qty}</td>
                    <td className="py-2 text-right font-mono tabular-nums">
                      {formatINR(item.sellingPrice)}
                    </td>
                    <td className="py-2 text-right font-mono font-semibold tabular-nums">
                      {formatINR(item.qty * item.sellingPrice)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Grand Total */}
          <div className="flex items-center justify-between pt-1">
            <span className="text-sm font-bold text-slate-700">{t.grandTotal}</span>
            <span className="text-2xl font-extrabold font-mono tabular-nums text-[#0A2E6E]">
              {formatINR(bill.totalAmount)}
            </span>
          </div>

          <p className="text-center text-xs text-slate-500 pt-1">{t.thankYouBusiness}</p>
        </div>

        {/* Actions Footer */}
        <div className="p-4 border-t border-slate-200 bg-slate-50 flex flex-col sm:flex-row gap-2.5">
          <a
            href={waUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex-1 min-h-[44px] px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
          >
            <MessageCircle className="w-4 h-4 shrink-0" />
            <span>{t.shareOnWhatsApp}</span>
          </a>

          <button
            type="button"
            onClick={handleCopy}
            className="min-h-[44px] px-4 py-2.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-100 text-slate-700 text-sm font-semibold flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
          >
            {copied ? (
              <>
                <Check className="w-4 h-4 text-emerald-600" />
                <span className="text-emerald-700">{t.copied}</span>
              </>
            ) : (
              <>
                <Copy className="w-4 h-4" />
                <span>{t.copyReceipt}</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
