"use client";

import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { ResultBanner } from "next-vibe/ui/components/result-banner";
import { Span } from "next-vibe/ui/components/span";
import { formatMoney } from "next-vibe/unified-ui/_shared/format-money";
import {
  useWidgetIsInteractive,
  useWidgetLocale,
  useWidgetNavigation,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import type { JSX } from "react";

import { InventoryFormPage } from "../../_shared/inventory-form-page";
import type definition from "./definition";

// eslint-disable-next-line @typescript-eslint/no-unused-vars
export function ReplenishmentOrderWidget(_props: {
  field: (typeof definition.POST)["fields"];
}): JSX.Element {
  const data = useWidgetValue<typeof definition.POST>();
  const t = useWidgetTranslation<typeof definition.POST>();
  const locale = useWidgetLocale();
  const navigation = useWidgetNavigation();
  const interactive = useWidgetIsInteractive();
  const orders = data?.orders;
  const skipped = data?.withoutVendor.length ?? 0;

  const openOrder = (poId: string): void => {
    void import("@/purchasing/order/[poId]/get/definition").then(
      ({ default: endpoint }) =>
        navigation.push(endpoint.GET, { urlPathParams: { poId } }),
    );
  };

  const result =
    orders === undefined ? undefined : (
      <Div className="flex flex-col gap-4">
        {orders.length > 0 ? (
          <ResultBanner
            variant="success"
            title={t("order.widget.created", { count: orders.length })}
            message={t("order.success.description")}
          />
        ) : skipped === 0 ? (
          <ResultBanner
            variant="info"
            title={t("order.widget.none")}
            message=""
          />
        ) : null}
        {orders.length > 0 && (
          <Div className="divide-y rounded-sm border">
            {orders.map((order) => (
              <Div
                key={order.poId}
                className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 text-sm"
              >
                <Div className="flex min-w-0 flex-col gap-0.5">
                  <Span className="font-medium">
                    {[order.poNumber, order.vendorName].join(" · ")}
                  </Span>
                  <Span className="text-muted-foreground">
                    {[
                      order.warehouseName,
                      `${order.lineCount} ${t("order.response.lineCount")}`,
                      formatMoney(order.total, order.currency, locale),
                    ].join(" · ")}
                  </Span>
                </Div>
                {interactive && (
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => openOrder(order.poId)}
                  >
                    {t("order.widget.open")}
                  </Button>
                )}
              </Div>
            ))}
          </Div>
        )}
        {skipped > 0 && (
          <Div className="flex flex-col gap-1 text-sm">
            <Span className="font-medium text-warning">
              {t("order.widget.skipped")}
            </Span>
            {data?.withoutVendor.map((row) => (
              <Span
                key={`${row.productName}-${row.warehouseName}`}
                className="text-muted-foreground"
              >
                {[row.productName, row.warehouseName].join(" · ")}
              </Span>
            ))}
          </Div>
        )}
      </Div>
    );

  return (
    <InventoryFormPage
      title={t("order.title")}
      subtitle={t("order.description")}
      backLabel={t("widget.back")}
      result={result}
      submit={
        <SubmitButtonWidget<typeof definition.POST>
          field={{ text: "order.titleShort" }}
        />
      }
    >
      <FormAlertWidget field={{}} />
      <Span className="text-sm text-muted-foreground">
        {t("order.consequence")}
      </Span>
    </InventoryFormPage>
  );
}
