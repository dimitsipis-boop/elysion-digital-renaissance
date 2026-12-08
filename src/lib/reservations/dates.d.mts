export const MAX_NIGHTS: number;

export function parseDate(value: string): Date;
export function formatDate(date: Date): string;
export function addDays(
  value: string,
  days: number
): string;

export function nightsBetween(
  start: string,
  end: string
): number;

export function hotelToday(now?: Date): string;
export function latestArrival(today: string): string;

export function validateStay(
  checkin: string,
  checkout: string,
  today?: string
):
  | { valid: true; nights: number }
  | { valid: false; reason: string };
