"use client";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { DatePicker } from "next-vibe/ui/components/date-picker";
import { Div } from "next-vibe/ui/components/div";
import { Label } from "next-vibe/ui/components/label";
import {
  pickerDateFromUtcDay,
  utcDayFromPickerDate,
} from "next-vibe/unified-ui/widgets/form-fields/date-field/calendar-date";
import { type JSX, useId } from "react";

/** A day to pick; the form keeps it as "2026-12-31", as the tax office writes it. */
export function DayField({
  label,
  value,
  onChange,
  locale,
}: {
  label: string;
  value: string | undefined;
  onChange: (day: string | undefined) => void;
  locale: CountryLanguage;
}): JSX.Element {
  const id = useId();
  return (
    <Div className="flex min-w-0 flex-col gap-1.5">
      <Label htmlFor={id} className="flex min-h-6 items-center">
        {label}
      </Label>
      <DatePicker
        id={id}
        locale={locale}
        value={value ? pickerDateFromUtcDay(new Date(value)) : undefined}
        onChange={(picked) =>
          onChange(utcDayFromPickerDate(picked)?.toISOString().slice(0, 10))
        }
        inputClassName="h-10"
      />
    </Div>
  );
}
