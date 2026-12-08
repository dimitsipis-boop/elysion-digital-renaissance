export const locales = ['en', 'el'] as const;

export type Locale = typeof locales[number];

export const defaultLocale: Locale = 'en';

export const languageConfig = {
  en: {
    code: 'en',
    label: 'English',
    shortLabel: 'EN',
    documentLanguage: 'en',
    direction: 'ltr',
    path: '/',
    formatLocale: 'en-GB'
  },
  el: {
    code: 'el',
    label: 'Ελληνικά',
    shortLabel: 'EL',
    documentLanguage: 'el',
    direction: 'ltr',
    path: '/el/',
    formatLocale: 'el-GR'
  }
} as const;

export function resolveLocale(pathname: string): Locale {
  const segment = pathname.split('/').filter(Boolean)[0];

  return segment === 'el' ? 'el' : defaultLocale;
}

export function localePath(
  locale: Locale,
  anchor = ''
): string {
  return languageConfig[locale].path + anchor;
}
