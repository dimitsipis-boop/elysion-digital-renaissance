export const MAX_NIGHTS = 90;

export function parseDate(value) {
  if (
    typeof value !== 'string' ||
    !/^\d{4}-\d{2}-\d{2}$/.test(value)
  ) {
    throw new Error('Invalid date format');
  }

  const date = new Date(value + 'T00:00:00Z');

  if (
    !Number.isFinite(date.getTime()) ||
    date.toISOString().slice(0, 10) !== value
  ) {
    throw new Error('Invalid calendar date');
  }

  return date;
}

export function formatDate(date) {
  return date.toISOString().slice(0, 10);
}

export function addDays(value, days) {
  const date = parseDate(value);
  date.setUTCDate(date.getUTCDate() + days);
  return formatDate(date);
}

export function nightsBetween(start, end) {
  return (
    parseDate(end).getTime() -
    parseDate(start).getTime()
  ) / 86400000;
}

export function hotelToday(now = new Date()) {
  const parts = new Intl.DateTimeFormat(
    'en-GB',
    {
      timeZone: 'Europe/Athens',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit'
    }
  ).formatToParts(now);

  const get = (type) =>
    parts.find((part) => part.type === type).value;

  return [
    get('year'),
    get('month'),
    get('day')
  ].join('-');
}

export function latestArrival(today) {
  const date = parseDate(today);
  const targetYear = date.getUTCFullYear() + 3;
  const month = date.getUTCMonth();

  const lastDay = new Date(
    Date.UTC(targetYear, month + 1, 0)
  ).getUTCDate();

  return formatDate(
    new Date(
      Date.UTC(
        targetYear,
        month,
        Math.min(date.getUTCDate(), lastDay)
      )
    )
  );
}

export function validateStay(
  checkin,
  checkout,
  today = hotelToday()
) {
  try {
    parseDate(checkin);
    parseDate(checkout);

    if (checkin < today) {
      return {
        valid: false,
        reason: 'Arrival cannot be in the past.'
      };
    }

    if (checkin > latestArrival(today)) {
      return {
        valid: false,
        reason: 'Arrival exceeds the booking horizon.'
      };
    }

    const nights = nightsBetween(checkin, checkout);

    if (nights < 1 || nights > MAX_NIGHTS) {
      return {
        valid: false,
        reason: 'Select a stay between 1 and 90 nights.'
      };
    }

    return { valid: true, nights };
  } catch {
    return {
      valid: false,
      reason: 'Please select valid dates.'
    };
  }
}
