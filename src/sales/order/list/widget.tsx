"use client";

import { SenseDashboardWidget } from "next-vibe/dataflow/dashboard/widget/dashboard";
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
} from "next-vibe/unified-ui/_shared/format-money";
import { usePickerCallback } from "next-vibe/unified-ui/_shared/picker-context";
import {
  useWidgetEndpointMutations,
  useWidgetForm,
  useWidgetIsInteractive,
  useWidgetLocale,
  useWidgetNavigation,
  useWidgetResponse,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { CollectionSlots } from "next-vibe/unified-ui/templates/collection/slots";
import type { JSX, ReactNode } from "react";

import { SalesOrderStatus, SalesOrderStatusDB } from "../../enum";
import { salesInvoiceStatus, salesOrderStatus } from "../shared/status";
import type definition from "./definition";
import type { SalesOrderListResponseOutput } from "./definition";

type Order = SalesOrderListResponseOutput["orders"][number];

export function SalesOrderListControls({
  children,
}: {
  children: ReactNode;
}): JSX.Element {
  const view = useWidgetValue<typeof definition.GET>()?.view;
  return (
    <CollectionSlots summary={view && <SenseDashboardWidget inline />}>
      {children}
    </CollectionSlots>
  );
}

export function SalesOrderListWidget(): JSX.Element {
  const data = useWidgetValue<typeof definition.GET>();
  const response = useWidgetResponse();
  const read = useWidgetEndpointMutations()?.read;
  const navigation = useWidgetNavigation();
  const t = useWidgetTranslation<typeof definition.GET>();
  const form = useWidgetForm<typeof definition.GET>();
  const locale = useWidgetLocale();
  const interactive = useWidgetIsInteractive();
  const onPick = usePickerCallback<{ id: string; orderNumber: string }>();
  const filter = form?.watch("status");
  const companyId = data?.selectedCompanyId ?? form?.watch("companyId");

  const open = (order: Order): void => {
    if (onPick) {
      onPick({ id: order.id, orderNumber: order.orderNumber });
      navigation.pop();
      return;
    }
    void import("../[orderId]/get/definition").then(({ default: endpoint }) =>
      navigation.push(endpoint.GET, { urlPathParams: { orderId: order.id } }),
    );
  };
  const create = (): void => {
    void import("../create/definition").then(({ default: endpoint }) =>
      navigation.push(endpoint.POST, {
        data: companyId ? { companyId } : undefined,
      }),
    );
  };
  const orderCell = (order: Order): JSX.Element => (
    <Div className="flex min-w-0 flex-col items-start gap-0.5">
      {interactive ? (
        <Button
          type="button"
          variant="link"
          className="h-auto justify-start p-0 text-left font-semibold"
          onClick={() => open(order)}
        >
          {order.orderNumber}
        </Button>
      ) : (
        <Span className="font-semibold">{order.orderNumber}</Span>
      )}
      <Span className="text-sm text-muted-foreground [overflow-wrap:anywhere]">
        {order.partnerName}
      </Span>
    </Div>
  );
  const statusCell = (order: Order): JSX.Element => {
    const state = salesOrderStatus(order.status, t);
    const invoicing = salesInvoiceStatus(order.invoiceStatus, t);
    return (
      <Div className="flex flex-wrap gap-1">
        <StatusPill
          status={order.status}
          label={state.label}
          variant={state.variant}
        />
        {/* A cancelled order is never invoiced, so there is no "yet". */}
        {order.status !== SalesOrderStatus.CANCELLED && (
          <StatusPill
            status={order.invoiceStatus}
            label={invoicing.label}
            variant={invoicing.variant}
          />
        )}
      </Div>
    );
  };
  const orders = data?.orders ?? [];
  const rows = orders.map((order) => {
    const orderContent = orderCell(order);
    const statusContent = statusCell(order);
    return {
      id: order.id,
      cells: {
        order: orderContent,
        date: formatDocDate(order.orderDate, locale),
        total: formatMoney(order.total, order.currency, locale),
        status: statusContent,
      },
    };
  });
  const compact = (
    <Div className="divide-y rounded-sm border">
      {orders.map((order) => (
        <Div key={order.id} className="flex flex-col gap-2 px-3 py-2 text-sm">
          <Div className="flex items-start justify-between gap-3">
            {orderCell(order)}
            <Span className="shrink-0 font-medium tabular-nums">
              {formatMoney(order.total, order.currency, locale)}
            </Span>
          </Div>
          <Div className="flex flex-wrap items-center justify-between gap-2">
            {statusCell(order)}
            <Span className="text-muted-foreground">
              {formatDocDate(order.orderDate, locale)}
            </Span>
          </Div>
        </Div>
      ))}
    </Div>
  );
  const ready = data !== undefined && !read?.isLoadingFresh;
  const title = t("orderList.title");

  return (
    <WidgetShell layout={onPick ? "compact" : "page"}>
      {!onPick && (
        <WidgetHeader
          size="page"
          title={title}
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
                {t("orderList.widget.back")}
              </Button>
            )
          }
          actions={
            interactive &&
            data?.canWrite && (
              <Button type="button" size="sm" onClick={create}>
                {t("orderList.widget.newOrder")}
              </Button>
            )
          }
        />
      )}
      {!onPick && interactive && (
        <Div className="flex flex-wrap items-center gap-1">
          {[undefined, ...SalesOrderStatusDB].map((value) => (
            <Button
              type="button"
              key={value ?? "all"}
              aria-pressed={value === filter}
              variant={value === filter ? "secondary" : "ghost"}
              size="sm"
              onClick={() =>
                form?.setValue("status", value, { shouldDirty: true })
              }
            >
              {value
                ? salesOrderStatus(value, t).label
                : t("fields.status.placeholder")}
            </Button>
          ))}
        </Div>
      )}
      {!onPick && data?.view && <SenseDashboardWidget inline />}
      {response?.success === false ? (
        <EmptyBlock
          title={response.message}
          action={
            interactive && read
              ? {
                  label: t("orderList.widget.retry"),
                  onClick: () => void read.refetch(),
                }
              : undefined
          }
        />
      ) : !ready ? (
        <LoadingBlock message={t("orderList.widget.loading")} />
      ) : rows.length === 0 ? (
        <EmptyBlock
          title={
            filter
              ? t("orderList.widget.emptyFiltered")
              : t("orderList.widget.empty")
          }
          action={
            interactive && filter
              ? {
                  label: t("orderList.widget.clearFilters"),
                  onClick: () =>
                    form?.setValue("status", undefined, { shouldDirty: true }),
                }
              : undefined
          }
        />
      ) : (
        <RecordTable
          label={title}
          columns={[
            { id: "order", label: t("orderList.widget.colOrder") },
            { id: "date", label: t("orderList.widget.colDate") },
            {
              id: "total",
              label: t("orderList.widget.colTotal"),
              numeric: true,
            },
            { id: "status", label: t("orderList.widget.colStatus") },
          ]}
          rows={rows}
          compact={compact}
        />
      )}
    </WidgetShell>
  );
}
