"use client";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { stableIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import { Div } from "next-vibe/ui/components/div";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "next-vibe/ui/components/select";
import { type JSX, useState } from "react";

import { scopedTranslation } from "../i18n";
import { isoMonthParts, monthYears } from "./iso-month";

const MONTHS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((month) =>
  String(month).padStart(2, "0"),
);

/** Month and year by name; the value stays "YYYY-MM". */
export function MonthInput({
  value,
  onChange,
  locale,
  label,
  disabled,
}: {
  value: string | null | undefined;
  onChange: (month: string) => void;
  locale: CountryLanguage;
  label?: string;
  disabled?: boolean;
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  const { month, year } = isoMonthParts(value);
  const [currentYear] = useState(() => new Date().getFullYear());
  const names = new Intl.DateTimeFormat(stableIntlLocale(locale), {
    month: "long",
    timeZone: "UTC",
  });
  const prefix = label ? `${label}: ` : "";
  return (
    <Div className="grid grid-cols-2 gap-2">
      <Select
        value={month}
        disabled={disabled}
        onValueChange={(next) => onChange(`${year || currentYear}-${next}`)}
      >
        <SelectTrigger aria-label={`${prefix}${t("month")}`} className="h-10">
          <SelectValue placeholder={t("month")} />
        </SelectTrigger>
        <SelectContent>
          {MONTHS.map((entry) => (
            <SelectItem key={entry} value={entry}>
              {names.format(Date.UTC(2026, Number(entry) - 1, 1))}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <Select
        value={year}
        disabled={disabled}
        onValueChange={(next) => onChange(`${next}-${month || "01"}`)}
      >
        <SelectTrigger aria-label={`${prefix}${t("year")}`} className="h-10">
          <SelectValue placeholder={t("year")} />
        </SelectTrigger>
        <SelectContent>
          {monthYears(currentYear, year).map((entry) => (
            <SelectItem key={entry} value={entry}>
              {entry}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </Div>
  );
}
