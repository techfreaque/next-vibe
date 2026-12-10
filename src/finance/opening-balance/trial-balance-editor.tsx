"use client";

import { toIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { Plus } from "next-vibe/ui/components/icons/Plus";
import { Trash2 } from "next-vibe/ui/components/icons/Trash2";
import { Input } from "next-vibe/ui/components/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "next-vibe/ui/components/select";
import { Span } from "next-vibe/ui/components/span";
import { P } from "next-vibe/ui/components/typography";
import {
  useWidgetLocale,
  useWidgetLogger,
  useWidgetTranslation,
  useWidgetUser,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { useEndpoint } from "next-vibe/unified-ui/hooks/use-endpoint";
import { type JSX, useMemo, useState } from "react";

import accountList from "@/chart-of-accounts/account/list/definition";

import type definition from "./definition";

interface BalanceRow {
  key: number;
  accountCode: string;
  debit: string;
  credit: string;
}

/** Accepts "1234.50" or "1234,50"; anything else counts as zero. */
function parseAmount(value: string): number {
  const cleaned = value.trim().replace(/\s/gu, "").replace(",", ".");
  const parsed = Number(cleaned);
  return cleaned && Number.isFinite(parsed) ? parsed : 0;
}

function toCsv(rows: readonly BalanceRow[]): string {
  const filled = rows.filter(
    (row) =>
      row.accountCode &&
      (parseAmount(row.debit) !== 0 || parseAmount(row.credit) !== 0),
  );
  if (filled.length === 0) {
    return "";
  }
  return [
    "accountCode;debit;credit",
    ...filled.map(
      (row) =>
        `${row.accountCode};${parseAmount(row.debit).toFixed(2)};${parseAmount(row.credit).toFixed(2)}`,
    ),
  ].join("\n");
}

/**
 * Lets a non-accountant type the opening balances account by account instead
 * of writing CSV. Produces the same semicolon table the preview endpoint reads.
 */
export function TrialBalanceEditor({
  companyId,
  onChange,
}: {
  companyId: string;
  onChange: (csv: string) => void;
}): JSX.Element {
  const t = useWidgetTranslation<typeof definition.GET>();
  const locale = useWidgetLocale();
  const logger = useWidgetLogger();
  const user = useWidgetUser();
  const options = useMemo(
    () => ({
      read: {
        initialState: { companyId, postableOnly: true, pageSize: 200 },
        queryOptions: { enabled: Boolean(companyId) },
      },
    }),
    [companyId],
  );
  const loaded = useEndpoint(accountList, options, logger, user).read?.data;
  const accounts = loaded?.accounts ?? [];
  const [rows, setRows] = useState<BalanceRow[]>([
    { key: 1, accountCode: "", debit: "", credit: "" },
    { key: 2, accountCode: "", debit: "", credit: "" },
  ]);

  const update = (next: BalanceRow[]): void => {
    setRows(next);
    onChange(toCsv(next));
  };
  const patch = (key: number, change: Partial<BalanceRow>): void =>
    update(rows.map((row) => (row.key === key ? { ...row, ...change } : row)));

  const debitTotal = rows.reduce((sum, row) => sum + parseAmount(row.debit), 0);
  const creditTotal = rows.reduce(
    (sum, row) => sum + parseAmount(row.credit),
    0,
  );
  const difference = Math.round((debitTotal - creditTotal) * 100) / 100;
  const amountFormat = new Intl.NumberFormat(toIntlLocale(locale), {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  const money = (value: number): string => amountFormat.format(value);

  return (
    <Div className="flex flex-col gap-3">
      <P className="text-sm text-muted-foreground">{t("editor.help")}</P>
      {loaded && accounts.length === 0 && (
        <P className="text-sm text-muted-foreground">
          {t("editor.noAccounts")}
        </P>
      )}
      <Div className="hidden grid-cols-[minmax(0,1fr)_9rem_9rem_2.75rem] gap-2 text-xs font-medium text-muted-foreground @md:grid">
        <Span>{t("editor.account")}</Span>
        <Span className="text-right">{t("preview.debit")}</Span>
        <Span className="text-right">{t("preview.credit")}</Span>
        <Span />
      </Div>
      {rows.map((row) => (
        <Div
          key={row.key}
          className="grid grid-cols-2 gap-2 @md:grid-cols-[minmax(0,1fr)_9rem_9rem_2.75rem]"
        >
          <Div className="col-span-2 @md:col-span-1">
            <Select
              value={row.accountCode}
              onValueChange={(value: string) =>
                patch(row.key, { accountCode: value })
              }
            >
              <SelectTrigger aria-label={t("editor.account")}>
                <SelectValue placeholder={t("editor.chooseAccount")} />
              </SelectTrigger>
              <SelectContent>
                {accounts.map((account) => (
                  <SelectItem key={account.id} value={account.code}>
                    {`${account.code} ${account.name}`}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Div>
          <Input
            keyboardType="decimal-pad"
            className="text-right tabular-nums"
            aria-label={t("preview.debit")}
            placeholder={t("preview.debit")}
            value={row.debit}
            onChangeText={(value) => patch(row.key, { debit: value })}
          />
          <Input
            keyboardType="decimal-pad"
            className="text-right tabular-nums"
            aria-label={t("preview.credit")}
            placeholder={t("preview.credit")}
            value={row.credit}
            onChangeText={(value) => patch(row.key, { credit: value })}
          />
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label={t("editor.remove")}
            disabled={rows.length === 1}
            onClick={() => update(rows.filter(({ key }) => key !== row.key))}
          >
            <Trash2 className="size-4" />
          </Button>
        </Div>
      ))}
      <Div className="flex flex-wrap items-center justify-between gap-2 border-t pt-3">
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() =>
            update([
              ...rows,
              {
                key: Math.max(0, ...rows.map(({ key }) => key)) + 1,
                accountCode: "",
                debit: "",
                credit: "",
              },
            ])
          }
        >
          <Plus className="size-4" />
          {t("editor.addRow")}
        </Button>
        <Div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm tabular-nums">
          <Span>
            {t("preview.debit")} {money(debitTotal)}
          </Span>
          <Span>
            {t("preview.credit")} {money(creditTotal)}
          </Span>
          <Span
            className={
              difference === 0 ? "text-success" : "font-medium text-destructive"
            }
          >
            {difference === 0
              ? t("editor.balanced")
              : `${t("preview.difference")} ${money(difference)}`}
          </Span>
        </Div>
      </Div>
    </Div>
  );
}
