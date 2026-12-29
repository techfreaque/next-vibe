"use client";

import { Div } from "next-vibe/ui/components/div";
import { Span } from "next-vibe/ui/components/span";
import { formatMoney } from "next-vibe/unified-ui/_shared/format-money";
import {
  useWidgetForm,
  useWidgetIsInteractive,
  useWidgetLocale,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { AdminReport } from "next-vibe/unified-ui/widgets/containers/admin-form/report";
import { CurrencySelectFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/currency-select-field/widget";
import { EntityPickerFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/entity-picker-field/widget";
import type { JSX } from "react";

import { ProductPicker } from "@/finance/product-picker";

import type definition from "./definition";

/** What a customer pays: pick products, see the price and where it is from. */
export function PricesWidget({
  field,
}: {
  field: (typeof definition.GET)["fields"];
}): JSX.Element {
  const t = useWidgetTranslation<typeof definition.GET>();
  const locale = useWidgetLocale();
  const interactive = useWidgetIsInteractive();
  const form = useWidgetForm<typeof definition.GET>();
  const data = useWidgetValue<typeof definition.GET>();
  const [companyId, items] = form.watch(["companyId", "items"]);
  const c = field.children;
  return (
    <AdminReport
      title={t("prices.title")}
      description={t("prices.description")}
      runFor={
        companyId && items?.length
          ? JSON.stringify([companyId, items])
          : undefined
      }
      submit={null}
      actions={
        interactive ? (
          <ProductPicker
            companyId={companyId}
            showSalesPrice
            onSelect={(product) =>
              form.setValue("items", [
                ...(items ?? []).filter(
                  (item) => item.productId !== product.id,
                ),
                { productId: product.id, quantity: 1 },
              ])
            }
          />
        ) : undefined
      }
      filters={
        <>
          <EntityPickerFieldWidget fieldName="companyId" field={c.companyId} />
          <EntityPickerFieldWidget fieldName="partnerId" field={c.partnerId} />
          <CurrencySelectFieldWidget fieldName="currency" field={c.currency} />
        </>
      }
    >
      {data ? (
        <Div className="divide-y rounded-lg border">
          {data.prices.map((price) => (
            <Div
              key={price.productId}
              className="flex items-baseline justify-between gap-3 p-3"
            >
              <Div className="flex min-w-0 flex-col">
                <Span className="font-medium wrap-anywhere">
                  {price.productName ?? "-"}
                </Span>
                <Span className="text-xs text-muted-foreground">
                  {[`${price.quantity} ×`, price.pricelistName]
                    .filter(Boolean)
                    .join(" · ")}
                </Span>
              </Div>
              <Span className="shrink-0 font-medium tabular-nums">
                {price.unitPrice === null
                  ? t("prices.none")
                  : formatMoney(price.unitPrice, data.priceCurrency, locale)}
              </Span>
            </Div>
          ))}
        </Div>
      ) : null}
    </AdminReport>
  );
}
