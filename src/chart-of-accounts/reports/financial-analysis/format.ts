export type MetricDisplayKind = "ratio" | "percent" | "currency" | "days";

export function formatNumberLocale(
  value: number,
  locale: string,
  digits = 2,
): string {
  return new Intl.NumberFormat(locale.replace(/-GLOBAL$/u, ""), {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  }).format(value);
}

export function formatMetricValue(
  value: number | null,
  kind: MetricDisplayKind,
  locale: string,
  formatAmount: (amount: number) => string,
  naLabel: string,
  formatRatio: (formatted: string) => string,
  formatDays: (formatted: string) => string,
): string {
  if (value === null || !Number.isFinite(value)) {
    return naLabel;
  }
  switch (kind) {
    case "currency":
      return formatAmount(value);
    case "percent":
      return `${formatNumberLocale(value * 100, locale, 1)}%`;
    case "ratio":
      return formatRatio(formatNumberLocale(value, locale, 2));
    case "days":
      return formatDays(formatNumberLocale(value, locale, 1));
    default: {
      const exhaustive: never = kind;
      return exhaustive;
    }
  }
}

export function formatDeltaValue(
  delta: number | null,
  kind: MetricDisplayKind,
  locale: string,
  formatAmount: (amount: number) => string,
  naLabel: string,
  formatDays: (formatted: string) => string,
): string {
  if (delta === null || !Number.isFinite(delta)) {
    return naLabel;
  }
  const sign = delta > 0 ? "+" : "";
  switch (kind) {
    case "currency":
      return `${delta > 0 ? "+" : ""}${formatAmount(delta)}`;
    case "percent":
      return `${sign}${formatNumberLocale(delta * 100, locale, 1)} pp`;
    case "ratio":
      return `${sign}${formatNumberLocale(delta, locale, 2)}x`;
    case "days":
      return `${sign}${formatDays(formatNumberLocale(delta, locale, 1))}`;
    default: {
      const exhaustive: never = kind;
      return exhaustive;
    }
  }
}
