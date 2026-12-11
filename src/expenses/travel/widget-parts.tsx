"use client";

import { formatMoney } from "next-vibe/unified-ui/_shared/format-money";

/** Amount in cents as money in the viewer's locale. */
export function money(
  cents: number,
  currency: string,
  intlLocale: string,
): string {
  return formatMoney(cents / 100, currency, intlLocale);
}

/** "2026-03-10T07:00:00.000Z" -> "2026-03-10 07:00" (wall-clock time). */
export function wallClock(iso: string): string {
  return `${iso.slice(0, 10)} ${iso.slice(11, 16)}`;
}
