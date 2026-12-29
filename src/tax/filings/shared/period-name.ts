import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { formatDocMonth } from "next-vibe/unified-ui/_shared/format-money";

/** "2026-11" as "November 2026", "2026-Q4" as "Q4 2026", a year as it is. */
export function taxPeriodName(period: string, locale: CountryLanguage): string {
  const quarter = /^(\d{4})-(Q[1-4])$/u.exec(period);
  return quarter
    ? `${quarter[2]} ${quarter[1]}`
    : formatDocMonth(period, locale);
}

/** The last 18 months, 6 quarters and 3 years, newest first. */
export function recentTaxPeriods(today: Date): string[] {
  const year = today.getUTCFullYear();
  const month = today.getUTCMonth();
  const periods: string[] = [];
  for (let back = 0; back < 18; back += 1) {
    periods.push(
      new Date(Date.UTC(year, month - back, 1)).toISOString().slice(0, 7),
    );
  }
  for (let back = 0; back < 6; back += 1) {
    const start = new Date(
      Date.UTC(year, (Math.floor(month / 3) - back) * 3, 1),
    );
    periods.push(
      `${start.getUTCFullYear()}-Q${Math.floor(start.getUTCMonth() / 3) + 1}`,
    );
  }
  for (let back = 0; back < 3; back += 1) {
    periods.push(String(year - back));
  }
  return periods;
}
