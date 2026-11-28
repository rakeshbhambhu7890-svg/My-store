import React, { useEffect, useRef, useState } from 'react';
import { ChevronDown, Globe, Search } from 'lucide-react';
import {
  getLanguageOption,
  PRIMARY_LANGUAGES,
  SCHEDULED_INDIAN_LANGUAGES,
} from '../i18n/languages';
import { TranslationDictionary } from '../i18n/types';
import { ActiveTab, LanguageCode } from '../types';

interface HeaderProps {
  shopName: string;
  activeTab: ActiveTab;
  onTabChange: (tab: ActiveTab) => void;
  language: LanguageCode;
  onLanguageChange: (lang: LanguageCode) => void;
  onOpenShopSettings: () => void;
  t: TranslationDictionary;
}

const StorefrontLogo: React.FC = () => (
  <svg
    viewBox="0 0 40 40"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className="w-9 h-9 shrink-0"
    aria-hidden="true"
  >
    <rect width="40" height="40" rx="10" fill="#0A2E6E" />
    {/* Store Awning Roof */}
    <path d="M7 15.5L9.8 9H30.2L33 15.5H7Z" fill="#10B981" />
    {/* Awning Scallops */}
    <path
      d="M7 15.5H12.2V17.6C12.2 18.9 11.1 20 9.6 20C8.1 20 7 18.9 7 17.6V15.5Z"
      fill="#FFFFFF"
    />
    <path
      d="M12.2 15.5H17.4V17.6C17.4 18.9 16.3 20 14.8 20C13.3 20 12.2 18.9 12.2 17.6V15.5Z"
      fill="#34D399"
    />
    <path
      d="M17.4 15.5H22.6V17.6C22.6 18.9 21.5 20 20 20C18.5 20 17.4 18.9 17.4 17.6V15.5Z"
      fill="#FFFFFF"
    />
    <path
      d="M22.6 15.5H27.8V17.6C27.8 18.9 26.7 20 25.2 20C23.7 20 22.6 18.9 22.6 17.6V15.5Z"
      fill="#34D399"
    />
    <path
      d="M27.8 15.5H33V17.6C33 18.9 31.9 20 30.4 20C28.9 20 27.8 18.9 27.8 17.6V15.5Z"
      fill="#FFFFFF"
    />
    {/* Storefront Building Body */}
    <path
      d="M9.5 20.5H30.5V30.5C30.5 31.3 29.8 32 29 32H11C10.2 32 9.5 31.3 9.5 30.5V20.5Z"
      fill="#FFFFFF"
    />
    {/* Display Window */}
    <rect x="12.5" y="23" width="8" height="5.5" rx="1" fill="#0A2E6E" fillOpacity="0.18" />
    <path d="M13.5 24H19.5" stroke="#0A2E6E" strokeWidth="1.2" strokeLinecap="round" strokeOpacity="0.45" />
    {/* Store Entrance Door */}
    <rect x="22.8" y="22.8" width="5" height="9.2" rx="0.8" fill="#0A2E6E" />
    <circle cx="26.5" cy="27.5" r="0.65" fill="#10B981" />
  </svg>
);

