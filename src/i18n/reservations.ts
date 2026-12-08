import type { Locale } from './config';

const en = {
  plan: 'Plan your stay',
  experience: 'THE ELYSION EXPERIENCE',
  title: 'Your escape awaits.',
  arrival: 'ARRIVAL',
  departure: 'DEPARTURE',
  selectDate: 'Select date',
  selectDates: 'Select your dates',
  selectArrival: 'Select your arrival',
  selectDeparture: 'Select your departure',
  previous: 'Previous month',
  next: 'Next month',
  close: 'Close calendar',
  clear: 'Clear',
  apply: 'Apply dates',
  night: 'night',
  nights: 'nights',
  invalid: 'Please select valid dates.',
  past: 'Arrival cannot be in the past.',
  horizon: 'Arrival exceeds the booking horizon.',
  duration: 'Select a stay between 1 and 90 nights.',
  disclaimer:
    'Final availability and rates are confirmed by WebHotelier.',
  weekdays: ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'],
  formatLocale: 'en-GB'
};

const el: typeof en = {
  plan: 'Σχεδιάστε τη διαμονή σας',
  experience: 'Η ΕΜΠΕΙΡΙΑ ELYSION',
  title: 'Η απόδρασή σας σάς περιμένει.',
  arrival: 'ΑΦΙΞΗ',
  departure: 'ΑΝΑΧΩΡΗΣΗ',
  selectDate: 'Επιλέξτε ημερομηνία',
  selectDates: 'Επιλέξτε ημερομηνίες',
  selectArrival: 'Επιλέξτε ημερομηνία άφιξης',
  selectDeparture: 'Επιλέξτε ημερομηνία αναχώρησης',
  previous: 'Προηγούμενος μήνας',
  next: 'Επόμενος μήνας',
  close: 'Κλείσιμο ημερολογίου',
  clear: 'Καθαρισμός επιλογής',
  apply: 'Εφαρμογή ημερομηνιών',
  night: 'διανυκτέρευση',
  nights: 'διανυκτερεύσεις',
  invalid: 'Παρακαλούμε επιλέξτε έγκυρες ημερομηνίες.',
  past: 'Η άφιξη δεν μπορεί να είναι στο παρελθόν.',
  horizon: 'Η άφιξη υπερβαίνει το διαθέσιμο χρονικό όριο.',
  duration: 'Επιλέξτε διαμονή από 1 έως 90 διανυκτερεύσεις.',
  disclaimer:
    'Η τελική διαθεσιμότητα και οι τιμές επιβεβαιώνονται από τη WebHotelier.',
  weekdays: ['Δε', 'Τρ', 'Τε', 'Πε', 'Πα', 'Σα', 'Κυ'],
  formatLocale: 'el-GR'
};

export function reservationTranslations(locale: Locale) {
  return locale === 'el' ? el : en;
}
