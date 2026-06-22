export const defaultLocale = 'es';
export const locales = ['es', 'en', 'de'] as const;
export type Locale = (typeof locales)[number];

export const localeConfig: Record<Locale, { label: string; flag: string }> = {
  es: { label: 'Español', flag: '🇪🇸' },
  en: { label: 'English', flag: '🇬🇧' },
  de: { label: 'Deutsch', flag: '🇩🇪' },
};

export const COOKIE_NAME = 'NEXT_LOCALE';
