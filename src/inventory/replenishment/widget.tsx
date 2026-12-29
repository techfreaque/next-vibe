"use client";

import type { WidgetData } from "next-vibe/core/utils/json";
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
import { CollectionSlots } from "next-vibe/unified-ui/templates/collection/slots";
import { ControlPanelNewButton } from "next-vibe/unified-ui/templates/control-panel";
import type { JSX, ReactNode } from "react";

import type definition from "./definition";
import type { ReplenishmentResponseOutput } from "./definition";

type Row = ReplenishmentResponseOutput["rows"][number];

function nameCell(row: Row): JSX.Element {
  return (
    <Div className="flex min-w-0 flex-col gap-0.5">
      <Span className="font-medium [overflow-wrap:anywhere]">
        {row.productName}
      </Span>
      <Span className="text-xs text-muted-foreground">
        {[row.sku, row.warehouseName].filter(Boolean).join(" · ")}
      </Span>
    </Div>
  );
}

/**
 * The collection view's buttons: "Order all" for the rows with a vendor and a
 * way to the reorder rules the suggestions come from. Replaces the generic
 * "New" button, which would open an unrelated form.
 */
export function ReplenishmentCollectionControls({
  children,
}: {
  children: ReactNode;
}): JSX.Element {
  const data = useWidgetValue<typeof definition.GET>();
  const navigation = useWidgetNavigation();
  const t = useWidgetTranslation<typeof definition.GET>();
  const locale = useWidgetLocale();
  const interactive = useWidgetIsInteractive();
  const companyId = data?.selectedCompanyId ?? undefined;
  const orderable = (data?.rows ?? []).filter((row) => !row.noVendor);
  const canWrite = interactive && data?.canWrite === true;
  const order = (ids: readonly string[]): void => {
    void import("./order/definition").then(({ default: endpoint }) =>
      navigation.push(endpoint.POST, {
        data: { companyId, stockLevelIds: [...ids] },
        renderInModal: true,
      }),
    );
  };
  const addPrice = (productId: string): void => {
    void import("@/purchasing/vendor-price/create/definition").then(
      ({ default: endpoint }) =>
        navigation.push(endpoint.POST, {
          data: { companyId, productId, isPreferred: true },
        }),
    );
  };
  const openPrices = (): void => {
    void import("@/purchasing/vendor-price/list/definition").then(
      ({ default: endpoint }) =>
        navigation.push(endpoint.GET, { data: { companyId } }),
    );
  };
  const byId = new Map(data?.rows.map((row) => [row.id, row]));
  const rowOf = (id: WidgetData): Row | undefined =>
    typeof id === "string" ? byId.get(id) : undefined;
  const openRules = (): void => {
    void import("../reorder-rule/list/definition").then(
      ({ default: endpoint }) =>
        navigation.push(endpoint.GET, { data: { companyId } }),
    );
  };
  return (
    <CollectionSlots
      header={
        <Span className="text-sm text-muted-foreground">
          {t("report.widget.onOrderNote")}
        </Span>
      }
      buttons={
        <>
          {canWrite && orderable.length > 0 && (
            <ControlPanelNewButton
              locale={locale}
              label={t("report.widget.orderAll")}
              onClick={() => order(orderable.map((row) => row.id))}
            />
          )}
          <Button type="button" size="sm" variant="outline" onClick={openRules}>
            {t("report.widget.rules")}
          </Button>
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={openPrices}
          >
            {t("report.widget.vendorPrices")}
          </Button>
        </>
      }
      rowActions={({ id }) => {
        const row = rowOf(id);
        return canWrite && row?.noVendor
          ? [
              {
                id: "add-price",
                label: t("report.widget.addPrice"),
                placement: "button",
                showOnPhone: true,
                run: () => addPrice(row.productId),
              },
            ]
          : [];
      }}
      renderCell={(columnId, cell, cellRow) => {
        const row = rowOf(cellRow.id);
        if (columnId === "vendorName" && row?.noVendor) {
          return t("report.widget.noVendor");
        }
        if (
          columnId === "suggestedQuantity" &&
          row &&
          row.reorderQuantity !== null
        ) {
          return (
            <Span>
              {formatQuantity(row.suggestedQuantity, locale)}
              <Span className="block text-xs text-muted-foreground @2xl/rw:hidden">
                {t("report.widget.configuredQuantity", {
                  quantity: formatQuantity(row.reorderQuantity, locale),
                })}
              </Span>
            </Span>
          );
        }
        if (columnId === "unitPrice" && row && typeof cell === "number") {
          return formatMoney(cell, row.currency, locale);
        }
        return undefined;
      }}
      selectionActions={(keys) =>
        canWrite && keys.some((key) => orderable.some((row) => row.id === key))
          ? [
              {
                id: "order",
                label: t("report.widget.order"),
                run: () => order(keys),
              },
            ]
          : []
      }
    >
      {children}
    </CollectionSlots>
  );
}

