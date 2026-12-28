"use client";

import { stableIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import { Div } from "next-vibe/ui/components/div";
import { Label } from "next-vibe/ui/components/label";
import { NumberInput } from "next-vibe/ui/components/number-input";
import { Span } from "next-vibe/ui/components/span";
import { formatMoney } from "next-vibe/unified-ui/_shared/format-money";
import {
  useWidgetForm,
  useWidgetLocale,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import { type JSX, useEffect, useRef } from "react";

import {
  SalesOrderActionPage,
  useSalesOrder,
} from "../../shared/action-confirm";
import { SALES_OPEN_STATUSES } from "../../shared/status";
import type definition from "./definition";

export function SalesOrderDeliverWidget(): JSX.Element {
  const data = useWidgetValue<typeof definition.POST>();
  const t = useWidgetTranslation<typeof definition.POST>();
  const locale = useWidgetLocale();
  const form = useWidgetForm<typeof definition.POST>();
  const orderId = form?.watch("orderId") ?? "";
  const chosen = form?.watch("lines") ?? [];
  const { order } = useSalesOrder(orderId);
  const open = (order?.lines ?? [])
    .map((line) => ({
      ...line,
      open:
        Math.round(line.quantity * 10_000) -
        Math.round(line.quantityDelivered * 10_000),
    }))
    .filter((line) => line.open > 0);

  // One delivery id per form: a double submit replays instead of shipping twice.
  const prepared = useRef<string | null>(null);
  useEffect(() => {
    if (!order || !form || prepared.current === order.id) {
      return;
    }
    prepared.current = order.id;
    form.setValue("deliveryId", crypto.randomUUID(), { shouldDirty: false });
    form.setValue(
      "lines",
      open
        .filter((line) => line.stocked)
        .map((line) => ({
          orderLineId: line.id,
          quantity: line.open / 10_000,
        })),
      { shouldDirty: false },
    );
  }, [order, form, open]);

  const setQuantity = (orderLineId: string, quantity: number): void => {
    const rest = chosen.filter((line) => line.orderLineId !== orderLineId);
    form?.setValue(
      "lines",
      Number.isFinite(quantity) && quantity > 0
        ? [...rest, { orderLineId, quantity }]
        : rest,
      { shouldDirty: true },
    );
  };

  return (
    <SalesOrderActionPage
      orderId={orderId}
      title={t("orderDeliver.title")}
      consequence={t("orderDeliver.widget.consequence")}
      allowed={(current) =>
        current.canWrite &&
        SALES_OPEN_STATUSES.includes(current.status) &&
        current.lines.some((line) => line.quantityDelivered < line.quantity)
      }
      blockedMessage={t("orderDeliver.widget.nothingOpen")}
      primaryAction={
        <SubmitButtonWidget<typeof definition.POST>
          field={{ text: "orderDeliver.widget.submit" }}
        />
      }
      done={data?.delivery !== undefined}
      doneTitle={
        data?.delivery
          ? `${t("orderDeliver.success.title")}: ${data.delivery.deliveryNumber}`
          : t("orderDeliver.success.title")
      }
      doneMessage={
        data?.delivery && order
          ? `${t("response.totalCogs")}: ${formatMoney(data.delivery.totalCogs, order.currency, locale)}`
          : t("orderDeliver.success.description")
      }
    >
      {() => (
        <Div className="flex flex-col gap-3">
          {open.map((line) => {
            const value =
              chosen.find((entry) => entry.orderLineId === line.id)?.quantity ??
              0;
            const inputId = `deliver-${line.id}`;
            return (
              <Div
                key={line.id}
                className="grid grid-cols-[minmax(0,1fr)_8rem] items-center gap-3"
              >
                <Div className="flex min-w-0 flex-col">
                  <Label htmlFor={inputId}>{line.description}</Label>
                  <Span className="text-xs text-muted-foreground">
                    {new Intl.NumberFormat(stableIntlLocale(locale), {
                      maximumFractionDigits: 4,
                    }).format(line.open / 10_000)}{" "}
                    {t("orderDeliver.widget.open")}
                  </Span>
                </Div>
                <NumberInput
                  id={inputId}
                  min={0}
                  max={line.open / 10_000}
                  step={0.0001}
                  locale={locale}
                  value={value}
                  onChange={(quantity) => setQuantity(line.id, quantity)}
                />
              </Div>
            );
          })}
        </Div>
      )}
    </SalesOrderActionPage>
  );
}
