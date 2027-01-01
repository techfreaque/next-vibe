"use client";

import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { EmptyBlock } from "next-vibe/ui/components/empty-block";
import { ListItem } from "next-vibe/ui/components/list-item";
import { Span } from "next-vibe/ui/components/span";
import { StatusPill } from "next-vibe/ui/components/status-pill";
import { WidgetHeader } from "next-vibe/ui/components/widget-header";
import { WidgetShell } from "next-vibe/ui/components/widget-shell";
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
import { CollectionSlots } from "next-vibe/unified-ui/templates/collection/slots";
import type { JSX, ReactNode } from "react";

import {
  paymentBatchStatusLabelKey,
  paymentBatchStatusVariant,
  PaymentRunStageDB,
} from "../enum";
import { groupedIban } from "../grouped-iban";
import type definition from "./definition";

/** New payment run, for those who may prepare one. */
export function PaymentBatchListControls({
  children,
}: {
  children: ReactNode;
}): JSX.Element {
  const t = useWidgetTranslation<typeof definition.GET>();
  const data = useWidgetValue<typeof definition.GET>();
  const { push } = useWidgetNavigation();
  const locale = useWidgetLocale();
  const companyId = data?.selectedCompanyId;
  const create = data?.canPrepare ? (
    <Button
      type="button"
      size="sm"
      onClick={() => {
        void import("../create/definition").then((def) =>
          push(def.default.POST, companyId ? { data: { companyId } } : {}),
        );
      }}
    >
      {t("list.widget.prepareBatch")}
    </Button>
  ) : null;
  return (
    <CollectionSlots
      wrapPresetTabs
      buttons={create ?? <Div />}
      emptyAction={create}
      renderCell={(...[column, value, row]) => {
        if (
          column === "requestedExecutionDate" &&
          typeof value === "string" &&
          row.isPayDayOver === true
        ) {
          return (
            <Span className="text-warning">
              {`${formatDocDate(value, locale)} · ${t("payDay.short")}`}
            </Span>
          );
        }
        if (
          column === "requestedExecutionDate" &&
          (typeof row.paidAt === "string" || row.paidAt instanceof Date)
        ) {
          return formatDocDate(row.paidAt, locale);
        }
        if (column === "debtorIban" && typeof value === "string") {
          return groupedIban(value);
        }
        const status = PaymentRunStageDB.find((known) => known === value);
        return column === "status" && status ? (
          <Div className="flex min-w-0 flex-col items-start gap-1">
            <StatusPill
              status={status}
              label={t(paymentBatchStatusLabelKey(status))}
              variant={paymentBatchStatusVariant(status)}
            />
            {typeof row.toClear === "number" && row.toClear > 0 ? (
              <Span className="text-xs text-warning">
                {t("create.widget.solveFirst", { count: row.toClear })}
              </Span>
            ) : null}
          </Div>
        ) : undefined;
      }}
    >
      {children}
    </CollectionSlots>
  );
}

/** The payment runs as a result in a chat; the app shows the shared list. */
export function PaymentBatchListWidget(): JSX.Element {
  const t = useWidgetTranslation<typeof definition.GET>();
  const locale = useWidgetLocale();
  const batches = useWidgetValue<typeof definition.GET>()?.batches ?? [];
  return (
    <WidgetShell layout="page">
      <WidgetHeader
        size="page"
        title={t("list.title")}
        subtitle={t("list.description")}
      />
      {batches.length === 0 ? (
        <EmptyBlock
          title={t("list.widget.emptyTitle")}
          message={t("list.widget.emptyMessage")}
        />
      ) : (
        <Div className="flex flex-col gap-2">
          {batches.map((batch) => (
            <ListItem
              key={batch.id}
              title={batch.suppliers}
              subtitle={[
                batch.batchNumber,
                t("list.widget.itemsCount", { count: batch.itemCount }),
                t("list.widget.executionDate", {
                  date: formatDocDate(batch.requestedExecutionDate, locale),
                }),
              ].join(" · ")}
              badges={
                <StatusPill
                  status={batch.status}
                  label={t(paymentBatchStatusLabelKey(batch.status))}
                  variant={paymentBatchStatusVariant(batch.status)}
                />
              }
              meta={formatMoney(batch.controlSum, batch.currency, locale)}
            />
          ))}
        </Div>
      )}
    </WidgetShell>
  );
}