export function ReplenishmentWidget(): JSX.Element {
  const data = useWidgetValue<typeof definition.GET>();
  const response = useWidgetResponse();
  const navigation = useWidgetNavigation();
  const t = useWidgetTranslation<typeof definition.GET>();
  const locale = useWidgetLocale();
  const interactive = useWidgetIsInteractive();
  const companyId = data?.selectedCompanyId ?? undefined;
  const rows = data?.rows ?? [];
  const canWrite = interactive && data?.canWrite === true;
  const orderable = rows.filter((row) => !row.noVendor);

  const order = (selection: readonly Row[]): void => {
    void import("./order/definition").then(({ default: endpoint }) =>
      navigation.push(endpoint.POST, {
        data: {
          companyId,
          stockLevelIds: selection.map((row) => row.id),
        },
        renderInModal: true,
      }),
    );
  };
  const openRules = (): void => {
    void import("../reorder-rule/list/definition").then(
      ({ default: endpoint }) =>
        navigation.push(endpoint.GET, { data: { companyId } }),
    );
  };
  const openPrices = (): void => {
    void import("@/purchasing/vendor-price/list/definition").then(
      ({ default: endpoint }) =>
        navigation.push(endpoint.GET, { data: { companyId } }),
    );
  };

  const vendorCell = (row: Row): JSX.Element =>
    row.noVendor ? (
      <StatusPill
        status="no-vendor"
        variant="warning"
        label={t("report.widget.noVendor")}
      />
    ) : (
      <Div className="flex min-w-0 flex-col gap-0.5">
        <Span className="[overflow-wrap:anywhere]">{row.vendorName}</Span>
        <Span className="text-xs text-muted-foreground tabular-nums">
          {row.unitPrice === null
            ? null
            : formatMoney(row.unitPrice, row.currency, locale)}
        </Span>
      </Div>
    );
  const actionCell = (row: Row): JSX.Element | null =>
    canWrite && !row.noVendor ? (
      <Button
        type="button"
        size="sm"
        variant="outline"
        onClick={() => order([row])}
      >
        {t("report.widget.order")}
      </Button>
    ) : null;

  const tableRows = rows.map((row) => ({
    id: row.id,
    cells: {
      name: nameCell(row),
      projected: `${formatQuantity(row.projected, locale)} · ${t("response.reorderPoint")} ${formatQuantity(row.reorderPoint, locale)}`,
      onOrder: formatQuantity(row.onOrder, locale),
      suggested: formatQuantity(row.suggestedQuantity, locale),
      reorderQuantity:
        row.reorderQuantity === null
          ? ""
          : formatQuantity(row.reorderQuantity, locale),
      vendor: vendorCell(row),
      expected: row.expectedDate
        ? formatDocDate(row.expectedDate, locale)
        : "-",
      action: actionCell(row),
    },
  }));
  const compact = (
    <Div className="divide-y rounded-sm border">
      {rows.map((row) => (
        <Div key={row.id} className="flex flex-col gap-2 px-3 py-2 text-sm">
          {nameCell(row)}
          <Span className="font-medium tabular-nums">
            {`${t("response.suggestedQuantity")} ${formatQuantity(row.suggestedQuantity, locale)}`}
          </Span>
          <Span className="text-muted-foreground tabular-nums">
            {`${t("response.projected")} ${formatQuantity(row.projected, locale)} · ${t("response.reorderPoint")} ${formatQuantity(row.reorderPoint, locale)}`}
            {row.reorderQuantity !== null
              ? ` · ${t("response.reorderQuantity")} ${formatQuantity(row.reorderQuantity, locale)}`
              : ""}
            {row.expectedDate
              ? ` · ${t("response.expectedDate")} ${formatDocDate(row.expectedDate, locale)}`
              : ""}
          </Span>
          {vendorCell(row)}
          {actionCell(row)}
        </Div>
      ))}
    </Div>
  );
  const title = t("report.title");

  return (
    <WidgetShell layout="page">
      <WidgetHeader
        size="page"
        title={title}
        subtitle={t("report.widget.onOrderNote")}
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
          interactive && (
            <Div className="flex flex-wrap gap-2">
              <Button
                type="button"
                size="sm"
                variant="ghost"
                onClick={openRules}
              >
                {t("report.widget.rules")}
              </Button>
              <Button
                type="button"
                size="sm"
                variant="ghost"
                onClick={openPrices}
              >
                {t("report.widget.vendorPrices")}
              </Button>
              {canWrite && orderable.length > 0 && (
                <Button
                  type="button"
                  size="sm"
                  onClick={() => order(orderable)}
                >
                  {t("report.widget.orderAll")}
                </Button>
              )}
            </Div>
          )
        }
      />
      {response?.success === false ? (
        <EmptyBlock title={response.message} />
      ) : data === undefined ? (
        <LoadingBlock />
      ) : data.selectedCompanyId === null ? (
        <EmptyBlock title={t("report.widget.noCompany")} />
      ) : (
        <RecordTable
          label={title}
          columns={[
            { id: "name", label: t("response.productName") },
            { id: "projected", label: t("response.projected"), numeric: true },
            {
              id: "reorderPoint",
              label: t("response.reorderPoint"),
              numeric: true,
            },
            { id: "onOrder", label: t("response.onOrder"), numeric: true },
            {
              id: "suggested",
              label: t("response.suggestedQuantity"),
              numeric: true,
            },
            {
              id: "reorderQuantity",
              label: t("response.reorderQuantity"),
              numeric: true,
            },
            { id: "vendor", label: t("response.vendorName") },
            { id: "expected", label: t("response.expectedDate") },
            { id: "action", label: "" },
          ]}
          rows={tableRows}
          compact={compact}
          empty={{ title: t("report.widget.empty") }}
        />
      )}
    </WidgetShell>
  );
}
