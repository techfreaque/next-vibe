"use client";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { Button } from "next-vibe/ui/components/button";
import { DatePicker } from "next-vibe/ui/components/date-picker";
import { Div } from "next-vibe/ui/components/div";
import { Plus } from "next-vibe/ui/components/icons/Plus";
import { X } from "next-vibe/ui/components/icons/X";
import { Label } from "next-vibe/ui/components/label";
import { P } from "next-vibe/ui/components/typography";
import { formatDocDate } from "next-vibe/unified-ui/_shared/format-money";
import { AdminFormSection } from "next-vibe/unified-ui/widgets/containers/admin-form/widget";
import { type JSX, useId, useState } from "react";

import { formatAccountingDateInput } from "@/chart-of-accounts/shared/calendar-date";

import { type WorkWeekdayCode, WorkWeekdayDB } from "../enum";
import { scopedTranslation } from "../i18n";
import { DEFAULT_WORK_WEEK } from "../shared/work-calendar";

type ScheduleT = ReturnType<typeof scopedTranslation.scopedT>["t"];

function WorkCalendarDates({
  field,
  dates,
  onChange,
  oppositeDates,
  locale,
  t,
}: {
  field: "extraWorkDays" | "daysOff";
  dates: readonly string[];
  oppositeDates: readonly string[];
  onChange: (dates: string[]) => void;
  locale: CountryLanguage;
  t: ScheduleT;
}): JSX.Element {
  const [picked, setPicked] = useState<Date>();
  const inputId = useId();
  const day = formatAccountingDateInput(picked);
  const conflict = day !== undefined && oppositeDates.includes(day);
  const label = t(`fields.${field}.label`);
  return (
    <Div className="flex min-w-0 flex-col gap-2">
      <Label htmlFor={inputId}>{label}</Label>
      <P className="text-sm text-muted-foreground">
        {t(`fields.${field}.description`)}
      </P>
      <Div className="flex min-w-0 items-center gap-2">
        <DatePicker
          id={inputId}
          value={picked}
          onChange={setPicked}
          locale={locale}
        />
        <Button
          type="button"
          variant="outline"
          size="icon"
          aria-label={t("widget.addCalendarDate", { label })}
          disabled={!day || conflict || dates.includes(day)}
          onClick={() => {
            if (day) {
              onChange([...dates, day].toSorted());
              setPicked(undefined);
            }
          }}
        >
          <Plus aria-hidden="true" className="size-4" />
        </Button>
      </Div>
      {conflict && (
        <P role="alert" className="text-sm text-destructive">
          {t("errors.workCalendarOverlap")}
        </P>
      )}
      {dates.map((date) => (
        <Div
          key={date}
          className="flex items-center justify-between gap-2 rounded-md border px-3 py-1"
        >
          <P className="text-sm">{formatDocDate(date, locale)}</P>
          <Button
            type="button"
            size="icon"
            variant="ghost"
            aria-label={t("widget.removeCalendarDate", {
              date: formatDocDate(date, locale),
            })}
            onClick={() => onChange(dates.filter((value) => value !== date))}
          >
            <X aria-hidden="true" className="size-4" />
          </Button>
        </Div>
      ))}
    </Div>
  );
}

export function EmployeeWorkCalendarFields({
  workWeek = DEFAULT_WORK_WEEK,
  extraWorkDays = [],
  daysOff = [],
  onWorkWeekChange,
  onExtraWorkDaysChange,
  onDaysOffChange,
  locale,
}: {
  workWeek?: readonly WorkWeekdayCode[];
  extraWorkDays?: readonly string[];
  daysOff?: readonly string[];
  onWorkWeekChange: (days: WorkWeekdayCode[]) => void;
  onExtraWorkDaysChange: (dates: string[]) => void;
  onDaysOffChange: (dates: string[]) => void;
  locale: CountryLanguage;
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  return (
    <AdminFormSection title={t("widget.sectionWorkCalendar")} columns={2}>
      <Div className="@lg:col-span-2 flex flex-col gap-2">
        <P className="text-sm font-medium">{t("fields.workWeek.label")}</P>
        <P className="text-sm text-muted-foreground">
          {t("fields.workWeek.description")}
        </P>
        <Div className="flex flex-wrap gap-2">
          {WorkWeekdayDB.map((day) => {
            const selected = workWeek.includes(day);
            return (
              <Button
                key={day}
                type="button"
                variant={selected ? "default" : "outline"}
                size="sm"
                aria-pressed={selected}
                onClick={() =>
                  onWorkWeekChange(
                    WorkWeekdayDB.filter((value) =>
                      value === day ? !selected : workWeek.includes(value),
                    ),
                  )
                }
              >
                {t(day)}
              </Button>
            );
          })}
        </Div>
      </Div>
      <WorkCalendarDates
        field="extraWorkDays"
        dates={extraWorkDays}
        oppositeDates={daysOff}
        onChange={onExtraWorkDaysChange}
        locale={locale}
        t={t}
      />
      <WorkCalendarDates
        field="daysOff"
        dates={daysOff}
        oppositeDates={extraWorkDays}
        onChange={onDaysOffChange}
        locale={locale}
        t={t}
      />
    </AdminFormSection>
  );
}
