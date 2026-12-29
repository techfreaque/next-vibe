"use client";

import { Div } from "next-vibe/ui/components/div";
import { Span } from "next-vibe/ui/components/span";
import { P } from "next-vibe/ui/components/typography";
import { formatMoney } from "next-vibe/unified-ui/_shared/format-money";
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

import { formatCents } from "../model";
import type definition from "./definition";

/** Do the provisions and their accounts in the books say the same? */
function BooksCheck(): JSX.Element | null {
  const t = useWidgetTranslation<typeof definition.GET>();
  const locale = useWidgetLocale();
  const rows = (
    useWidgetValue<typeof definition.GET>()?.reconciliationByCurrency ?? []
  ).filter(
    (row) => row.totalOriginalCents !== 0 || row.glPostedNetCreditCents !== 0,
  );
  if (rows.length === 0) {
    return null;
  }
  return (
    <Div className="flex min-w-0 flex-col gap-1 my-3 rounded-lg border bg-card px-4 py-3 text-sm">
      <P className="font-medium">{t("list.reconciliationTitle")}</P>
      {rows.map((row) => {
        const money = (cents: number): string =>
          formatMoney(formatCents(cents), row.currency, locale);
        return (
          <Div
            key={row.currency}
            className="flex flex-wrap gap-x-6 gap-y-1 text-muted-foreground"
          >
            <Span>
              {`${t("list.registerRemaining")}: ${money(row.totalRemainingCents)}`}
            </Span>
            <Span>
              {`${t("list.glNetCredit")}: ${money(row.glPostedNetCreditCents)}`}
            </Span>
            <Span
              className={
                row.varianceCents === 0
                  ? undefined
                  : "font-medium text-destructive"
              }
            >
              {`${t("list.variance")}: ${money(row.varianceCents)}`}
            </Span>
          </Div>
        );
      })}
    </Div>
  );
}

export function ProvisionsControls({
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
        label: t("list.createAction"),
        onClick: () => {
          void import("../create/definition").then(({ default: endpoint }) =>
            push(endpoint.POST, {
              data: { companyId: form.getValues("companyId") },
            }),
          );
        },
      }}
      more={[
        {
          label: t("badDebt.titleShort"),
          everybody: true,
          onClick: () => {
            void import("../bad-debt/definition").then(
              ({ default: endpoint }) =>
                push(endpoint.GET, {
                  data: { companyId: form.getValues("companyId") },
                }),
            );
          },
        },
      ]}
      header={<BooksCheck />}
    >
      {children}
    </CollectionButtons>
  );
}

/** The provisions in a chat; the app shows the shared list. */
export function ProvisionsListWidget(): JSX.Element {
  const t = useWidgetTranslation<typeof definition.GET>();
  const locale = useWidgetLocale();
  const rows = useWidgetValue<typeof definition.GET>()?.provisions ?? [];
  return (
    <CollectionResult
      title={t("list.title")}
      description={t("list.description")}
      empty={t("list.empty")}
      emptyHint={t("list.description")}
      rows={rows.map((row) => ({
        id: row.id,
        title: row.title,
        facts: [
          row.provisionNumber,
          t(`kind.${row.kind}`),
          t(`status.${row.status}`),
        ],
        meta: formatMoney(row.originalAmount, row.currency, locale),
      }))}
    />
  );
}
