"use client";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { Div } from "next-vibe/ui/components/div";
import { Label } from "next-vibe/ui/components/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "next-vibe/ui/components/select";
import { formatDocMonth } from "next-vibe/unified-ui/_shared/format-money";
import { type JSX, useId, useState } from "react";

const NONE = "none";

/** "2026-11" as "November 2026", "2026-Q4" as "Q4 2026", a year as it is. */
export function taxPeriodName(period: string, locale: CountryLanguage): string {
  const quarter = /^(\d{4})-(Q[1-4])$/u.exec(period);
  return quarter
    ? `${quarter[2]} ${quarter[1]}`
    : formatDocMonth(period, locale);
}

/** The last 18 months, 6 quarters and 3 years, newest first. */
export function recentTaxPeriods(today: Date): string[] {
  const year = today.getUTCFullYear();
  const month = today.getUTCMonth();
  const periods: string[] = [];
  for (let back = 0; back < 18; back += 1) {
    periods.push(
      new Date(Date.UTC(year, month - back, 1)).toISOString().slice(0, 7),
    );
  }
  for (let back = 0; back < 6; back += 1) {
    const start = new Date(
      Date.UTC(year, (Math.floor(month / 3) - back) * 3, 1),
    );
    periods.push(
      `${start.getUTCFullYear()}-Q${Math.floor(start.getUTCMonth() / 3) + 1}`,
    );
  }
  for (let back = 0; back < 3; back += 1) {
    periods.push(String(year - back));
  }
  return periods;
}

/** Month, quarter or year by name; the value stays "2026-11" or "2026-Q4". */
export function TaxPeriodSelect({
  value,
  onChange,
  label,
  emptyLabel,
  locale,
}: {
  value: string | null | undefined;
  onChange: (period: string | undefined) => void;
  label: string;
  emptyLabel: string;
  locale: CountryLanguage;
}): JSX.Element {
  const id = useId();
  const [recent] = useState(() => recentTaxPeriods(new Date()));
  const periods =
    value && !recent.includes(value) ? [value, ...recent] : recent;
  return (
    <TextChoice
      id={id}
      label={label}
      value={value ?? undefined}
      emptyLabel={emptyLabel}
      options={periods.map((period) => ({
        value: period,
        label: taxPeriodName(period, locale),
      }))}
      onChange={onChange}
    />
  );
}

/** A labelled list whose first entry means "nothing chosen". */
export function TextChoice({
  id,
  label,
  value,
  emptyLabel,
  options,
  onChange,
}: {
  id: string;
  label: string;
  value: string | undefined;
  emptyLabel: string;
  options: readonly { value: string; label: string }[];
  onChange: (value: string | undefined) => void;
}): JSX.Element {
  return (
    <Div className="flex min-w-0 flex-col gap-1.5">
      <Label htmlFor={id}>{label}</Label>
      <Select
        value={value ?? NONE}
        onValueChange={(next) => onChange(next === NONE ? undefined : next)}
      >
        <SelectTrigger id={id} aria-label={label} className="h-10 min-w-48">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value={NONE}>{emptyLabel}</SelectItem>
          {options.map((option) => (
            <SelectItem key={option.value} value={option.value}>
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </Div>
  );
}
