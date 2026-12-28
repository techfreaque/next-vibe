"use client";

import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { EmptyBlock } from "next-vibe/ui/components/empty-block";
import { Plus } from "next-vibe/ui/components/icons/Plus";
import { ListItem } from "next-vibe/ui/components/list-item";
import { LoadingBlock } from "next-vibe/ui/components/loading-block";
import { Span } from "next-vibe/ui/components/span";
import { StatusPill } from "next-vibe/ui/components/status-pill";
import { WidgetHeader } from "next-vibe/ui/components/widget-header";
import { WidgetShell } from "next-vibe/ui/components/widget-shell";
import { formatMoney } from "next-vibe/unified-ui/_shared/format-money";
import {
  useWidgetForm,
  useWidgetIsInteractive,
  useWidgetLocale,
  useWidgetNavigation,
  useWidgetOnSubmit,
  useWidgetResponseOnly,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { CurrencySelectFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/currency-select-field/widget";
import { EntityPickerFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/entity-picker-field/widget";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import type { JSX } from "react";

import {
  PaymentBatchStatusDB,
  paymentBatchStatusLabelKey,
  type PaymentBatchStatusValue,
  paymentBatchStatusVariant,
} from "../enum";
import type definition from "./definition";

export function PaymentBatchListWidget({
  field,
}: {
  field: (typeof definition.GET)["fields"];
}): JSX.Element {
  const data = useWidgetValue<typeof definition.GET>();
  const form = useWidgetForm<typeof definition.GET>();
  const { push } = useWidgetNavigation();
  const submit = useWidgetOnSubmit();
  const t = useWidgetTranslation<typeof definition.GET>();
  const locale = useWidgetLocale();
  const responseOnly = useWidgetResponseOnly();
  const interactive = useWidgetIsInteractive() && !responseOnly;
  const currentStatus = form.watch("status");

  const openCreate = (): void => {
    void (async (): Promise<void> => {
      const def = await import("../create/definition");
      push(def.default.POST, {
        data: data?.selectedCompanyId
          ? { companyId: data.selectedCompanyId }
          : undefined,
      });
    })();
  };

  const openDetail = (batchId: string): void => {
    void (async (): Promise<void> => {
      const def = await import("../[batchId]/get/definition");
      push(def.default.GET, { urlPathParams: { batchId } });
    })();
  };

  const setStatusFilter = (
    status: PaymentBatchStatusValue | undefined,
  ): void => {
    form.setValue("status", status, { shouldDirty: true });
    form.setValue("page", 1, { shouldDirty: true });
  };

  const setPage = (page: number): void => {
    form.setValue("page", page, { shouldDirty: true });
  };

  return (
    <WidgetShell layout="page">
      <WidgetHeader
        size="page"
        title={t("list.title")}
        subtitle={t("list.description")}
        actions={
          interactive && data?.canPrepare ? (
            <Button type="button" size="sm" onClick={openCreate}>
              <Plus className="h-4 w-4" aria-hidden="true" />
              {t("list.widget.prepareBatch")}
            </Button>
          ) : undefined
        }
      />

      {interactive && (
        <Div className="flex flex-col gap-3">
          <EntityPickerFieldWidget
            fieldName="companyId"
            field={field.children.companyId}
          />
          <CurrencySelectFieldWidget
            fieldName="currency"
            field={{
              ...field.children.currency,
              className: "w-full max-w-64",
              description: undefined,
            }}
            onValueChange={() => {
              form.setValue("page", 1, { shouldDirty: true });
              submit?.();
            }}
          />
          <Div className="flex flex-wrap items-center gap-1.5">
            <Button
              type="button"
              size="sm"
              variant={currentStatus === undefined ? "default" : "outline"}
              onClick={() => setStatusFilter(undefined)}
            >
              {t("list.widget.allStatuses")}
            </Button>
            {PaymentBatchStatusDB.map((status) => (
              <Button
                key={status}
                type="button"
                size="sm"
                variant={currentStatus === status ? "default" : "outline"}
                onClick={() => setStatusFilter(status)}
              >
                {t(paymentBatchStatusLabelKey(status))}
              </Button>
            ))}
          </Div>
        </Div>
      )}

      <FormAlertWidget field={{}} />

      {!data ? (
        <LoadingBlock />
      ) : data.batches.length === 0 ? (
        <EmptyBlock
          title={t("list.widget.emptyTitle")}
          message={t("list.widget.emptyMessage")}
        />
      ) : (
        <Div className="flex flex-col gap-2">
          {data.batches.map((batch) => (
            <ListItem
              key={batch.id}
              title={batch.batchNumber}
              subtitle={
                batch.companyName
                  ? `${batch.companyName} · ${batch.debtorIban}`
                  : batch.debtorIban
              }
              badges={
                <StatusPill
                  status={batch.status}
                  label={t(paymentBatchStatusLabelKey(batch.status))}
                  variant={paymentBatchStatusVariant(batch.status)}
                />
              }
              meta={
                <>
                  <Span className="font-medium text-foreground">
                    {formatMoney(batch.controlSum, batch.currency, locale)}
                  </Span>
                  <Span>
                    {t("list.widget.itemsCount", { count: batch.itemCount })}
                  </Span>
                  <Span>
                    {t("list.widget.executionDate", {
                      date: batch.requestedExecutionDate,
                    })}
                  </Span>
                </>
              }
              onClick={interactive ? () => openDetail(batch.id) : undefined}
            />
          ))}

          {interactive && data.pageCount > 1 && (
            <Div className="flex items-center justify-between border-t pt-3">
              <Span className="text-xs text-muted-foreground">
                {t("list.widget.pageInfo", {
                  page: data.currentPage,
                  total: data.pageCount,
                })}
              </Span>
              <Div className="flex items-center gap-2">
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  disabled={data.currentPage <= 1}
                  onClick={() => setPage(data.currentPage - 1)}
                >
                  {t("list.widget.previous")}
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  disabled={data.currentPage >= data.pageCount}
                  onClick={() => setPage(data.currentPage + 1)}
                >
                  {t("list.widget.next")}
                </Button>
              </Div>
            </Div>
          )}
        </Div>
      )}
    </WidgetShell>
  );
}
