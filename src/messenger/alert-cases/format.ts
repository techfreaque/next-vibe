import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { toIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import { getDefaultTimezone } from "next-vibe/core/i18n/core/localization-utils";

interface AlertFormats {
  usd: Intl.NumberFormat;
  /** Small differences between two sums. */
  precise: Intl.NumberFormat;
  number: Intl.NumberFormat;
  percent: Intl.NumberFormat;
  time: Intl.DateTimeFormat;
  /** The hour alone, for something of today. */
  clock: Intl.DateTimeFormat;
  /** A UTC day stored as YYYY-MM-DD. */
  day: (value: string) => string;
  duration: (hours: number) => string;
}

export function alertFormats(locale: CountryLanguage): AlertFormats {
  const intl = toIntlLocale(locale);
  const money = (digits: number): Intl.NumberFormat =>
    new Intl.NumberFormat(intl, {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: 2,
      maximumFractionDigits: digits,
    });
  const unit = (name: "minute" | "hour" | "day"): Intl.NumberFormat =>
    new Intl.NumberFormat(intl, {
      style: "unit",
      unit: name,
      unitDisplay: "long",
      maximumFractionDigits: 0,
    });
  const days = new Intl.DateTimeFormat(intl, {
    dateStyle: "medium",
    timeZone: "UTC",
  });
  return {
    usd: money(2),
    precise: money(4),
    number: new Intl.NumberFormat(intl, { maximumFractionDigits: 1 }),
    percent: new Intl.NumberFormat(intl, {
      style: "percent",
      maximumFractionDigits: 1,
    }),
    time: new Intl.DateTimeFormat(intl, {
      dateStyle: "medium",
      timeStyle: "short",
      timeZone: getDefaultTimezone(locale),
    }),
    clock: new Intl.DateTimeFormat(intl, {
      timeStyle: "short",
      timeZone: getDefaultTimezone(locale),
    }),
    day: (value) => days.format(new Date(value)),
    duration: (hours) =>
      hours < 1.5
        ? unit("minute").format(Math.max(1, Math.round(hours * 60)))
        : hours < 48
          ? unit("hour").format(hours)
          : unit("day").format(hours / 24),
  };
}
