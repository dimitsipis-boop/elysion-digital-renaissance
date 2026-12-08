import type { en } from './en';

type WidenStrings<T> =
  T extends string
    ? string
    : { [K in keyof T]: WidenStrings<T[K]> };

export type TranslationShape = WidenStrings<typeof en>;
