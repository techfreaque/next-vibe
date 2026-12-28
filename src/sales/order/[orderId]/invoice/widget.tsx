"use client";

import { stableIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { Label } from "next-vibe/ui/components/label";
import { NumberInput } from "next-vibe/ui/components/number-input";
import { Span } from "next-vibe/ui/components/span";
import { withValue } from "next-vibe/unified-ui/_shared/field-helpers";
import { formatMoney } from "next-vibe/unified-ui/_shared/format-money";
import {
  useWidgetForm,
  useWidgetLocale,
  useWidgetNavigation,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { DateFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/date-field/widget";
import { NumberFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/number-field/widget";
import { SelectFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/select-field/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import type { JSX } from "react";

import { SalesInvoiceMode, SalesInvoiceStatus } from "../../../enum";
import {
  SalesOrderActionPage,
  useSalesOrder,
} from "../../shared/action-confirm";
import { SALES_OPEN_STATUSES } from "../../shared/status";
import type definition from "./definition";

export function SalesOrderInvoiceWidget({
  field,
}: {
  field: (typeof definition.POST)["fields"];
}): JSX.Element {
  const data = useWidgetValue<typeof definition.POST>();
  const t = useWidgetTranslation<typeof definition.POST>();
  const locale = useWidgetLocale();
  const navigation = useWidgetNavigation();
  const form = useWidgetForm<typeof definition.POST>();
  const orderId = form?.watch("orderId") ?? "";
  const mode = form?.watch("mode") ?? SalesInvoiceMode.DELIVERED;
  const chosen = form?.watch("lines") ?? [];
  const { order } = useSalesOrder(orderId);
  const number = new Intl.NumberFormat(stableIntlLocale(locale), {
    maximumFractionDigits: 4,
  });

  const setQuantity = (orderLineId: string, quantity: number): void => {
    const rest = chosen.filter((line) => line.orderLineId !== orderLineId);
    form?.setValue(
      "lines",
      quantity > 0 ? [...rest, { orderLineId, quantity }] : rest,
      { shouldDirty: true },
    );
  };
  const invoiceId = data?.invoice?.invoiceId;
  const openInvoice = (): void => {
    if (!invoiceId) {
      return;
    }
    void import("@/payment/invoice/[invoiceId]/get/definition").then((def) =>
      navigation.push(def.default.GET, { urlPathParams: { invoiceId } }),
    );
  };

  return (
    <SalesOrderActionPage
      orderId={orderId}
      title={t("orderInvoice.title")}
      allowed={(current) =>
        current.canInvoice &&
        SALES_OPEN_STATUSES.includes(current.status) &&
        current.invoiceStatus !== SalesInvoiceStatus.INVOICED
      }
      blockedMessage={t("orderInvoice.widget.nothingOpen")}
      primaryAction={
        <SubmitButtonWidget<typeof definition.POST>
          field={{ text: "orderInvoice.widget.submit" }}
        />
      }
      done={data?.invoice !== undefined}
      doneTitle={t("orderInvoice.success.title")}
      doneMessage={
        data?.invoice && order
          ? `${t("response.invoiceAmount")}: ${formatMoney(data.invoice.total, order.currency, locale)}`
          : t("orderInvoice.success.description")
      }
      doneActions={
        invoiceId ? (
          <Button type="button" variant="outline" onClick={openInvoice}>
            {t("orderInvoice.widget.openInvoice")}
          </Button>
        ) : undefined
      }
    >
      {(current) => (
        <Div className="flex flex-col gap-4">
          <SelectFieldWidget
            fieldName="mode"
            field={withValue(field.children.mode, undefined, null)}
          />
          {mode === SalesInvoiceMode.DOWN_PAYMENT && (
            <Div className="flex flex-col gap-2">
              <Span className="text-sm text-muted-foreground">
                {t("orderInvoice.widget.downPaymentHint")}
              </Span>
              <Div className="grid gap-4 @lg:grid-cols-2">
                <NumberFieldWidget
                  fieldName="downPaymentPercent"
                  field={withValue(
                    field.children.downPaymentPercent,
                    undefined,
                    null,
                  )}
                />
                <NumberFieldWidget
                  fieldName="downPaymentAmount"
                  field={withValue(
                    field.children.downPaymentAmount,
                    undefined,
                    null,
                  )}
                />
              </Div>
            </Div>
          )}
          {mode === SalesInvoiceMode.LINES &&
            current.lines
              .filter((line) => line.quantityInvoiced < line.quantity)
              .map((line) => {
                const open =
                  (Math.round(line.quantity * 10_000) -
                    Math.round(line.quantityInvoiced * 10_000)) /
                  10_000;
                const inputId = `invoice-${line.id}`;
                return (
                  <Div
                    key={line.id}
                    className="grid grid-cols-[minmax(0,1fr)_8rem] items-center gap-3"
                  >
                    <Div className="flex min-w-0 flex-col">
                      <Label htmlFor={inputId}>{line.description}</Label>
                      <Span className="text-xs text-muted-foreground">
                        {number.format(open)} {t("orderInvoice.widget.open")}
                      </Span>
                    </Div>
                    <NumberInput
                      id={inputId}
                      min={0}
                      max={open}
                      step={0.0001}
                      locale={locale}
                      value={
                        chosen.find((entry) => entry.orderLineId === line.id)
                          ?.quantity ?? 0
                      }
                      onChange={(quantity) => setQuantity(line.id, quantity)}
                    />
                  </Div>
                );
              })}
          <DateFieldWidget
            fieldName="dueDate"
            utcCalendarDay
            field={withValue(field.children.dueDate, undefined, null)}
          />
        </Div>
      )}
    </SalesOrderActionPage>
  );
}
