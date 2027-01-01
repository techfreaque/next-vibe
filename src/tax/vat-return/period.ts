/** VAT return periods: "2026-10" (month) "2026-Q4" (quarter) or "2026" (year). */

export const VAT_PERIOD_PATTERN = /^(\d{4})(?:-(0[1-9]|1[0-2]|Q[1-4]))?$/;

export interface VatPeriod {
  start: Date;
  /** Exclusive end. */
  end: Date;
  kv: { year: number; month?: number; quarter?: number };
  annual?: boolean;
}

export function parseVatPeriod(value: string): VatPeriod | null {
  const match = VAT_PERIOD_PATTERN.exec(value);
  if (!match?.[1]) {
    return null;
  }
  const year = Number(match[1]);
  if (!match[2]) {
    return {
      start: new Date(Date.UTC(year, 0, 1)),
      end: new Date(Date.UTC(year + 1, 0, 1)),
      kv: { year },
      annual: true,
    };
  }
  if (match[2].startsWith("Q")) {
    const quarter = Number(match[2].slice(1));
    return {
      start: new Date(Date.UTC(year, (quarter - 1) * 3, 1)),
      end: new Date(Date.UTC(year, quarter * 3, 1)),
      kv: { year, quarter },
    };
  }
  const month = Number(match[2]);
  return {
    start: new Date(Date.UTC(year, month - 1, 1)),
    end: new Date(Date.UTC(year, month, 1)),
    kv: { year, month },
  };
}

/** First and last day of a filing period. */
export function vatPeriodDays(
  value: string,
): { from: string; to: string } | undefined {
  const period = parseVatPeriod(value);
  if (!period) {
    return undefined;
  }
  const last = new Date(period.end);
  last.setUTCDate(last.getUTCDate() - 1);
  return {
    from: period.start.toISOString().slice(0, 10),
    to: last.toISOString().slice(0, 10),
  };
}

/** Find a filing period that covers exactly these inclusive report dates. */
export function exactVatPeriod(
  from: string,
  through: string,
): string | undefined {
  const year = from.slice(0, 4);
  const month = Number(from.slice(5, 7));
  const quarter = Math.ceil(month / 3);
  return [from.slice(0, 7), `${year}-Q${quarter}`, year].find((candidate) => {
    const days = vatPeriodDays(candidate);
    return days?.from === from && days.to === through;
  });
}

/** Previous calendar month, the usual period to file on the 25th. */
export function defaultVatPeriod(today: Date): string {
  const previous = new Date(
    Date.UTC(today.getUTCFullYear(), today.getUTCMonth() - 1, 1),
  );
  return `${previous.getUTCFullYear()}-${String(previous.getUTCMonth() + 1).padStart(2, "0")}`;
}

/** Recent months and quarters for the period picker, newest first. */
export function recentVatPeriods(
  today: Date,
  months = 15,
  includeAnnual = false,
): string[] {
  const periods: string[] = [];
  for (let offset = 0; offset < months; offset += 1) {
    const day = new Date(
      Date.UTC(today.getUTCFullYear(), today.getUTCMonth() - offset, 1),
    );
    periods.push(
      `${day.getUTCFullYear()}-${String(day.getUTCMonth() + 1).padStart(2, "0")}`,
    );
    const year = String(day.getUTCFullYear());
    if (includeAnnual && !periods.includes(year)) {
      periods.push(year);
    }
    if (day.getUTCMonth() % 3 === 2 || offset === 0) {
      const quarter = Math.floor(day.getUTCMonth() / 3) + 1;
      const key = `${day.getUTCFullYear()}-Q${quarter}`;
      if (!periods.includes(key)) {
        periods.push(key);
      }
    }
  }
  return periods;
}
