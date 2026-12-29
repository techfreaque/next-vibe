"use client";

import { Div } from "next-vibe/ui/components/div";
import { Span } from "next-vibe/ui/components/span";
import {
  formatDocDate,
  formatMoney,
} from "next-vibe/unified-ui/_shared/format-money";
import {
  useWidgetForm,
  useWidgetLocale,
  useWidgetNavigation,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { CollectionButtons } from "next-vibe/unified-ui/templates/collection/list-buttons";
import { CollectionResult } from "next-vibe/unified-ui/templates/collection/result-list";
import type { JSX, ReactNode } from "react";

import type definition from "./definition";

/** What still has to be paid, what is paid, and what can be credited. */
function WithholdingTotals(): JSX.Element | null {
  const data = useWidgetValue<typeof definition.GET>();
  const t = useWidgetTranslation<typeof definition.GET>();
  const locale = useWidgetLocale();
  const totals = [
    { label: t("fields.toRemit"), sums: data?.toRemit ?? [] },
    { label: t("fields.remitted"), sums: data?.remitted ?? [] },
    { label: t("fields.creditable"), sums: data?.creditable ?? [] },
  ].filter(({ sums }) => sums.length > 0);
  if (totals.length === 0) {
    return null;
  }
  return (
    <Div className="mt-3 flex min-w-0 flex-wrap gap-x-8 gap-y-2 rounded-lg border bg-card px-4 py-3 text-sm">
      {totals.map(({ label, sums }) => (
        <Div key={label} className="flex min-w-0 flex-col">
          <Span className="text-muted-foreground">{label}</Span>
          <Span className="font-semibold tabular-nums">
            {sums
              .map(({ amountCents, currency }) =>
                formatMoney(amountCents / 100, currency, locale),
              )
              .join(", ")}
          </Span>
        </Div>
      ))}
    </Div>
  );
}

export function WithholdingControls({
  children,
}: {
  children: ReactNode;
}): JSX.Element {
  const data = useWidgetValue<typeof definition.GET>();
  const form = useWidgetForm<typeof definition.GET>();
  const t = useWidgetTranslation<typeof definition.GET>();
  const { push } = useWidgetNavigation();
  return (
    <CollectionButtons
      allowed={data?.canWrite}
      main={{
        label: t("withholdingList.add"),
        onClick: () => {
          void import("../create/definition").then(({ default: endpoint }) =>
            push(endpoint.POST, {
              data: { companyId: form.getValues("companyId") },
            }),
          );
        },
      }}
      header={<WithholdingTotals />}
    >
      {children}
    </CollectionButtons>
  );
}

/** The entries in a chat; the app shows the shared list. */
export function WithholdingListWidget(): JSX.Element {
  const t = useWidgetTranslation<typeof definition.GET>();
  const locale = useWidgetLocale();
  const rows = useWidgetValue<typeof definition.GET>()?.records ?? [];
  return (
    <CollectionResult
      title={t("withholdingList.titleShort")}
      description={t("withholdingList.description")}
      empty={t("withholdingList.empty")}
      emptyHint={t("withholdingList.emptyHint")}
      rows={rows.map((row) => ({
        id: row.id,
        title: row.payeeName,
        facts: [
          formatDocDate(row.paymentDate, locale),
          t(row.direction),
          t(row.status),
        ],
        meta: formatMoney(row.withheldAmount, row.currency, locale),
      }))}
    />
  );
}
