"use client";

import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { EmptyBlock } from "next-vibe/ui/components/empty-block";
import { ChevronLeft } from "next-vibe/ui/components/icons/ChevronLeft";
import { Label } from "next-vibe/ui/components/label";
import { LoadingBlock } from "next-vibe/ui/components/loading-block";
import { NumberInput } from "next-vibe/ui/components/number-input";
import { ResultBanner } from "next-vibe/ui/components/result-banner";
import { Span } from "next-vibe/ui/components/span";
import { withValue } from "next-vibe/unified-ui/_shared/field-helpers";
import {
  formatDocDate,
  formatMoney,
  formatQuantity,
} from "next-vibe/unified-ui/_shared/format-money";
import {
  useWidgetDisabled,
  useWidgetForm,
  useWidgetIsInteractive,
  useWidgetIsSubmitting,
  useWidgetLocale,
  useWidgetLogger,
  useWidgetNavigation,
  useWidgetOnSubmit,
  useWidgetTranslation,
  useWidgetUser,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { useEndpoint } from "next-vibe/unified-ui/hooks/use-endpoint";
import {
  AdminForm,
  AdminFormSection,
} from "next-vibe/unified-ui/widgets/containers/admin-form/widget";
import { EntityPickerFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/entity-picker-field/widget";
import { TextareaFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/textarea-field/widget";
import { type JSX, useEffect, useId, useMemo } from "react";

import { ValuationNotice } from "@/inventory/stock/valuation-notice";

import {
  PURCHASE_ORDER_AWAITING_DELIVERY_STATUSES,
  PurchaseOrderStatus,
} from "../../../enum";
import detailDefinition from "../get/definition";
import type definition from "./definition";

export function OrderReceiveWidget({
  field,
}: {
  field: (typeof definition.POST)["fields"];
}): JSX.Element {
  const data = useWidgetValue<typeof definition.POST>();
  const navigation = useWidgetNavigation();
  const t = useWidgetTranslation<typeof definition.POST>();
  const locale = useWidgetLocale();

  const result = data?.result;
  const form = useWidgetForm<typeof definition.POST>();
  const poId = form.watch("poId");
  const requested = form.watch("lines");
  const lines = Array.isArray(requested) ? requested : [];
  const logger = useWidgetLogger();
  const user = useWidgetUser();
  const interactive = useWidgetIsInteractive();
  const isSubmitting = useWidgetIsSubmitting();
  const onSubmit = useWidgetOnSubmit();
  const disabled = useWidgetDisabled();
  const id = useId();
  useEffect(() => {
    if (interactive && poId && !form.getValues("receiptId")) {
      form.setValue("receiptId", crypto.randomUUID());
    }
  }, [form, interactive, poId]);
  const options = useMemo(
    () => ({
      read: {
        urlPathParams: { poId: poId ?? "" },
        queryOptions: { enabled: interactive && Boolean(poId) },
      },
    }),
    [interactive, poId],
  );
  const read = useEndpoint(detailDefinition, options, logger, user).read;
  const loaded = read?.data?.result;
  const order = loaded?.id === poId ? loaded : undefined;
  const openLines =
    order?.lines.filter((line) => line.quantityReceived < line.quantity) ?? [];
  const number = (value: number): string => formatQuantity(value, locale);
  const fields = openLines.map((line) => {
    const remaining =
      Math.round((line.quantity - line.quantityReceived) * 10_000) / 10_000;
    const value =
      lines.find(({ poLineId }) => poLineId === line.id)?.quantityReceived ?? 0;
    const error =
      value < 0 || value > remaining
        ? t("deliveryProgress.quantityTooHigh", { maximum: number(remaining) })
        : Math.round(value * 10_000) / 10_000 !== value
          ? t("deliveryProgress.quantityPrecision")
          : undefined;
    return { line, remaining, value, error };
  });

  const setQuantity = (poLineId: string, quantityReceived: number): void => {
    const current = form.getValues("lines");
    const values = Array.isArray(current) ? current : [];
    const prior = values.find((line) => line.poLineId === poLineId);
    if ((prior?.quantityReceived ?? 0) === quantityReceived) {
      return;
    }
    const next = values.filter((line) => line.poLineId !== poLineId);
    if (quantityReceived !== 0) {
      next.push({ poLineId, quantityReceived });
    }
    form.setValue("lines", next, { shouldDirty: true });
  };

  if (result !== undefined) {
    const partial = result.status === PurchaseOrderStatus.PARTIALLY_RECEIVED;
    const savedReceipt = order?.receipts.find(
      (receipt) => receipt.id === result.receiptId,
    );
    return (
      <AdminForm
        title={t("orderReceive.post.success.title")}
        overrideTitle
        about={order?.poNumber}
        description={order?.vendorName ?? undefined}
        className="max-w-3xl"
        primaryAction={
          <Button
            type="button"
            onClick={() => {
              if (navigation.canGoBack) {
                navigation.pop();
              } else {
                navigation.push(detailDefinition.GET, {
                  urlPathParams: { poId },
                });
              }
            }}
          >
            {t("orderReceive.post.widget.backToPO")}
          </Button>
        }
      >
        <ResultBanner
          variant="success"
          title={
            partial
              ? t("enums.poStatus.partiallyReceived")
              : t("enums.poStatus.received")
          }
          message={
            partial
              ? formatDocDate(result.receivedAt, locale)
              : t("deliveryProgress.allArrived")
          }
        />
        {savedReceipt && order && (
          <Div className="divide-y">
            {order.lines.map((line) => {
              const arrived = savedReceipt.lines.find(
                ({ poLineId }) => poLineId === line.id,
              );
              const remaining =
                Math.round((line.quantity - line.quantityReceived) * 10_000) /
                10_000;
              if (!arrived && remaining <= 0) {
                return null;
              }
              return (
                <Div key={line.id} className="flex min-w-0 flex-col gap-1 py-3">
                  <Span className="font-medium wrap-anywhere">
                    {line.description}
                  </Span>
                  {arrived && (
                    <Span>
                      {t("deliveryProgress.arrived", {
                        quantity: number(arrived.quantityReceived),
                      })}
                    </Span>
                  )}
                  <Span className="text-sm text-muted-foreground">
                    {remaining > 0
                      ? line.outstandingValue !== undefined
                        ? t("deliveryProgress.stillComing", {
                            quantity: number(remaining),
                            amount: formatMoney(
                              line.outstandingValue,
                              order.currency,
                              locale,
                            ),
                          })
                        : t("orderReceive.post.widget.remaining", {
                            quantity: number(remaining),
                          })
                      : t("deliveryProgress.allArrived")}
                  </Span>
                </Div>
              );
            })}
          </Div>
        )}
        {!savedReceipt && read?.isLoading && (
          <LoadingBlock message={t("orderReceive.post.widget.loading")} />
        )}
        {!savedReceipt && read?.error && (
          <EmptyBlock
            title={read.error.message}
            action={{
              label: t("orderReceive.post.widget.retry"),
              onClick: () => void read.refetch(),
            }}
          />
        )}
        <ValuationNotice valuation={result.valuation} />
      </AdminForm>
    );
  }

  return (
    <AdminForm
      title={t("orderReceive.post.title")}
      description={[order?.poNumber, order?.vendorName]
        .filter(Boolean)
        .join(" · ")}
      stickyPrimaryAction
      className="max-w-3xl"
      backButton={
        navigation.canGoBack && (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => navigation.pop()}
            className="gap-1.5"
          >
            <ChevronLeft className="size-4" aria-hidden="true" />
            {t("orderReceive.post.widget.backToPO")}
          </Button>
        )
      }
      primaryAction={
        <Button
          type="button"
          onClick={() => onSubmit?.()}
          disabled={
            disabled ||
            isSubmitting ||
            !fields.some(({ value }) => value > 0) ||
            fields.some(({ error }) => Boolean(error))
          }
        >
          {t("deliveryProgress.saveReceipt")}
        </Button>
      }
    >
      <EntityPickerFieldWidget
        fieldName="poId"
        field={field.children.poId}
        listData={{
          eligibleStatuses: [...PURCHASE_ORDER_AWAITING_DELIVERY_STATUSES],
        }}
        onValueChange={() => {
          form.setValue("lines", [], { shouldDirty: true });
          form.setValue("receiptId", crypto.randomUUID());
        }}
      />
      {poId &&
        !order &&
        (read?.error ? (
          <EmptyBlock
            title={read.error.message}
            action={{
              label: t("orderReceive.post.widget.retry"),
              onClick: () => void read.refetch(),
            }}
          />
        ) : (
          <LoadingBlock message={t("orderReceive.post.widget.loading")} />
        ))}
      {order && (
        <AdminFormSection title={t("orderReceive.post.lines.label")}>
          {fields.length ? (
            fields.map(({ line, remaining, value, error }) => {
              const quantityId = `${id}-${line.id}`;
              return (
                <Div
                  key={line.id}
                  className="flex min-w-0 flex-wrap items-center justify-between gap-2"
                >
                  <Div className="flex min-w-0 flex-1 flex-col gap-1">
                    <Label htmlFor={quantityId}>{line.description}</Label>
                    <Span className="text-xs text-muted-foreground">
                      {t("orderReceive.post.widget.remaining", {
                        quantity: number(remaining),
                      })}
                    </Span>
                  </Div>
                  <Div className="flex w-40 max-w-full flex-col gap-1">
                    <NumberInput
                      id={quantityId}
                      aria-label={`${t("deliveryProgress.receiptQuantity")}: ${line.description}`}
                      aria-invalid={Boolean(error)}
                      aria-describedby={
                        error ? `${quantityId}-error` : undefined
                      }
                      min={0}
                      max={remaining}
                      allowDecimals
                      locale={locale}
                      value={value}
                      onClear={() => setQuantity(line.id, 0)}
                      onChange={(quantity) => setQuantity(line.id, quantity)}
                      disabled={disabled || isSubmitting}
                    />
                    {error && (
                      <Span
                        id={`${quantityId}-error`}
                        className="text-xs text-destructive"
                      >
                        {error}
                      </Span>
                    )}
                  </Div>
                </Div>
              );
            })
          ) : (
            <EmptyBlock title={t("orderReceive.post.widget.noOpenLines")} />
          )}
        </AdminFormSection>
      )}
      {order && (
        <EntityPickerFieldWidget
          fieldName="warehouseId"
          field={field.children.warehouseId}
          listData={{ companyId: order.companyId }}
        />
      )}
      <TextareaFieldWidget
        fieldName="notes"
        field={withValue(field.children.notes, undefined, null)}
      />
    </AdminForm>
  );
}
