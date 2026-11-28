import React from 'react';
import { BookOpen, LayoutDashboard, Package, ReceiptText } from 'lucide-react';
import { TranslationDictionary } from '../i18n/types';
import { ActiveTab } from '../types';

interface MobileNavProps {
  activeTab: ActiveTab;
  onTabChange: (tab: ActiveTab) => void;
  t: TranslationDictionary;
}

export const MobileNav: React.FC<MobileNavProps> = ({ activeTab, onTabChange, t }) => {
  const items: { id: ActiveTab; label: string; icon: React.ReactNode }[] = [
    { id: 'dashboard', label: t.navDashboard, icon: <LayoutDashboard className="w-5 h-5" /> },
    { id: 'billing', label: t.navBilling, icon: <ReceiptText className="w-5 h-5" /> },
    { id: 'udhar', label: t.navUdhar, icon: <BookOpen className="w-5 h-5" /> },
    { id: 'inventory', label: t.navInventory, icon: <Package className="w-5 h-5" /> },
  ];

  return (
    <nav
      className="md:hidden fixed bottom-0 left-0 right-0 z-40 h-14 bg-white border-t border-slate-200 grid grid-cols-4 items-center"
      aria-label="Mobile Navigation"
    >
      {items.map((item) => {
        const isActive = activeTab === item.id;
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => onTabChange(item.id)}
            className={`h-full min-h-[44px] flex flex-col items-center justify-center gap-0.5 px-1 transition-colors ${
              isActive ? 'text-[#0A2E6E] font-semibold' : 'text-slate-500 font-medium'
            }`}
          >
            {item.icon}
            <span className="text-[11px] leading-tight truncate max-w-[76px]">{item.label}</span>
          </button>
        );
      })}
    </nav>
  );
};
