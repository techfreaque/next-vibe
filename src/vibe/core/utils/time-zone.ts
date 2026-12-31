/**
 * Client-reported IANA time zones.
 *
 * Browsers with fingerprinting protection or an unconfigured OS report
 * placeholders such as `Etc/Unknown` that `Intl.DateTimeFormat` itself rejects
 * with a RangeError. A time zone is context, not input worth failing a request
 * over: every reader of a client-supplied zone goes through here and gets a
 * zone `Intl` accepts, UTC otherwise.
 */

export const FALLBACK_TIME_ZONE = "UTC";

/** The browser's zone, so the server writes times like the browser. */
export const TIME_ZONE_COOKIE_NAME = "time_zone";

export function isValidTimeZone(value: string): boolean {
  try {
    Intl.DateTimeFormat("en-US", { timeZone: value }).resolvedOptions();
    return true;
  } catch {
    return false;
  }
}

/** The zone when `Intl` accepts it, UTC for anything else (placeholders, junk). */
export function normalizeTimeZone(value: string | null | undefined): string {
  if (!value) {
    return FALLBACK_TIME_ZONE;
  }
  return isValidTimeZone(value) ? value : FALLBACK_TIME_ZONE;
}

/** The viewer's zone from the runtime, normalized (client side). */
export function getRuntimeTimeZone(): string {
  return normalizeTimeZone(Intl.DateTimeFormat().resolvedOptions().timeZone);
}

function partsIn(date: Date, timeZone: string): Record<string, string> {
  return Object.fromEntries(
    new Intl.DateTimeFormat("en-US", {
      timeZone,
      calendar: "iso8601",
      numberingSystem: "latn",
      hourCycle: "h23",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    })
      .formatToParts(date)
      .map(({ type, value }) => [type, value]),
  );
}

/** The calendar day (YYYY-MM-DD) of a moment in a zone. */
export function dayInTimeZone(date: Date, timeZone: string): string {
  const { year, month, day } = partsIn(date, timeZone);
  return `${year}-${month}-${day}`;
}

/** Day and clock time (YYYY-MM-DD HH:MM:SS) of a moment in a zone. */
export function dateTimeInTimeZone(date: Date, timeZone: string): string {
  const { hour, minute, second } = partsIn(date, timeZone);
  return `${dayInTimeZone(date, timeZone)} ${hour}:${minute}:${second}`;
}

/** The first moment of a calendar day (YYYY-MM-DD) in a zone. */
export function startOfDayInTimeZone(day: string, timeZone: string): Date {
  const midnight = Date.parse(`${day}T00:00:00Z`);
  // No zone is further than 14 hours from UTC, and clocks change by the
  // quarter hour, so the first quarter that reads this day is its start.
  const quarter = 15 * 60_000;
  let low = midnight - 15 * 3_600_000;
  let high = midnight + 15 * 3_600_000;
  while (high - low > quarter) {
    const middle = low + Math.floor((high - low) / quarter / 2) * quarter;
    if (dayInTimeZone(new Date(middle), timeZone) < day) {
      low = middle;
    } else {
      high = middle;
    }
  }
  return new Date(high);
}

/** The calendar day before this one (YYYY-MM-DD). */
export function previousDay(day: string): string {
  return new Date(Date.parse(`${day}T00:00:00Z`) - 86_400_000)
    .toISOString()
    .slice(0, 10);
}

/** The calendar day after this one (YYYY-MM-DD). */
export function nextDay(day: string): string {
  return new Date(Date.parse(`${day}T00:00:00Z`) + 86_400_000)
    .toISOString()
    .slice(0, 10);
}
