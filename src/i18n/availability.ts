import type { Locale } from './config';

export const publishedLocales: readonly Locale[] = [
  'en',
  'el'
];

export function isLocalePublished(
  locale: Locale
): boolean {
  return publishedLocales.includes(locale);
}
