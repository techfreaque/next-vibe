"use client";

import { pluralForm } from "next-vibe/core/i18n/core/language-utils";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { ResultBanner } from "next-vibe/ui/components/result-banner";
import { Span } from "next-vibe/ui/components/span";
import {
  formatMoney,
  formatQuantity,
} from "next-vibe/unified-ui/_shared/format-money";
import {
  useWidgetForm,
  useWidgetIsInteractive,
  useWidgetLocale,
  useWidgetLogger,
  useWidgetNavigation,
  useWidgetTranslation,
  useWidgetUser,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { useApiQuery } from "next-vibe/unified-ui/hooks/use-api-query";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import type { JSX } from "react";

import { InventoryFormPage } from "../../_shared/inventory-form-page";
import replenishmentDefinition from "../definition";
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
  const form = useWidgetForm<typeof definition.POST>();
  const logger = useWidgetLogger();
  const user = useWidgetUser();
  const companyId = form?.watch("companyId");
  const single = form?.watch("stockLevelId");
  const chosen = form?.watch("stockLevelIds") ?? (single ? [single] : null);
  const report = useApiQuery({
    endpoint: replenishmentDefinition.GET,
    requestData: { companyId },
    options: { enabled: interactive && data === undefined },
    logger,
    user,
  }).data;
  const rows = (report?.rows ?? []).filter(
    (row) => !row.noVendor && (!chosen || chosen.includes(row.id)),
  );
  // One draft order per supplier and warehouse.
  const oneOrder =
    new Set(rows.map((row) => `${row.vendorName}\n${row.warehouseName}`))
      .size === 1;
  // Why it is proposed: what is there, what is promised, and the least to keep.
  const stockOf = (row: (typeof rows)[number]): string =>
    (["onHand", "reserved", "onOrder", "reorderPoint"] as const)
      .filter((key) => key === "onHand" || row[key] > 0)
      .map(
        (key) => `${t(`response.${key}`)}: ${formatQuantity(row[key], locale)}`,
      )
      .join(" · ");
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
            title={
              orders.length === 1
                ? t("order.widget.createdOne")
                : t("order.widget.created", { count: orders.length })
            }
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
                      t(
                        `order.widget.products.${pluralForm(order.lineCount, locale)}`,
                        { count: order.lineCount },
                      ),
                      t("order.widget.gross", {
                        amount: formatMoney(
                          order.total,
                          order.currency,
                          locale,
                        ),
                      }),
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
          field={{ text: "order.widget.submit" }}
          label={oneOrder ? t("order.widget.submitOne") : undefined}
        />
      }
    >
      {rows.length > 0 && (
        <Div className="divide-y rounded-md border">
          {rows.map((row) => (
            <Div
              key={row.id}
              className="flex items-start justify-between gap-3 px-3 py-2 text-sm"
            >
              <Div className="flex min-w-0 flex-col gap-0.5">
                <Span className="font-medium [overflow-wrap:anywhere]">
                  {row.productName}
                </Span>
                <Span className="text-muted-foreground">
                  {[row.vendorName, row.warehouseName]
                    .filter(Boolean)
                    .join(", ")}
                </Span>
                <Span className="tabular-nums">
                  {`${t("response.suggestedQuantity")}: ${formatQuantity(row.suggestedQuantity, locale)}`}
                </Span>
                <Span className="text-muted-foreground">{stockOf(row)}</Span>
              </Div>
              {row.unitPrice !== null && (
                <Span className="shrink-0 tabular-nums">
                  {t("order.widget.net", {
                    amount: formatMoney(
                      row.unitPrice * row.suggestedQuantity,
                      row.currency,
                      locale,
                    ),
                  })}
                </Span>
              )}
            </Div>
          ))}
        </Div>
      )}
      <Span className="text-sm text-muted-foreground">
        {t("order.consequence")}
      </Span>
    </InventoryFormPage>
  );
}
