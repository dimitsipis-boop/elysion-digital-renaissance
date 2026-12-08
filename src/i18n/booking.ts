import { hotel } from '../config/hotel';

import {
  languageConfig,
  type Locale
} from './config';

export function localizedBookingUrl(
  locale: Locale
): string {
  const url = new URL(hotel.bookingUrl);

  url.searchParams.set(
    'lang',
    languageConfig[locale].formatLocale
  );

  return url.toString();
}
