/** A rule as one sentence: "Every 2 weeks on Sunday at 02:17". */

import type { CountryLanguage } from "../../core/i18n/core/config";
import {
  clockParts,
  stableIntlLocale,
} from "../../core/i18n/core/language-utils";
import { dayInTimeZone } from "../../core/utils/time-zone";
import { scopedTranslation } from "../i18n";
import { isMondayToFriday } from "./from-cron";
import {
  dayNumber,
  isIntervalUnit,
  type RepeatDays,
  type RepeatNth,
  type RepeatRule,
  type RepeatUnit,
  WEEKDAYS_FROM_MONDAY,
  WHOLE_DAY,
} from "./rule";

const DAY_MS = 86_400_000;

/** Which form of a word a number takes; languages without "few" repeat it. */
export function countForm(
  count: number,
  locale: CountryLanguage,
): "one" | "few" | "other" {
  if (count === 1) {
    return "one";
  }
  const form = new Intl.PluralRules(stableIntlLocale(locale)).select(count);
  return form === "few" ? "few" : "other";
}

export function weekdayName(weekday: number, locale: CountryLanguage): string {
  // 1970-01-04 was a Sunday.
  return new Intl.DateTimeFormat(stableIntlLocale(locale), {
    weekday: "long",
    timeZone: "UTC",
  }).format((3 + weekday) * DAY_MS);
}

export function monthName(month: number, locale: CountryLanguage): string {
  return new Intl.DateTimeFormat(stableIntlLocale(locale), {
    month: "long",
    timeZone: "UTC",
  }).format(Date.UTC(2000, month, 1));
}

function isFeminine(weekday: number, locale: CountryLanguage): boolean {
  const { t } = scopedTranslation.scopedT(locale);
  return t("cron.repeat.feminineWeekdays").split(",").includes(String(weekday));
}

/** The word before a day, as "on" or "on the". */
export function dayWord(days: RepeatDays, locale: CountryLanguage): string {
  const { t } = scopedTranslation.scopedT(locale);
  if (days.kind === "monthDays") {
    return t("cron.field.onMonthDay");
  }
  if (days.kind === "nth") {
    return isFeminine(days.weekday, locale)
      ? t("cron.field.onNthFeminine")
      : t("cron.field.onNth");
  }
  if (days.kind === "weekdays") {
    // "Monday to Friday" stands alone.
    return isMondayToFriday(days)
      ? ""
      : isFeminine(
            WEEKDAYS_FROM_MONDAY.find((day) => days.weekdays.includes(day)) ??
              1,
            locale,
          )
        ? t("cron.field.onWeekdayFeminine")
        : t("cron.field.onWeekday");
  }
  return t("cron.field.onNth");
}

/** Does the language say "Monday first"? Its own sentence tells. */
export function isWeekdayBeforeNth(locale: CountryLanguage): boolean {
  const { t } = scopedTranslation.scopedT(locale);
  const order = t("cron.repeat.onNth", { nth: "<2>", weekday: "<1>" });
  return order.indexOf("<1>") < order.indexOf("<2>");
}

/** "first", with the ending the weekday asks for. */
export function nthName(
  nth: RepeatNth,
  weekday: number,
  locale: CountryLanguage,
): string {
  const { t } = scopedTranslation.scopedT(locale);
  return isFeminine(weekday, locale)
    ? t(`cron.repeat.nthFeminine.${nth}`)
    : t(`cron.repeat.nth.${nth}`);
}

export function clockName(minute: number, locale: CountryLanguage): string {
  return new Intl.DateTimeFormat(stableIntlLocale(locale), {
    ...clockParts(locale),
    timeZone: "UTC",
  }).format(minute * 60_000);
}

function dayName(day: string, locale: CountryLanguage): string {
  return new Intl.DateTimeFormat(stableIntlLocale(locale), {
    dateStyle: "long",
    timeZone: "UTC",
  }).format(dayNumber(day) * DAY_MS);
}

