"use client";

import { DetailField, DetailGrid } from "next-vibe/ui/components/detail-grid";
import { Div } from "next-vibe/ui/components/div";
import { P } from "next-vibe/ui/components/typography";
import {
  formatDocDate,
  formatMoney,
} from "next-vibe/unified-ui/_shared/format-money";
import {
  useWidgetLocale,
  useWidgetNavigation,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { CollectionButtons } from "next-vibe/unified-ui/templates/collection/list-buttons";
import { CollectionResult } from "next-vibe/unified-ui/templates/collection/result-list";
import type { JSX, ReactNode } from "react";

import { formatCents } from "../model";
import type definition from "./definition";

/** How the suggested amount comes about, one line per age of the invoices. */
function Tiers(): JSX.Element | null {
  const data = useWidgetValue<typeof definition.GET>();
  const t = useWidgetTranslation<typeof definition.GET>();
  const locale = useWidgetLocale();
  if (!data || data.invoices.length === 0) {
    return null;
  }
  const money = (cents: number): string =>
    formatMoney(formatCents(cents), data.scopeCurrency, locale);
  return (
    <Div className="flex min-w-0 flex-col gap-3 rounded-lg border bg-card px-4 py-3">
      <P className="text-sm text-muted-foreground">
        {t("list.agingDisclaimer")}
      </P>
      <DetailGrid>
        {data.tiers.map((tier) => (
          <DetailField
            key={tier.minDaysOverdue}
            label={
              tier.maxDaysOverdue === null
                ? t("fields.daysOver", { days: tier.minDaysOverdue - 1 })
                : t("fields.dayRange", {
                    from: tier.minDaysOverdue,
                    to: tier.maxDaysOverdue,
                  })
            }
            value={t("badDebt.tier", {
              rate: tier.ratePercent,
              overdue: money(tier.overdueAmountCents),
              amount: money(tier.suggestedAllowanceCents),
            })}
          />
        ))}
      </DetailGrid>
      {data.otherCurrencyCount > 0 ? (
        <P className="text-sm text-muted-foreground">
          {`${t("badDebt.otherCurrencies")}: ${data.otherCurrencyCount}`}
        </P>
      ) : null}
    </Div>
  );
}

export function BadDebtControls({
  children,
}: {
  children: ReactNode;
}): JSX.Element {
  const data = useWidgetValue<typeof definition.GET>();
  const t = useWidgetTranslation<typeof definition.GET>();
  const locale = useWidgetLocale();
  const { push } = useWidgetNavigation();
  return (
    <CollectionButtons
      allowed={data?.canWrite && data.suggestedAllowanceCents > 0}
      main={{
        label: t("list.createFromAgingAction"),
        onClick: () => {
          if (!data) {
            return;
          }
          const date = formatDocDate(data.date, locale);
          void import("../create/definition").then(({ default: endpoint }) =>
            push(endpoint.POST, {
              data: {
                companyId: data.scopeCompanyId,
                kind: "BAD_DEBT_ALLOWANCE",
                title: `${t("kind.BAD_DEBT_ALLOWANCE")} ${date}`,
                basisSummary: t("fields.agingBasis", {
                  date,
                  count: data.total,
                }),
                originalAmountCents: data.suggestedAllowanceCents,
                currency: data.scopeCurrency,
              },
            }),
          );
        },
      }}
      renderCell={(column, value) =>
        column === "ratePercent" && typeof value === "number"
          ? `${value}%`
          : undefined
      }
      header={<Tiers />}
    >
      {children}
    </CollectionButtons>
  );
}

/** The suggestion in a chat; the app shows the shared list. */
export function BadDebtWidget(): JSX.Element {
  const t = useWidgetTranslation<typeof definition.GET>();
  const locale = useWidgetLocale();
  const rows = useWidgetValue<typeof definition.GET>()?.invoices ?? [];
  return (
    <CollectionResult
      title={t("badDebt.title")}
      description={t("badDebt.description")}
      empty={t("badDebt.empty")}
      emptyHint={t("badDebt.emptyHint")}
      rows={rows.map((row) => ({
        id: row.invoiceId,
        title: row.invoiceNumber,
        facts: [
          row.customer ?? "",
          `${t("fields.daysOverdue")}: ${row.daysOverdue}`,
          `${row.ratePercent}%`,
        ].filter(Boolean),
        meta: formatMoney(row.suggestedAmount, row.rowCurrency, locale),
      }))}
    />
  );
}
