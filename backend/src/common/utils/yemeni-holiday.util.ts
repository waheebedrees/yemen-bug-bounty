import { YEMENI_HOLIDAYS } from '../constants';

/**
 * Checks if a given date is a Yemeni holiday.
 */
export function isYemeniHoliday(date: Date): boolean {
  const dateString = date.toISOString().split('T')[0];
  return YEMENI_HOLIDAYS.includes(dateString);
}

/**
 * Calculates the number of Yemeni business days between two dates.
 * Excludes Fridays and Yemeni holidays.
 * @param start Start date (inclusive)
 * @param end End date (inclusive)
 */
export function calculateYemeniBusinessDays(start: Date, end: Date): number {
  let count = 0;
  const current = new Date(start);
  while (current <= end) {
    const isFriday = current.getDay() === 5; // Friday
    if (!isFriday && !isYemeniHoliday(current)) {
      count++;
    }
    current.setDate(current.getDate() + 1);
  }
  return count;
}
