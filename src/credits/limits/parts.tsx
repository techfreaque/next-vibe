"use client";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { Label } from "next-vibe/ui/components/label";
import { NumberInput } from "next-vibe/ui/components/number-input";
import { ProgressBlock } from "next-vibe/ui/components/progress-block";
import { SectionGroup } from "next-vibe/ui/components/section-group";
import { Span } from "next-vibe/ui/components/span";
import { P } from "next-vibe/ui/components/typography";
import type { JSX } from "react";

import { formatCreditRounded } from "@/products/credit-money";

import { LimitWindow } from "./enum";
import type { PersonLimitsOutput } from "./fields";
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

/** One person in short: what they used and the way to change their limit. */
export function PersonLimits({
  person: { name, exempt, locked, limits, timeZone },
  onAccount,
  onChange,
  locale,
  t,
}: {
  person: PersonLimitsOutput;
  onAccount?: () => void;
  onChange?: () => void;
  locale: CountryLanguage;
  t: CreditLimitsT;
}): JSX.Element {
  const limited = !locked && !exempt;
  // A week without a limit says nothing that day and month do not say.
  const shown = limits.filter(
    ({ window, amount }) => window !== LimitWindow.WEEK || amount !== null,
  );
  return (
    <SectionGroup
      title={name}
      wrapTitle
      subtitle={
        <Div className="flex flex-wrap gap-2">
          {onAccount && (
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={onAccount}
            >
              {t("user.account")}
            </Button>
          )}
          {onChange && limited && (
            <Button type="button" size="sm" onClick={onChange}>
              {t("user.change")}
            </Button>
          )}
        </Div>
      }
    >
      <Div className="flex flex-col gap-4 p-4">
        {exempt && <P className="m-0 text-sm">{t("user.exempt")}</P>}
        {shown.length > 0 && (
          <Div className="grid gap-4 @md:grid-cols-2">
            {shown.map((state) => (
              <LimitUsage
                key={state.window}
                state={state}
                timeZone={timeZone}
                locale={locale}
                t={t}
              />
            ))}
          </Div>
        )}
      </Div>
    </SectionGroup>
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
