'use client';

import { useState, useRef, useEffect } from 'react';
import { useTranslation } from '@/i18n/I18nProvider';
import { locales, localeConfig, type Locale } from '@/i18n/config';
import { Globe } from 'lucide-react';

export function LanguageSelector() {
  const { locale, setLocale, isPending } = useTranslation();
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSelect = (newLocale: Locale) => {
    if (newLocale !== locale) {
      setLocale(newLocale);
    }
    setIsOpen(false);
  };

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        id="language-selector-btn"
        onClick={() => setIsOpen(!isOpen)}
        disabled={isPending}
        className="flex items-center gap-1.5 px-2 py-1.5 rounded-lg text-nordic-dark hover:bg-black/5 transition-all cursor-pointer disabled:opacity-50"
        aria-label="Change language"
        aria-expanded={isOpen}
        aria-haspopup="listbox"
      >
        <Globe className="w-4 h-4 text-nordic-dark/70" />
        <span className="text-sm font-medium hidden sm:inline">
          {localeConfig[locale].flag}
        </span>
        <span className="text-sm font-medium sm:hidden">
          {localeConfig[locale].flag}
        </span>
      </button>

      {isOpen && (
        <div
          className="absolute right-0 top-full mt-2 w-44 bg-white rounded-xl shadow-lg shadow-black/10 border border-nordic-dark/5 overflow-hidden z-50 animate-in fade-in slide-in-from-top-2 duration-200"
          role="listbox"
          aria-label="Select language"
        >
          {locales.map((loc) => (
            <button
              key={loc}
              id={`language-option-${loc}`}
              role="option"
              aria-selected={loc === locale}
              onClick={() => handleSelect(loc)}
              className={`w-full flex items-center gap-3 px-4 py-2.5 text-sm transition-colors cursor-pointer ${
                loc === locale
                  ? 'bg-mosque/10 text-mosque font-medium'
                  : 'text-nordic-dark/80 hover:bg-black/5'
              }`}
            >
              <span className="text-lg">{localeConfig[loc].flag}</span>
              <span>{localeConfig[loc].label}</span>
              {loc === locale && (
                <span className="ml-auto w-2 h-2 bg-mosque rounded-full" />
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
