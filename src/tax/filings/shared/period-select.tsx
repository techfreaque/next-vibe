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
import { type JSX, useId, useState } from "react";

import { recentTaxPeriods, taxPeriodName } from "./period-name";

const NONE = "none";

/** Month, quarter or year by name; the value stays "2026-11" or "2026-Q4". */
export function TaxPeriodSelect({
  value,
  onChange,
  label,
  emptyLabel,
  locale,
  only,
}: {
  value: string | null | undefined;
  onChange: (period: string | undefined) => void;
  label: string;
  emptyLabel: string;
  locale: CountryLanguage;
  /** For returns that exist only per month or only per quarter. */
  only?: "month" | "quarter";
}): JSX.Element {
  const id = useId();
  const [all] = useState(() => recentTaxPeriods(new Date()));
  const recent = only
    ? all.filter(
        (period) =>
          period.includes("Q") === (only === "quarter") && period.length > 4,
      )
    : all;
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
      <Label htmlFor={id} className="flex min-h-6 items-center">
        {label}
      </Label>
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
