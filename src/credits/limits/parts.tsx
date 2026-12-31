"use client";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { Div } from "next-vibe/ui/components/div";
import { Label } from "next-vibe/ui/components/label";
import { NumberInput } from "next-vibe/ui/components/number-input";
import { ProgressBlock } from "next-vibe/ui/components/progress-block";
import { Span } from "next-vibe/ui/components/span";
import { P } from "next-vibe/ui/components/typography";
import type { JSX } from "react";

import { formatCreditRounded } from "@/products/credit-money";

import { LimitWindow } from "./enum";
import type { CreditLimitsT } from "./i18n";
import type { UserLimitsOutput } from "./user/[userId]/definition";
import { formatReset } from "./windows";

export type LimitStateView = UserLimitsOutput["limits"][number];

/** "Limit per day" and so on. */
export const LIMIT_OF_WINDOW = {
  [LimitWindow.DAY]: "fields.daySource",
  [LimitWindow.WEEK]: "fields.weekSource",
  [LimitWindow.MONTH]: "fields.monthSource",
} as const;

/** Credits for one period. Empty means "no limit" where that is allowed. */
export function AmountField({
  id,
  label,
  hint,
  value,
  disabled,
  onChange,
}: {
  id: string;
  label: string;
  hint?: string;
  value: number | null | undefined;
  disabled?: boolean;
  onChange: (value: number | null) => void;
}): JSX.Element {
  return (
    <Div className="flex min-w-0 flex-col gap-1.5">
      <Label htmlFor={id}>{label}</Label>
      <NumberInput
        className="border"
        id={id}
        name={id}
        value={value ?? undefined}
        min={0}
        allowDecimals
        disabled={disabled}
        onChange={onChange}
        onClear={() => onChange(null)}
      />
      {hint && <Span className="text-xs text-muted-foreground">{hint}</Span>}
    </Div>
  );
}

/** What was used of one period, against its limit. */
export function LimitUsage({
  state,
  timeZone,
  locale,
  t,
}: {
  state: LimitStateView;
  timeZone: string;
  locale: CountryLanguage;
  t: CreditLimitsT;
}): JSX.Element {
  const { window, used, amount, resetsAt } = state;
  const spent = formatCreditRounded(used, locale);
  const full = amount !== null && used >= amount;
  return (
    <Div className="flex min-w-0 flex-col gap-1.5">
      <Div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5">
        <Span className="text-sm font-medium">{t(window)}</Span>
        <Span className="text-sm tabular-nums">
          {amount === null
            ? t("user.usedNoLimit", { used: spent })
            : t("user.used", {
                used: spent,
                limit: formatCreditRounded(amount, locale),
              })}
        </Span>
      </Div>
      {amount !== null && (
        <ProgressBlock
          value={full ? 1 : used}
          max={full ? 1 : amount}
          showPercentage={false}
          variant={full ? "danger" : "default"}
        />
      )}
      <P className="m-0 text-xs text-muted-foreground">
        {t("user.resets", {
          at: formatReset(new Date(resetsAt), timeZone, locale),
        })}
      </P>
    </Div>
  );
}
