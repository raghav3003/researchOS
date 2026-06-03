import { differenceInCalendarDays, format } from "date-fns";

const DATE_ONLY_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

function startOfToday(): Date {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return today;
}

/**
 * Parse a date value as a *local* date. Date-only strings (`YYYY-MM-DD`, the
 * format used by `Task.dueDate` and sprint dates) are interpreted in the local
 * timezone — `new Date("YYYY-MM-DD")` would parse them as UTC midnight, which
 * shifts them a day in negative-offset timezones when compared to local
 * midnight. Full timestamps and `Date` values pass through unchanged.
 */
export function parseLocalDate(value: string | Date): Date {
  if (value instanceof Date) return value;
  if (DATE_ONLY_PATTERN.test(value)) {
    const [year, month, day] = value.split("-").map(Number);
    return new Date(year, month - 1, day);
  }
  return new Date(value);
}

/** Whole calendar days from today to the given date (negative = in the past). */
export function daysUntil(dateLike: string | Date): number {
  return differenceInCalendarDays(parseLocalDate(dateLike), startOfToday());
}

/** Human label like "Jun 5" (drops the year for the current year). */
export function formatDate(dateLike: string | Date): string {
  const date = parseLocalDate(dateLike);
  const sameYear = date.getFullYear() === new Date().getFullYear();
  return format(date, sameYear ? "MMM d" : "MMM d, yyyy");
}

/** Relative due label, e.g. "Overdue 2d", "Due today", "Tomorrow", "in 4d". */
export function formatDueLabel(dateLike: string | Date): string {
  const days = daysUntil(dateLike);
  if (days < 0) return `Overdue ${Math.abs(days)}d`;
  if (days === 0) return "Due today";
  if (days === 1) return "Tomorrow";
  return `in ${days}d`;
}

/** Time-of-day greeting for the command-center header. */
export function greetingForNow(now: Date = new Date()): string {
  const hour = now.getHours();
  if (hour < 12) return "Good morning";
  if (hour < 18) return "Good afternoon";
  return "Good evening";
}
