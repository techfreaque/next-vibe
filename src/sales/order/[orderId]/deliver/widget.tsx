"use client";

import { stableIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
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
import {
  OrderLineQuantities,
  quantityLeft,
} from "../../shared/line-quantities";
import { SALES_OPEN_STATUSES } from "../../shared/status";
import { WarehouseChoice } from "../../shared/warehouse-choice";
import type { SalesOrderGetResponseOutput } from "../get/definition";
import type definition from "./definition";

type Order = SalesOrderGetResponseOutput;

function openLines(
  order: Order,
): (Order["lines"][number] & { open: number })[] {
  return order.lines
    .map((line) => ({
      ...line,
      open: quantityLeft(line.quantity, line.quantityDelivered),
    }))
    .filter((line) => line.open > 0);
}

/** Units the warehouse lets go: all of them unless it blocks a shortage. */
function shippable(
  warehouse: Order["warehouses"][number] | undefined,
  line: { productId: string | null; open: number },
): number {
  if (!warehouse?.blocksShortage) {
    return line.open;
  }
  const free =
    warehouse.stock.find(({ productId }) => productId === line.productId)
      ?.available ?? 0;
  return Math.max(0, Math.min(line.open, free));
}

export function SalesOrderDeliverWidget(): JSX.Element {
  const data = useWidgetValue<typeof definition.POST>();
  const t = useWidgetTranslation<typeof definition.POST>();
  const locale = useWidgetLocale();
  const form = useWidgetForm<typeof definition.POST>();
  const orderId = form?.watch("orderId") ?? "";
  const chosen = form?.watch("lines") ?? [];
  const warehouseId = form?.watch("warehouseId");
  const { order } = useSalesOrder(orderId);
  const warehouse = order?.warehouses.find(({ id }) => id === warehouseId);

  // One delivery id per form: a double submit replays instead of shipping
  // twice. The warehouse starts where most of the open goods are.
  const prepared = useRef<{ order: string; warehouse?: string } | null>(null);
  useEffect(() => {
    if (!order || !form) {
      return;
    }
    const lines = openLines(order).filter((line) => line.stocked);
    const coverage = (candidate: Order["warehouses"][number]): number =>
      lines.reduce((sum, line) => sum + shippable(candidate, line), 0);
    let current = warehouseId;
    if (prepared.current?.order !== order.id) {
      form.setValue("deliveryId", crypto.randomUUID(), { shouldDirty: false });
      const usual =
        order.warehouses.find(({ id }) => id === order.warehouseId) ??
        order.warehouses[0];
      const best = order.warehouses.toSorted(
        (a, b) => coverage(b) - coverage(a),
      )[0];
      current ??=
        usual && best && coverage(usual) < coverage(best) ? best.id : usual?.id;
      form.setValue("warehouseId", current, { shouldDirty: false });
    } else if (prepared.current.warehouse === current) {
      return;
    }
    prepared.current = { order: order.id, warehouse: current };
    const from = order.warehouses.find(({ id }) => id === current);
    form.setValue(
      "lines",
      lines.flatMap((line) => {
        const quantity = shippable(from, line);
        return quantity > 0 ? [{ orderLineId: line.id, quantity }] : [];
      }),
      { shouldDirty: false },
    );
  }, [order, form, warehouseId]);

  const number = new Intl.NumberFormat(stableIntlLocale(locale), {
    maximumFractionDigits: 4,
  });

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
        chosen.length > 0 ? (
          <SubmitButtonWidget<typeof definition.POST>
            field={{ text: "orderDeliver.widget.submit" }}
          />
        ) : (
          <Button type="button" disabled>
            {t("orderDeliver.widget.submit")}
          </Button>
        )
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
      {(current) => (
        <Div className="flex flex-col gap-4">
          <WarehouseChoice
            label={t("fields.warehouseId.label")}
            placeholder={t("fields.warehouseId.placeholder")}
            warehouses={current.warehouses}
            value={warehouseId}
            onChange={(id) =>
              form?.setValue("warehouseId", id, { shouldDirty: true })
            }
          />
          <OrderLineQuantities
            openLabel={t("orderDeliver.widget.open")}
            lines={openLines(current).map((line) => {
              const free =
                line.stocked && warehouse
                  ? (warehouse.stock.find(
                      ({ productId }) => productId === line.productId,
                    )?.available ?? 0)
                  : undefined;
              return {
                id: line.id,
                description: line.description,
                open: line.open,
                hint:
                  free === undefined
                    ? undefined
                    : `${number.format(free)} ${t("orderDeliver.widget.inStock")}`,
                warning: free !== undefined && free < line.open,
              };
            })}
            value={chosen}
            onChange={(lines) =>
              form?.setValue("lines", lines, { shouldDirty: true })
            }
          />
        </Div>
      )}
    </SalesOrderActionPage>
  );
}
