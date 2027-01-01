"use client";

import { de } from "date-fns/locale/de";
import { enGB } from "date-fns/locale/en-GB";
import { enUS } from "date-fns/locale/en-US";
import { es } from "date-fns/locale/es";
import { fr } from "date-fns/locale/fr";
import { hi } from "date-fns/locale/hi";
import { id } from "date-fns/locale/id";
import { it } from "date-fns/locale/it";
import { pl } from "date-fns/locale/pl";
import { pt } from "date-fns/locale/pt";
import { ptBR } from "date-fns/locale/pt-BR";
import { sk } from "date-fns/locale/sk";
import { Button } from "next-vibe/ui/components/button";
import { Calendar } from "next-vibe/ui/components/calendar";
import { Div } from "next-vibe/ui/components/div";
import { SectionGroup } from "next-vibe/ui/components/section-group";
import { P } from "next-vibe/ui/components/typography";
import { type JSX, type ReactNode, useState } from "react";

import type { CountryLanguage } from "../../../core/i18n/core/config";
import {
  getLanguageFromLocale,
  toIntlLocale,
} from "../../../core/i18n/core/language-utils";
import type { SenseTableRow } from "../../../dataflow/views/table/schema";
import { scopedTranslation } from "./i18n";

const calendarLocales = { en: enUS, de, es, fr, hi, id, it, pl, pt, sk };

function monthLocale(locale: CountryLanguage): typeof enUS {
  const language = getLanguageFromLocale(locale);
  const country = new Intl.Locale(toIntlLocale(locale)).region;
  if (language === "en" && (country === "GB" || country === "IE")) {
    return enGB;
  }
  if (language === "pt" && country === "BR") {
    return ptBR;
  }
  return calendarLocales[language];
}

function dateKey(date: Date): string {
  return date.toISOString().slice(0, 10);
}

function fromDateKey(date: string): Date {
  return new Date(`${date}T00:00:00.000Z`);
}

const calendarClassNames = {
  months: "w-full",
  month: "w-full space-y-2",
  month_caption: "flex min-h-11 items-center justify-center px-16 text-center",
  caption_label: "text-sm font-semibold [overflow-wrap:anywhere]",
  nav: "pointer-events-none absolute inset-x-0 top-0 flex justify-between",
  button_previous:
    "pointer-events-auto grid size-11 place-items-center rounded-md border hover:bg-muted focus-visible:outline-2 focus-visible:outline-ring aria-disabled:opacity-40",
  button_next:
    "pointer-events-auto grid size-11 place-items-center rounded-md border hover:bg-muted focus-visible:outline-2 focus-visible:outline-ring aria-disabled:opacity-40",
  month_grid: "w-full table-fixed border-separate border-spacing-0.5",
  weekdays: "text-center",
  weekday: "text-[0.7rem] font-medium text-muted-foreground",
  week: "",
  day: "p-0 text-center",
  day_button:
    "grid h-10 w-full place-items-center rounded-md border border-transparent text-sm tabular-nums focus-visible:outline-2 focus-visible:outline-ring disabled:cursor-default",
  selected:
    "[&_button]:border-primary [&_button]:bg-primary [&_button]:font-semibold [&_button]:text-primary-foreground",
  today: "",
  disabled: "[&_button]:text-muted-foreground/60",
};

