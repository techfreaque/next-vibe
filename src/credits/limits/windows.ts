import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { toIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import {
  dayInTimeZone,
  nextDay,
  startOfDayInTimeZone,
} from "next-vibe/core/utils/time-zone";

import { LimitWindow, type LimitWindowKey } from "./enum";

function dayOf(date: Date): string {
  return date.toISOString().slice(0, 10);
}

/**
 * The period of a limit that holds `now`: a day from 00:00, a week from
 * Monday 00:00, a month from the 1st 00:00, in the installation's time zone.
 */
export function limitPeriod(
  window: LimitWindowKey,
  now: Date,
  timeZone: string,
): { startsAt: Date; resetsAt: Date } {
  const today = dayInTimeZone(now, timeZone);
  const first = new Date(`${today}T00:00:00Z`);
  const next = new Date(first);
  if (window === LimitWindow.WEEK) {
    first.setUTCDate(first.getUTCDate() - ((first.getUTCDay() + 6) % 7));
    next.setTime(first.getTime());
    next.setUTCDate(next.getUTCDate() + 7);
  } else if (window === LimitWindow.MONTH) {
    first.setUTCDate(1);
    next.setUTCMonth(next.getUTCMonth() + 1, 1);
  } else {
    return {
      startsAt: startOfDayInTimeZone(today, timeZone),
      resetsAt: startOfDayInTimeZone(nextDay(today), timeZone),
    };
  }
  return {
    startsAt: startOfDayInTimeZone(dayOf(first), timeZone),
    resetsAt: startOfDayInTimeZone(dayOf(next), timeZone),
  };
}

/** "Thu, 31 Dec, 00:00 (Europe/Berlin)": the zone is the installation's. */
export function formatReset(
  at: Date,
  timeZone: string,
  locale: CountryLanguage,
): string {
  const time = new Intl.DateTimeFormat(toIntlLocale(locale), {
    weekday: "short",
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
    timeZone,
  }).format(at);
  return `${time} (${timeZone})`;
}
