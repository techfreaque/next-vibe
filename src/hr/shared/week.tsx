"use client";

/** The controls of a week view: pick the week, and one of its seven days. */

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { stableIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import { Button } from "next-vibe/ui/components/button";
import { DatePicker } from "next-vibe/ui/components/date-picker";
import { Div } from "next-vibe/ui/components/div";
import { ChevronLeft } from "next-vibe/ui/components/icons/ChevronLeft";
import { ChevronRight } from "next-vibe/ui/components/icons/ChevronRight";
import { Label } from "next-vibe/ui/components/label";
import { Span } from "next-vibe/ui/components/span";
import { cn } from "next-vibe/unified-ui/_shared/cn";
import { useWidgetLocale } from "next-vibe/unified-ui/_shared/use-widget-context";
import { type JSX, useId } from "react";

import { formatAccountingDateInput } from "@/chart-of-accounts/shared/calendar-date";

import { scopedTranslation } from "../i18n";
import { pickerDay } from "./widget-parts";
import { addDays } from "./work-calendar";

export function weekdayFormat(locale: CountryLanguage): Intl.DateTimeFormat {
  return new Intl.DateTimeFormat(stableIntlLocale(locale), {
    weekday: "short",
    timeZone: "UTC",
  });
}

/** One week back or ahead, a date to jump to, and today. */
export function WeekNav({
  selected,
  onChoose,
}: {
  selected: string | undefined;
  /** Undefined: today. */
  onChoose: (day: string | undefined) => void;
}): JSX.Element {
  const locale = useWidgetLocale();
  const { t } = scopedTranslation.scopedT(locale);
  const dateId = useId();
  return (
    <Div className="min-w-0">
      <Label htmlFor={dateId}>{t("team.day.label")}</Label>
      <Div className="mt-1.5 flex gap-2">
        <Button
          type="button"
          variant="outline"
          size="icon"
          aria-label={t("team.previousWeek")}
          disabled={!selected}
          onClick={() => selected && onChoose(addDays(selected, -7))}
        >
          <ChevronLeft className="h-4 w-4" />
        </Button>
        <Div className="min-w-0 flex-1">
          <DatePicker
            id={dateId}
            locale={locale}
            value={selected ? pickerDay(selected) : undefined}
            onChange={(picked) => onChoose(formatAccountingDateInput(picked))}
          />
        </Div>
        <Button
          type="button"
          variant="outline"
          size="icon"
          aria-label={t("team.nextWeek")}
          disabled={!selected}
          onClick={() => selected && onChoose(addDays(selected, 7))}
        >
          <ChevronRight className="h-4 w-4" />
        </Button>
        <Button
          type="button"
          variant="outline"
          onClick={() => onChoose(undefined)}
        >
          {t("team.today")}
        </Button>
      </Div>
    </Div>
  );
}

/** The seven days to choose from, each with a count below. */
export function WeekStrip({
  week,
  selected,
  onSelect,
  count,
  describe,
}: {
  week: readonly string[];
  selected: string;
  onSelect: (day: string) => void;
  count: (day: string) => string;
  /** What the button says to a screen reader. */
  describe: (day: string) => string;
}): JSX.Element {
  const locale = useWidgetLocale();
  const weekday = weekdayFormat(locale);
  return (
    <Div className="grid grid-cols-7 gap-1 @lg:gap-2">
      {week.map((date) => (
        <Button
          key={date}
          type="button"
          variant="outline"
          aria-pressed={date === selected}
          aria-label={describe(date)}
          onClick={() => onSelect(date)}
          className={cn(
            "h-auto min-w-0 flex-col gap-0.5 px-1 py-2 font-normal",
            date === selected && "border-primary bg-primary/10",
          )}
        >
          <Span className="text-[0.6875rem] @lg:text-xs text-muted-foreground">
            {weekday.format(new Date(date))}
          </Span>
          <Span className="font-semibold tabular-nums">
            {Number(date.slice(8))}
          </Span>
          <Span className="text-xs tabular-nums">{count(date)}</Span>
        </Button>
      ))}
    </Div>
  );
}