export const Header: React.FC<HeaderProps> = ({
  shopName,
  activeTab,
  onTabChange,
  language,
  onLanguageChange,
  onOpenShopSettings,
  t,
}) => {
  const [langOpen, setLangOpen] = useState(false);
  const [langQuery, setLangQuery] = useState('');
  const dropdownRef = useRef<HTMLDivElement>(null);

  const currentLang = getLanguageOption(language);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setLangOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const navItems: { id: ActiveTab; label: string }[] = [
    { id: 'dashboard', label: t.navDashboard },
    { id: 'billing', label: t.navBilling },
    { id: 'udhar', label: t.navUdhar },
    { id: 'inventory', label: t.navInventory },
  ];

  const q = langQuery.trim().toLowerCase();
  const filteredPrimary = PRIMARY_LANGUAGES.filter(
    (l) => l.englishName.toLowerCase().includes(q) || l.nativeName.toLowerCase().includes(q)
  );
  const filteredScheduled = SCHEDULED_INDIAN_LANGUAGES.filter(
    (l) => l.englishName.toLowerCase().includes(q) || l.nativeName.toLowerCase().includes(q)
  );

  return (
    <header className="sticky top-0 z-40 h-14 bg-white border-b border-slate-200">
      <div className="max-w-7xl mx-auto h-full px-4 sm:px-6 flex items-center justify-between gap-4 sm:gap-8">
        {/* Zone 1: Brand / Storefront Logo + Shop Name */}
        <button
          type="button"
          onClick={onOpenShopSettings}
          title={t.shopSettings}
          className="flex items-center gap-2.5 text-left min-w-0 shrink-0 max-w-[210px] sm:max-w-[270px] group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-900 rounded-lg py-1"
        >
          <StorefrontLogo />
          <span className="text-sm sm:text-base font-bold tracking-tight text-slate-900 truncate group-hover:text-[#0A2E6E] transition-colors">
            {shopName}
          </span>
        </button>

        {/* Zone 2: Desktop Navigation */}
        <nav className="hidden md:flex items-center gap-6 h-full" aria-label="Primary Navigation">
          {navItems.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onTabChange(item.id)}
                className={`relative h-full px-1 text-sm font-semibold whitespace-nowrap shrink-0 flex items-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-900 ${
                  isActive
                    ? 'text-[#0A2E6E]'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {item.label}
                {isActive && (
                  <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#0A2E6E]" />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Prominent Language Switcher */}
        <div className="relative shrink-0" ref={dropdownRef}>
          <button
            type="button"
            onClick={() => {
              setLangOpen((prev) => !prev);
              setLangQuery('');
            }}
            aria-expanded={langOpen}
            aria-haspopup="listbox"
            className="h-10 px-3 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-900 text-xs sm:text-sm font-semibold flex items-center gap-2 whitespace-nowrap shrink-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-900"
          >
            <Globe className="w-4 h-4 text-[#0A2E6E] shrink-0" />
            <span className="max-w-[96px] sm:max-w-[140px] truncate">{currentLang.nativeName}</span>
            <ChevronDown className={`w-3.5 h-3.5 text-slate-500 transition-transform ${langOpen ? 'rotate-180' : ''}`} />
          </button>

          {langOpen && (
            <div
              className="absolute right-0 mt-2 w-72 sm:w-80 bg-white border border-slate-200 rounded-xl shadow-xl z-50 overflow-hidden"
              role="listbox"
              aria-label={t.selectLanguage}
            >
              <div className="p-2.5 border-b border-slate-100 bg-slate-50">
                <div className="relative">
                  <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={langQuery}
                    onChange={(e) => setLangQuery(e.target.value)}
                    placeholder={t.searchLanguage}
                    autoFocus
                    className="w-full pl-8 pr-3 py-2 text-xs bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-[#0A2E6E]"
                  />
                </div>
              </div>

              <div className="max-h-80 overflow-y-auto divide-y divide-slate-100">
                {filteredPrimary.length > 0 && (
                  <div className="p-2">
                    <div className="px-2 py-1 text-[11px] font-semibold text-slate-500">
                      {t.primaryLanguages}
                    </div>
                    <div className="grid grid-cols-1 gap-0.5">
                      {filteredPrimary.map((lang) => {
                        const selected = language === lang.code;
                        return (
                          <button
                            key={`primary-${lang.code}`}
                            type="button"
                            onClick={() => {
                              onLanguageChange(lang.code);
                              setLangOpen(false);
                            }}
                            className={`w-full px-2.5 py-2 rounded-lg text-left flex items-center justify-between text-sm transition-colors ${
                              selected
                                ? 'bg-[#0A2E6E] text-white font-semibold'
                                : 'text-slate-800 hover:bg-slate-100'
                            }`}
                          >
                            <span>{lang.nativeName}</span>
                            <span
                              className={`text-xs ${
                                selected ? 'text-blue-100' : 'text-slate-500'
                              }`}
                            >
                              {lang.englishName}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {filteredScheduled.length > 0 && (
                  <div className="p-2">
                    <div className="px-2 py-1 text-[11px] font-semibold text-slate-500">
                      {t.scheduledLanguages}
                    </div>
                    <div className="grid grid-cols-1 gap-0.5">
                      {filteredScheduled.map((lang) => {
                        const selected = language === lang.code;
                        return (
                          <button
                            key={`sched-${lang.code}`}
                            type="button"
                            onClick={() => {
                              onLanguageChange(lang.code);
                              setLangOpen(false);
                            }}
                            className={`w-full px-2.5 py-2 rounded-lg text-left flex items-center justify-between text-sm transition-colors ${
                              selected
                                ? 'bg-[#0A2E6E] text-white font-semibold'
                                : 'text-slate-800 hover:bg-slate-100'
                            }`}
                          >
                            <span>{lang.nativeName}</span>
                            <span
                              className={`text-xs ${
                                selected ? 'text-blue-100' : 'text-slate-500'
                              }`}
                            >
                              {lang.englishName}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {filteredPrimary.length === 0 && filteredScheduled.length === 0 && (
                  <div className="p-4 text-center text-xs text-slate-500">
                    No matching language
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
