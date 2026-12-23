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