function listOf(names: readonly string[], locale: CountryLanguage): string {
  return new Intl.ListFormat(stableIntlLocale(locale)).format(names);
}

export function weekdayList(
  weekdays: readonly number[],
  locale: CountryLanguage,
): string {
  return listOf(
    WEEKDAYS_FROM_MONDAY.filter((day) => weekdays.includes(day)).map((day) =>
      weekdayName(day, locale),
    ),
    locale,
  );
}

function daysPhrase(
  days: RepeatDays,
  unit: RepeatUnit,
  start: string,
  locale: CountryLanguage,
): string {
  const { t } = scopedTranslation.scopedT(locale);
  const startDate = new Date(dayNumber(start) * DAY_MS);
  const inMonth = (phrase: string): string =>
    unit === "years"
      ? t("cron.repeat.inMonth", {
          days: phrase,
          month: monthName(startDate.getUTCMonth(), locale),
        })
      : phrase;
  switch (days.kind) {
    case "all":
      return "";
    case "weekdays":
      return isMondayToFriday(days)
        ? t("cron.repeat.mondayToFriday")
        : t("cron.repeat.onWeekdays", {
            days: weekdayList(days.weekdays, locale),
          });
    case "monthDays":
      return unit === "years" && days.days.length === 1
        ? t("cron.repeat.onDate", {
            date: new Intl.DateTimeFormat(stableIntlLocale(locale), {
              month: "long",
              day: "numeric",
              timeZone: "UTC",
            }).format(
              Date.UTC(2000, startDate.getUTCMonth(), days.days[0] ?? 1),
            ),
          })
        : inMonth(
            t(
              days.days.length === 1
                ? "cron.repeat.onDay"
                : "cron.repeat.onDays",
              { days: listOf(days.days.map(String), locale) },
            ),
          );
    case "lastDay":
      return inMonth(t("cron.repeat.onLastDay"));
    case "nth":
      break;
  }
  return inMonth(
    t("cron.repeat.onNth", {
      nth: nthName(days.nth, days.weekday, locale),
      weekday: weekdayName(days.weekday, locale),
    }),
  );
}

/**
 * The zone is named when the reader's is another one, the first day while it
 * lies ahead.
 */
export function describeRule(
  rule: RepeatRule,
  locale: CountryLanguage,
  readerZone: string,
  now = new Date(),
): string {
  const { t } = scopedTranslation.scopedT(locale);
  const { from, to } = rule.window;
  const clock = !isIntervalUnit(rule.unit)
    ? t("cron.repeat.at", {
        times: listOf(
          rule.times.map((time) => clockName(time, locale)),
          locale,
        ),
      })
    : to === WHOLE_DAY.to &&
        (from === WHOLE_DAY.from ||
          (rule.unit === "minutes"
            ? 1440 % rule.every === 0 && from < rule.every
            : 24 % rule.every === 0 && from < 60))
      ? ""
      : t("cron.repeat.between", {
          from: clockName(from, locale),
          to: clockName(to, locale),
        });
  const sentence = [
    t(`cron.repeat.every.${rule.unit}.${countForm(rule.every, locale)}`, {
      count: rule.every,
    }),
    daysPhrase(rule.days, rule.unit, rule.start, locale),
    clock,
    dayNumber(rule.start) > dayNumber(dayInTimeZone(now, rule.timeZone)) + 31
      ? t("cron.repeat.from", { date: dayName(rule.start, locale) })
      : "",
    rule.until
      ? t("cron.repeat.until", { date: dayName(rule.until, locale) })
      : "",
    rule.timeZone === readerZone
      ? ""
      : t("cron.timezone", { timezone: rule.timeZone }),
  ]
    .filter(Boolean)
    .join(t("cron.repeat.join"));
  return sentence.charAt(0).toUpperCase() + sentence.slice(1);
}
