"use client";

import { DetailField, DetailGrid } from "next-vibe/ui/components/detail-grid";
import { RecordTable } from "next-vibe/ui/components/record-table";
import type { JSX } from "react";

import { money } from "../../shared/format";

interface Day {
  day: string;
  hours: number;
  allowanceCents: number;
  mealCutCents: number;
  amountCents: number;
}

/** Daily allowance per travel day: hours, allowance, meal cut, amount. */
export function PerDiemDayTable({
  days,
  currency,
  intlLocale,
  labels,
}: {
  days: readonly Day[];
  currency: string;
  intlLocale: string;
  labels: {
    title: string;
    day: string;
    hours: string;
    allowance: string;
    mealCut: string;
    amount: string;
  };
}): JSX.Element {
  return (
    <RecordTable
      label={labels.title}
      compact={
        <DetailGrid columns={2}>
          {days.map((day) => (
            <DetailField
              key={day.day}
              label={`${day.day} (${day.hours} h)`}
              value={money(day.amountCents, currency, intlLocale)}
            />
          ))}
        </DetailGrid>
      }
      columns={[
        { id: "day", label: labels.day },
        { id: "hours", label: labels.hours, numeric: true },
        { id: "allowance", label: labels.allowance, numeric: true },
        { id: "mealCut", label: labels.mealCut, numeric: true },
        { id: "amount", label: labels.amount, numeric: true },
      ]}
      rows={days.map((day) => ({
        id: day.day,
        cells: {
          day: day.day,
          hours: String(day.hours),
          allowance: money(day.allowanceCents, currency, intlLocale),
          mealCut: money(day.mealCutCents, currency, intlLocale),
          amount: money(day.amountCents, currency, intlLocale),
        },
      }))}
    />
  );
}
