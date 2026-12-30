/**
 * Calendar days. A day is a New York day, never the server's UTC day (which is
 * already tomorrow from 7 or 8 pm), and a date has to exist: JavaScript turns
 * February 30 into March 2, so a pattern check alone lets it through.
 */
const TZ = "America/New_York";

/** The New York day of an instant (now by default), as "YYYY-MM-DD". */
export function nyDay(at: Date | string | number = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: TZ, year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date(at));
}

/** Add days on the calendar itself, so a clock change can't skip or repeat one. */
export function addDays(day: string, n: number): string {
  const d = new Date(`${day}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

/** True for a "YYYY-MM-DD" that names a day that exists. */
export function isRealDate(v: unknown): v is string {
  if (typeof v !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(v)) return false;
  const d = new Date(`${v}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === v;
}
