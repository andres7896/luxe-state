'use client';

import {
  createContext,
  useContext,
  useCallback,
  useTransition,
  type ReactNode,
} from 'react';
import { useRouter } from 'next/navigation';
import type { Locale } from './config';
import type { Dictionary } from './get-dictionary';
import { setLocaleCookie } from './actions';

interface I18nContextValue {
  locale: Locale;
  dictionary: Dictionary;
  t: (key: string) => string;
  setLocale: (locale: Locale) => void;
  isPending: boolean;
}

const I18nContext = createContext<I18nContextValue | null>(null);

interface I18nProviderProps {
  locale: Locale;
  dictionary: Dictionary;
  children: ReactNode;
}

export function I18nProvider({ locale, dictionary, children }: I18nProviderProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const t = useCallback(
    (key: string): string => {
      const keys = key.split('.');
      let value: unknown = dictionary;

      for (const k of keys) {
        if (value && typeof value === 'object' && k in value) {
          value = (value as Record<string, unknown>)[k];
        } else {
          // Return the key itself as fallback if translation not found
          return key;
        }
      }

      return typeof value === 'string' ? value : key;
    },
    [dictionary]
  );

  const setLocale = useCallback(
    (newLocale: Locale) => {
      startTransition(async () => {
        await setLocaleCookie(newLocale);
        router.refresh();
      });
    },
    [router]
  );

  return (
    <I18nContext.Provider value={{ locale, dictionary, t, setLocale, isPending }}>
      {children}
    </I18nContext.Provider>
  );
}

export function useTranslation() {
  const context = useContext(I18nContext);
  if (!context) {
    throw new Error('useTranslation must be used within an I18nProvider');
  }
  return context;
}
