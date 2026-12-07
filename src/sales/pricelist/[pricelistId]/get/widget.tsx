"use client";

import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { EmptyBlock } from "next-vibe/ui/components/empty-block";
import { ChevronLeft } from "next-vibe/ui/components/icons/ChevronLeft";
import { LoadingBlock } from "next-vibe/ui/components/loading-block";
import { RecordTable } from "next-vibe/ui/components/record-table";
import { Span } from "next-vibe/ui/components/span";
import { StatusPill } from "next-vibe/ui/components/status-pill";
import { WidgetHeader } from "next-vibe/ui/components/widget-header";
import { WidgetShell } from "next-vibe/ui/components/widget-shell";
import {
  formatDocDate,
  formatMoney,
  formatQuantity,
} from "next-vibe/unified-ui/_shared/format-money";
import {
  useWidgetIsInteractive,
  useWidgetLocale,
  useWidgetNavigation,
  useWidgetResponse,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import type { JSX } from "react";

import type definition from "./definition";
import type { PricelistGetResponseOutput } from "./definition";

type Item = PricelistGetResponseOutput["items"][number];

export function PricelistGetWidget(): JSX.Element {
  const data = useWidgetValue<typeof definition.GET>();
  const response = useWidgetResponse();
  const navigation = useWidgetNavigation();
  const t = useWidgetTranslation<typeof definition.GET>();
  const locale = useWidgetLocale();
  const interactive = useWidgetIsInteractive();
  const pricelist = data?.pricelist;
  const items = data?.items ?? [];
  const canWrite = interactive && data?.canWrite === true;

  const push = (
    target: "update" | "archive" | "itemAdd",
    extra?: { name: string; isDefault: boolean },
  ): void => {
    if (!pricelist) {
      return;
    }
    const urlPathParams = { pricelistId: pricelist.id };
    if (target === "update") {
      void import("../update/definition").then(({ default: endpoint }) =>
        navigation.push(endpoint.PATCH, {
          urlPathParams,
          data: extra,
          renderInModal: true,
          popNavigationOnSuccess: 1,
        }),
      );
    } else if (target === "archive") {
      void import("../archive/definition").then(({ default: endpoint }) =>
        navigation.push(endpoint.POST, {
          urlPathParams,
          renderInModal: true,
          popNavigationOnSuccess: 1,
        }),
      );
    } else {
      void import("../item/add/definition").then(({ default: endpoint }) =>
        navigation.push(endpoint.POST, {
          urlPathParams,
          renderInModal: true,
          popNavigationOnSuccess: 1,
        }),
      );
    }
  };
  const remove = (item: Item): void => {
    if (!pricelist) {
      return;
    }
    void import("../item/[itemId]/remove/definition").then(
      ({ default: endpoint }) =>
        navigation.push(endpoint.POST, {
          urlPathParams: { pricelistId: pricelist.id, itemId: item.id },
          renderInModal: true,
          popNavigationOnSuccess: 1,
        }),
    );
  };

  const priceText = (item: Item): string =>
    item.fixedPrice !== null
      ? formatMoney(item.fixedPrice, pricelist?.currency, locale)
      : t("get.widget.discount", {
          percent: formatQuantity(item.discountPercent ?? 0, locale),
        });
  const validityText = (item: Item): string => {
    const from = item.validFrom ? formatDocDate(item.validFrom, locale) : null;
    const to = item.validTo ? formatDocDate(item.validTo, locale) : null;
    if (from && to) {
      return t("get.widget.fromTo", { from, to });
    }
    if (from) {
      return t("get.widget.from", { date: from });
    }
    if (to) {
      return t("get.widget.until", { date: to });
    }
    return t("response.always");
  };
  const productText = (item: Item): string =>
    item.productName ?? t("response.allProducts");
  const removeCell = (item: Item): JSX.Element | null =>
    canWrite ? (
      <Button
        type="button"
        size="sm"
        variant="ghost"
        className="text-destructive"
        onClick={() => remove(item)}
      >
        {t("get.widget.remove")}
      </Button>
    ) : null;

  const rows = items.map((item) => ({
    id: item.id,
    cells: {
      product: productText(item),
      minQuantity: formatQuantity(item.minQuantity, locale),
      price: priceText(item),
      validity: validityText(item),
      actions: removeCell(item),
    },
  }));
  const compact = (
    <Div className="divide-y rounded-sm border">
      {items.map((item) => (
        <Div key={item.id} className="flex flex-col gap-1 px-3 py-2 text-sm">
          <Div className="flex items-start justify-between gap-3">
            <Span className="font-medium">{productText(item)}</Span>
            <Span className="shrink-0 tabular-nums">{priceText(item)}</Span>
          </Div>
          <Span className="flex flex-wrap gap-x-3 text-muted-foreground">
            <Span>
              {t("response.minQuantity")}{" "}
              {formatQuantity(item.minQuantity, locale)}
            </Span>
            <Span>{validityText(item)}</Span>
          </Span>
          {removeCell(item)}
        </Div>
      ))}
    </Div>
  );

  return (
    <WidgetShell layout="page">
      <WidgetHeader
        size="page"
        title={pricelist?.name ?? t("get.title")}
        subtitle={pricelist?.currency}
        titleAccessory={
          pricelist && (
            <Div className="flex gap-1.5">
              {pricelist.isDefault && (
                <StatusPill
                  status="default"
                  variant="info"
                  label={t("list.widget.defaultBadge")}
                />
              )}
              {!pricelist.isActive && (
                <StatusPill
                  status="archived"
                  variant="muted"
                  label={t("get.widget.archived")}
                />
              )}
            </Div>
          )
        }
        backButton={
          interactive &&
          navigation.canGoBack && (
            <Button
              type="button"
              size="sm"
              variant="ghost"
              onClick={() => navigation.pop()}
            >
              <ChevronLeft className="size-4" />
              {t("widget.back")}
            </Button>
          )
        }
        actions={
          canWrite &&
          pricelist && (
            <Div className="flex flex-wrap gap-1.5">
              <Button type="button" size="sm" onClick={() => push("itemAdd")}>
                {t("get.widget.addItem")}
              </Button>
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() =>
                  push("update", {
                    name: pricelist.name,
                    isDefault: pricelist.isDefault,
                  })
                }
              >
                {t("get.widget.edit")}
              </Button>
              <Button
                type="button"
                size="sm"
                variant="ghost"
                className="text-destructive"
                onClick={() => push("archive")}
              >
                {t("get.widget.archive")}
              </Button>
            </Div>
          )
        }
      />
      {response?.success === false ? (
        <EmptyBlock title={response.message} />
      ) : data === undefined ? (
        <LoadingBlock />
      ) : (
        <RecordTable
          label={t("response.items")}
          columns={[
            { id: "product", label: t("response.product") },
            {
              id: "minQuantity",
              label: t("response.minQuantity"),
              numeric: true,
            },
            { id: "price", label: t("response.price"), numeric: true },
            { id: "validity", label: t("response.validity") },
            { id: "actions", label: "" },
          ]}
          rows={rows}
          compact={compact}
          empty={{ title: t("get.widget.noItems") }}
        />
      )}
    </WidgetShell>
  );
}
