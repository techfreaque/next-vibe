"use client";

import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { withValue } from "next-vibe/unified-ui/_shared/field-helpers";
import { formatMoney } from "next-vibe/unified-ui/_shared/format-money";
import {
  useWidgetForm,
  useWidgetLocale,
  useWidgetNavigation,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { SelectFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/select-field/widget";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import { type JSX, useEffect, useRef } from "react";

import { SalesReturnSettlement } from "../../../enum";
import {
  SalesOrderActionPage,
  useSalesOrder,
} from "../../shared/action-confirm";
import {
  OrderLineQuantities,
  quantityLeft,
} from "../../shared/line-quantities";
import { SALES_OPEN_STATUSES } from "../../shared/status";
import { WarehouseChoice } from "../../shared/warehouse-choice";
import type definition from "./definition";

export function SalesOrderReturnWidget({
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
  const chosen = form?.watch("lines") ?? [];
  const settlement = form?.watch("settlement") ?? SalesReturnSettlement.CREDIT;
  const { order } = useSalesOrder(orderId);

  // One id per form: a double submit answers the recorded return.
  const prepared = useRef<string | null>(null);
  useEffect(() => {
    if (!order || !form || prepared.current === order.id) {
      return;
    }
    prepared.current = order.id;
    form.setValue("returnId", crypto.randomUUID(), { shouldDirty: false });
    if (!order.canInvoice) {
      form.setValue("settlement", SalesReturnSettlement.REPLACE, {
        shouldDirty: false,
      });
    }
  }, [order, form]);

  const done = data?.goodsReturn;
  const note = done?.creditNotes[0];
  const openCreditNote = (invoiceId: string): void => {
    void import("@/payment/invoice/[invoiceId]/get/definition").then((def) =>
      navigation.push(def.default.GET, { urlPathParams: { invoiceId } }),
    );
  };

  return (
    <SalesOrderActionPage
      orderId={orderId}
      title={t("orderReturn.title")}
      consequence={
        settlement === SalesReturnSettlement.CREDIT
          ? t("orderReturn.widget.consequenceCredit")
          : settlement === SalesReturnSettlement.REPLACE
            ? t("orderReturn.widget.consequenceReplace")
            : t("orderReturn.widget.consequenceStock")
      }
      allowed={(current) =>
        current.canWrite &&
        SALES_OPEN_STATUSES.includes(current.status) &&
        current.lines.some(
          (line) => line.quantityDelivered > line.quantityReturned,
        )
      }
      blockedMessage={t("orderReturn.widget.nothingOpen")}
      primaryAction={
        chosen.length > 0 ? (
          <SubmitButtonWidget<typeof definition.POST>
            field={{ text: "orderReturn.widget.submit" }}
          />
        ) : (
          <Button type="button" disabled>
            {t("orderReturn.widget.submit")}
          </Button>
        )
      }
      done={done !== undefined}
      doneTitle={
        done
          ? `${t("orderReturn.success.title")}: ${done.returnNumber}`
          : t("orderReturn.success.title")
      }
      doneMessage={
        done?.creditNotes.length && order
          ? done.creditNotes
              .map(
                ({ number, amount }) =>
                  `${t("enums.saleStep.creditNote")} ${number}: ${formatMoney(amount, order.currency, locale)}`,
              )
              .join(" \u00B7 ")
          : t("orderReturn.success.description")
      }
      doneActions={
        note ? (
          <Button
            type="button"
            variant="outline"
            onClick={() => openCreditNote(note.id)}
          >
            {t("orderReturn.widget.openCreditNote")}
          </Button>
        ) : undefined
      }
    >
      {(current) => (
        <Div className="flex flex-col gap-4">
          <OrderLineQuantities
            openLabel={t("orderReturn.widget.open")}
            lines={current.lines
              .map((line) => ({
                id: line.id,
                description: line.description,
                open: quantityLeft(
                  line.quantityDelivered,
                  line.quantityReturned,
                ),
              }))
              .filter((line) => line.open > 0)}
            value={chosen}
            onChange={(lines) =>
              form?.setValue("lines", lines, { shouldDirty: true })
            }
          />
          <SelectFieldWidget
            fieldName="settlement"
            field={withValue(field.children.settlement, undefined, null)}
          />
          <TextFieldWidget
            fieldName="reason"
            field={withValue(field.children.reason, undefined, null)}
          />
          <WarehouseChoice
            label={t("fields.returnWarehouseId.label")}
            placeholder={t("orderReturn.widget.origin")}
            warehouses={current.warehouses}
            value={form?.watch("warehouseId")}
            onChange={(id) =>
              form?.setValue("warehouseId", id, { shouldDirty: true })
            }
          />
        </Div>
      )}
    </SalesOrderActionPage>
  );
}