export function ResourceCalendar({
  rows,
  day,
  endDay,
  overviewRange,
  render,
  locale,
  partial,
}: {
  rows: readonly SenseTableRow[];
  day: (key: string) => string | undefined;
  endDay?: (key: string) => string | undefined;
  overviewRange?: { start: string; end: string };
  render: (rows: readonly SenseTableRow[], cards?: boolean) => ReactNode;
  locale: CountryLanguage;
  partial: boolean;
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  const intlLocale = toIntlLocale(locale);
  const fullDate = new Intl.DateTimeFormat(intlLocale, {
    dateStyle: "full",
    timeZone: "UTC",
    calendar: "gregory",
  });
  const monthLabel = new Intl.DateTimeFormat(intlLocale, {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
    calendar: "gregory",
  });
  const weekday = new Intl.DateTimeFormat(intlLocale, {
    weekday: "short",
    timeZone: "UTC",
    calendar: "gregory",
  });
  const fullWeekday = new Intl.DateTimeFormat(intlLocale, {
    weekday: "long",
    timeZone: "UTC",
    calendar: "gregory",
  });
  const number = new Intl.NumberFormat(intlLocale);
  const [selection, setSelection] = useState<{
    month?: string;
    day?: string;
    all?: boolean;
  }>({});
  const dates = Map.groupBy(rows, ({ key }) => day(key));
  const dated = [...dates.keys()]
    .filter((date) => date !== undefined)
    .toSorted();
  const intervals = endDay
    ? rows.flatMap((row) => {
        const start = day(row.key);
        const end = endDay(row.key);
        return start && end && end > start ? [{ start, end, row }] : [];
      })
    : [];
  function rowsOn(date: string): readonly SenseTableRow[] {
    const starting = dates.get(date) ?? [];
    return intervals.length === 0
      ? starting
      : [
          ...starting,
          ...intervals
            .filter(({ start, end }) => start < date && date <= end)
            .map(({ row }) => row),
        ];
  }
  const firstMonth = dated[0]?.slice(0, 7);
  const lastDay = intervals.reduce(
    (latest, { end }) => (end > latest ? end : latest),
    dated.at(-1) ?? "",
  );
  const lastMonth = lastDay ? lastDay.slice(0, 7) : undefined;
  const [today] = useState(() => dateKey(new Date()));
  const currentMonth = today.slice(0, 7);
  const initialMonth =
    firstMonth && lastMonth && currentMonth >= firstMonth
      ? currentMonth <= lastMonth
        ? currentMonth
        : lastMonth
      : firstMonth;
  const month =
    selection.month &&
    firstMonth &&
    lastMonth &&
    selection.month >= firstMonth &&
    selection.month <= lastMonth
      ? selection.month
      : initialMonth;
  const daysInMonth: string[] = [];
  if (month) {
    const [year, monthNumber] = month.split("-").map(Number);
    const length = new Date(Date.UTC(year, monthNumber, 0)).getUTCDate();
    for (let index = 1; index <= length; index++) {
      const date = `${month}-${String(index).padStart(2, "0")}`;
      if (rowsOn(date).length > 0) {
        daysInMonth.push(date);
      }
    }
  }
  const initialDay =
    selection.month && selection.month === month
      ? daysInMonth[0]
      : (daysInMonth.find((date) => date >= today) ?? daysInMonth.at(-1));
  const selectedDay =
    !(selection.all ?? Boolean(overviewRange)) && month
      ? selection.day?.startsWith(month) && rowsOn(selection.day).length > 0
        ? selection.day
        : initialDay
      : undefined;
  const overviewDates: string[] = [];
  if (overviewRange) {
    const start = fromDateKey(overviewRange.start).getTime();
    const end = fromDateKey(overviewRange.end).getTime();
    const days = Math.min(7, Math.floor((end - start) / 86_400_000) + 1);
    for (let offset = 0; offset < days; offset++) {
      const key = dateKey(new Date(start + offset * 86_400_000));
      if (rowsOn(key).length > 0) {
        overviewDates.push(key);
      }
    }
  }
  const visibleDates =
    (selection.all ?? Boolean(overviewRange))
      ? overviewRange
        ? overviewDates
        : dated
      : selectedDay
        ? [selectedDay]
        : [];
  const undated = dates.get(undefined);

  return (
    <Div className="flex min-w-0 flex-col gap-3">
      {partial && (
        <P className="text-sm text-muted-foreground">{t("datesOnPage")}</P>
      )}
      <Div
        className={
          month
            ? "grid min-w-0 items-start gap-3 @2xl:grid-cols-[minmax(17rem,24rem)_minmax(0,1fr)]"
            : "min-w-0"
        }
      >
        {month && firstMonth && lastMonth && (
          <Div className="min-w-0 rounded-lg border bg-card p-2.5">
            <Calendar
              className="relative w-full p-0"
              classNames={calendarClassNames}
              mode="single"
              showOutsideDays={false}
              selected={selectedDay ? fromDateKey(selectedDay) : undefined}
              onSelect={(date) => {
                if (date) {
                  const active = dateKey(date);
                  setSelection({
                    month: active.slice(0, 7),
                    day: active,
                    all: false,
                  });
                }
              }}
              disabled={(date) => rowsOn(dateKey(date)).length === 0}
              monthOptions={{
                month: fromDateKey(`${month}-01`),
                onMonthChange: (date) =>
                  setSelection({ month: dateKey(date).slice(0, 7) }),
                startMonth: fromDateKey(`${firstMonth}-01`),
                endMonth: fromDateKey(`${lastMonth}-01`),
                timeZone: "UTC",
                locale: monthLocale(locale),
                formatters: {
                  formatCaption: (date) => monthLabel.format(date),
                  formatWeekdayName: (date) => weekday.format(date),
                  formatDay: (date) => number.format(date.getUTCDate()),
                },
                labels: {
                  labelPrevious: () => t("previousMonth"),
                  labelNext: () => t("nextMonth"),
                  labelNav: () => t("calendarView"),
                  labelGrid: (date) => monthLabel.format(date),
                  labelWeekday: (date) => fullWeekday.format(date),
                  labelDayButton: (date) => {
                    const entries = rowsOn(dateKey(date));
                    return entries.length
                      ? `${fullDate.format(date)}. ${t("recordTotal", { count: number.format(entries.length) })}`
                      : fullDate.format(date);
                  },
                },
                modifiers: {
                  hasRecords: (date) => rowsOn(dateKey(date)).length > 0,
                },
                modifiersClassNames: {
                  hasRecords:
                    "[&:not([data-selected])_button]:border-chart-1 [&:not([data-selected])_button]:bg-chart-1/15 [&_button]:font-semibold",
                },
              }}
            />
            <Button
              type="button"
              size="sm"
              variant={
                (selection.all ?? Boolean(overviewRange))
                  ? "secondary"
                  : "ghost"
              }
              aria-pressed={selection.all ?? Boolean(overviewRange)}
              className="mt-1 min-h-11"
              onClick={() =>
                setSelection((previous) => ({
                  ...previous,
                  all: !(previous.all ?? Boolean(overviewRange)),
                }))
              }
            >
              {t("allDates")}
            </Button>
          </Div>
        )}
        <Div className="@container flex min-w-0 flex-col gap-3">
          {month && !visibleDates.length && (
            <Div
              aria-live="polite"
              aria-atomic="true"
              className="rounded-lg border bg-card p-4 text-sm text-muted-foreground"
            >
              {t("emptyMonth")}
            </Div>
          )}
          {visibleDates.map((date) => (
            <SectionGroup key={date} title={fullDate.format(fromDateKey(date))}>
              {render(
                selection.all && !overviewRange
                  ? (dates.get(date) ?? [])
                  : rowsOn(date),
                true,
              )}
            </SectionGroup>
          ))}
          {undated && (
            <SectionGroup title={t("undated")}>
              {render(undated, true)}
            </SectionGroup>
          )}
        </Div>
      </Div>
    </Div>
  );
}
