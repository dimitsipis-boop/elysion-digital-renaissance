import { en } from './en';
import { el } from './el';

import {
  defaultLocale,
  resolveLocale
} from './config';

import type { Locale } from './config';
import type { TranslationShape } from './types';

const dictionaries: Record<Locale, TranslationShape> = {
  en,
  el
};

export function getTranslations(
  locale: Locale = defaultLocale
): TranslationShape {
  return dictionaries[locale];
}

export function translationsFor(
  pathname: string
): TranslationShape {
  return getTranslations(resolveLocale(pathname));
}

export * from './config';
