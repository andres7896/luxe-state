import type { Locale } from './config';

const dictionaries = {
  es: () => import('./locales/es.json').then((m) => m.default),
  en: () => import('./locales/en.json').then((m) => m.default),
  de: () => import('./locales/de.json').then((m) => m.default),
};

export const getDictionary = async (locale: Locale) => dictionaries[locale]();

export type Dictionary = Awaited<ReturnType<typeof getDictionary>>;
