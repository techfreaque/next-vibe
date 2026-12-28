"use client";

import { toIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { ChevronDown } from "next-vibe/ui/components/icons/ChevronDown";
import { ChevronRight } from "next-vibe/ui/components/icons/ChevronRight";
import { Input } from "next-vibe/ui/components/input";
import { Span } from "next-vibe/ui/components/span";
import { formatMoney } from "next-vibe/unified-ui/_shared/format-money";
import { useWidgetLocale } from "next-vibe/unified-ui/_shared/use-widget-context";
import { DecimalInput } from "next-vibe/unified-ui/widgets/form-fields/number-field/decimal-input";
import { type JSX, useState } from "react";

import { BUDGET_ACCOUNT_TYPES } from "../enum";
import { scopedTranslation } from "../i18n";
import {
  type BudgetPlan,
  planFromLastYear,
  planTotal,
  spreadOverYear,
} from "../plan";
import type { BudgetsListResponse } from "./definition";

type PlanAccount = BudgetsListResponse["planAccounts"][number];

/** One line per income or cost account: a year's amount, or month by month. */
export function PlanTable({
  accounts,
  plan,
  currency,
  lastYear,
  onChange,
}: {
  accounts: readonly PlanAccount[];
  plan: BudgetPlan;
  currency: string;
  lastYear: number;
  onChange: (plan: BudgetPlan) => void;
}): JSX.Element {
  const locale = useWidgetLocale();
  const { t } = scopedTranslation.scopedT(locale);
  const [open, setOpen] = useState<string>();
  const [search, setSearch] = useState("");
  const money = (amount: number): string =>
    formatMoney(amount, currency, locale);
  const monthName = new Intl.DateTimeFormat(toIntlLocale(locale), {
    month: "short",
    timeZone: "UTC",
  });
  const needle = search.trim().toLowerCase();
  const suggestion = planFromLastYear(accounts);
  const sum = (kind: PlanAccount["accountType"]): number =>
    accounts
      .filter((account) => account.accountType === kind)
      .reduce((total, item) => total + planTotal(plan[item.accountId]), 0);

  return (
    <Div className="flex flex-col gap-4">
      <Span className="text-sm text-muted-foreground">{t("plan.hint")}</Span>
      <Div className="flex flex-wrap items-center gap-2 empty:hidden">
        {Object.keys(suggestion).length > 0 && (
          <Button
            type="button"
            variant="outline"
            onClick={() => onChange({ ...plan, ...suggestion })}
          >
            {t("plan.takeLastYear", { year: lastYear })}
          </Button>
        )}
        {accounts.length > 12 && (
          <Input
            type="text"
            className="w-full @md:w-72"
            value={search}
            aria-label={t("plan.search")}
            placeholder={t("plan.search")}
            onChange={(event) => setSearch(event.target.value)}
          />
        )}
      </Div>
      {BUDGET_ACCOUNT_TYPES.map((kind) => {
        const shown = accounts.filter(
          (account) =>
            account.accountType === kind &&
            `${account.code} ${account.name}`.toLowerCase().includes(needle),
        );
        if (shown.length === 0) {
          return null;
        }
        return (
          <Div key={kind} className="flex flex-col rounded-lg border">
            <Div className="flex items-center justify-between gap-3 border-b bg-muted/30 px-3 py-2 text-sm font-medium">
              <Span>{t(`plan.section.${kind}`)}</Span>
              <Span className="tabular-nums">{money(sum(kind))}</Span>
            </Div>
            {shown.map((account) => {
              const months = plan[account.accountId];
              const before = planTotal(account.lastYear);
              const expanded = open === account.accountId;
              const set = (next: number[]): void =>
                onChange({ ...plan, [account.accountId]: next });
              return (
                <Div
                  key={account.accountId}
                  className="flex flex-col gap-3 border-b px-3 py-2 last:border-b-0"
                >
                  <Div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                    <Div className="min-w-0 flex-1 basis-52">
                      <Span className="block truncate text-sm">
                        <Span className="mr-2 font-mono text-xs text-muted-foreground">
                          {account.code}
                        </Span>
                        {account.name}
                      </Span>
                      {before !== 0 && (
                        <Span className="block text-xs text-muted-foreground">
                          {t("plan.lastYear", {
                            year: lastYear,
                            amount: money(before),
                          })}
                        </Span>
                      )}
                    </Div>
                    <DecimalInput
                      aria-label={t("plan.yearAmount", { name: account.name })}
                      className="w-36"
                      presentation="money"
                      currency={currency}
                      placeholder={t("plan.perYear")}
                      locale={locale}
                      value={months ? planTotal(months) : null}
                      onChange={(total) => {
                        if (!Number.isNaN(total) && total >= 0) {
                          set(spreadOverYear(total));
                        }
                      }}
                      onClear={() => set(spreadOverYear(0))}
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      aria-expanded={expanded}
                      onClick={() =>
                        setOpen(expanded ? undefined : account.accountId)
                      }
                    >
                      {t("plan.byMonth")}
                      {expanded ? (
                        <ChevronDown className="size-4" />
                      ) : (
                        <ChevronRight className="size-4" />
                      )}
                    </Button>
                  </Div>
                  {expanded && (
                    <Div className="grid grid-cols-2 gap-2 @md:grid-cols-4 @lg:grid-cols-6">
                      {spreadOverYear(0).map((none, index) => {
                        const month = monthName.format(
                          new Date(Date.UTC(lastYear + 1, index, 1)),
                        );
                        const setMonth = (amount: number): void =>
                          set(
                            (months ?? spreadOverYear(0)).map((value, at) =>
                              at === index ? amount : value,
                            ),
                          );
                        return (
                          <Div key={month} className="flex flex-col gap-1">
                            <Span className="text-xs text-muted-foreground">
                              {month}
                            </Span>
                            <DecimalInput
                              aria-label={`${account.name}, ${month}`}
                              presentation="money"
                              currency={currency}
                              locale={locale}
                              value={months?.[index] ?? none}
                              onChange={(amount) => {
                                if (!Number.isNaN(amount) && amount >= 0) {
                                  setMonth(amount);
                                }
                              }}
                              onClear={() => setMonth(0)}
                            />
                          </Div>
                        );
                      })}
                    </Div>
                  )}
                </Div>
              );
            })}
          </Div>
        );
      })}
      <Div className="flex items-center justify-between gap-3 px-3 text-sm font-semibold">
        <Span>{t("plan.result")}</Span>
        <Span className="tabular-nums">
          {money(sum("REVENUE") - sum("EXPENSE"))}
        </Span>
      </Div>
    </Div>
  );
}
