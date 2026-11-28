import React, { useState } from 'react';
import { Download, Store, Trash2, X } from 'lucide-react';
import { TranslationDictionary } from '../i18n/types';
import { ShopProfile } from '../types';

interface ShopSettingsModalProps {
  isOpen: boolean;
  profile: ShopProfile;
  onSave: (profile: ShopProfile) => void;
  onExportBackup: () => void;
  onClearAllData: () => void;
  onClose: () => void;
  t: TranslationDictionary;
}

export const ShopSettingsModal: React.FC<ShopSettingsModalProps> = ({
  isOpen,
  profile,
  onSave,
  onExportBackup,
  onClearAllData,
  onClose,
  t,
}) => {
  const [form, setForm] = useState<ShopProfile>(profile);
  const [confirmClear, setConfirmClear] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.shopName.trim()) return;
    onSave({
      shopName: form.shopName.trim(),
      ownerName: form.ownerName.trim(),
      phone: form.phone.replace(/\D/g, '').slice(0, 10),
      address: form.address.trim(),
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="shop-settings-title"
    >
      <div className="bg-white w-full sm:max-w-md rounded-t-2xl sm:rounded-2xl border border-slate-200 shadow-2xl overflow-hidden">
        <div className="px-5 py-3.5 border-b border-slate-200 flex items-center justify-between bg-slate-50">
          <div className="flex items-center gap-2">
            <Store className="w-4 h-4 text-[#0A2E6E]" />
            <h2 id="shop-settings-title" className="text-sm font-bold text-slate-900">
              {t.shopProfileTitle}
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

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              {t.shopNameLabel}
            </label>
            <input
              type="text"
              required
              value={form.shopName}
              onChange={(e) => setForm({ ...form, shopName: e.target.value })}
              className="w-full h-11 px-3 rounded-lg border border-slate-300 text-sm focus:outline-none focus:border-[#0A2E6E]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                {t.ownerNameLabel}
              </label>
              <input
                type="text"
                value={form.ownerName}
                onChange={(e) => setForm({ ...form, ownerName: e.target.value })}
                className="w-full h-11 px-3 rounded-lg border border-slate-300 text-sm focus:outline-none focus:border-[#0A2E6E]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                {t.shopPhoneLabel}
              </label>
              <input
                type="tel"
                inputMode="numeric"
                maxLength={10}
                value={form.phone}
                onChange={(e) =>
                  setForm({ ...form, phone: e.target.value.replace(/\D/g, '').slice(0, 10) })
                }
                className="w-full h-11 px-3 rounded-lg border border-slate-300 text-sm font-mono focus:outline-none focus:border-[#0A2E6E]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              {t.shopAddressLabel}
            </label>
            <input
              type="text"
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
              className="w-full h-11 px-3 rounded-lg border border-slate-300 text-sm focus:outline-none focus:border-[#0A2E6E]"
            />
          </div>

          <div className="pt-2 flex flex-col sm:flex-row gap-2.5">
            <button
              type="submit"
              className="flex-1 min-h-[44px] px-4 py-2 rounded-xl bg-[#0A2E6E] hover:bg-blue-950 text-white text-sm font-semibold transition-colors"
            >
              {t.saveSettings}
            </button>
            <button
              type="button"
              onClick={onExportBackup}
              className="min-h-[44px] px-4 py-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-sm font-semibold flex items-center justify-center gap-2 transition-colors"
            >
              <Download className="w-4 h-4" />
              <span>{t.exportBackup}</span>
            </button>
          </div>

          <div className="pt-3 border-t border-slate-100 flex items-center justify-end">
            {confirmClear ? (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    onClearAllData();
                    setConfirmClear(false);
                    onClose();
                  }}
                  className="px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold"
                >
                  {t.confirmClearData || 'Confirm Delete All'}
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmClear(false)}
                  className="px-3 py-1.5 rounded-lg border border-slate-300 text-xs font-semibold text-slate-600"
                >
                  {t.cancel}
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmClear(true)}
                className="text-xs font-semibold text-rose-600 hover:underline flex items-center gap-1"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>{t.clearAllData || 'Clear All Data'}</span>
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
};
