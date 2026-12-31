"use client";

import { SenseDashboardWidget } from "next-vibe/dataflow/dashboard/widget/dashboard";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { EmptyBlock } from "next-vibe/ui/components/empty-block";
import { ChevronLeft } from "next-vibe/ui/components/icons/ChevronLeft";
import { Input } from "next-vibe/ui/components/input";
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

import { SaleKind, SalesChannelDB } from "../enum";
import type definition from "./definition";
import type { SalesRegisterResponseOutput } from "./definition";

type Sale = SalesRegisterResponseOutput["sales"][number];

export function SalesRegisterControls({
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

export function SalesRegisterWidget(): JSX.Element {
  const data = useWidgetValue<typeof definition.GET>();
  const response = useWidgetResponse();
  const read = useWidgetEndpointMutations()?.read;
  const navigation = useWidgetNavigation();
  const t = useWidgetTranslation<typeof definition.GET>();
  const form = useWidgetForm<typeof definition.GET>();
  const locale = useWidgetLocale();
  const interactive = useWidgetIsInteractive();
  const channel = form?.watch("channel");
  const search = form?.watch("search") ?? "";
  const page = data?.currentPage ?? 1;
  const pageCount = data?.pageCount ?? 1;

  // Each row opens its own record: the invoice, or the POS order.
  const open = (sale: Sale): void => {
    if (sale.source === "invoice") {
      void import("@/payment/invoice/[invoiceId]/get/definition").then(
        ({ default: endpoint }) =>
          navigation.push(endpoint.GET, {
            urlPathParams: { invoiceId: sale.id },
          }),
      );
      return;
    }
    if (sale.source === "posOrder") {
      void import("@/pos/order/[orderId]/get/definition").then(
        ({ default: endpoint }) =>
          navigation.push(endpoint.GET, {
            urlPathParams: { orderId: sale.id },
          }),
      );
    }
  };
  const opens = (sale: Sale): boolean =>
    interactive && (sale.source === "invoice" || sale.source === "posOrder");

  const numberCell = (sale: Sale): JSX.Element => (
    <Div className="flex min-w-0 flex-col items-start gap-0.5">
      {opens(sale) ? (
        <Button
          type="button"
          variant="link"
          className="h-auto justify-start p-0 text-left font-semibold"
          onClick={() => open(sale)}
        >
          {sale.number}
        </Button>
      ) : (
        <Span className="font-semibold [overflow-wrap:anywhere]">
          {sale.number}
        </Span>
      )}
      <Span className="text-sm text-muted-foreground [overflow-wrap:anywhere]">
        {sale.customerName ?? t("list.widget.noCustomer")}
      </Span>
    </Div>
  );
  const channelCell = (sale: Sale): JSX.Element => (
    <Div className="flex flex-wrap gap-1">
      <StatusPill
        status={sale.channel}
        label={[t(sale.channel), sale.provider].filter(Boolean).join(" · ")}
        variant="info"
      />
      {sale.kind === SaleKind.REFUND ? (
        <StatusPill status={sale.kind} label={t(sale.kind)} variant="warning" />
      ) : null}
    </Div>
  );
  const sales = data?.sales ?? [];
  const rows = sales.map((sale) => ({
    id: `${sale.source}:${sale.id}`,
    cells: {
      sale: numberCell(sale),
      date: formatDocDate(sale.day, locale),
      channel: channelCell(sale),
      total: formatMoney(sale.total, sale.currency, locale),
    },
  }));
  const compact = (
    <Div className="divide-y rounded-sm border">
      {sales.map((sale) => (
        <Div
          key={`${sale.source}:${sale.id}`}
          className="flex flex-col gap-2 px-3 py-2 text-sm"
        >
          <Div className="flex items-start justify-between gap-3">
            {numberCell(sale)}
            <Span className="shrink-0 font-medium tabular-nums">
              {formatMoney(sale.total, sale.currency, locale)}
            </Span>
          </Div>
          <Div className="flex flex-wrap items-center justify-between gap-2">
            {channelCell(sale)}
            <Span className="text-muted-foreground">
              {formatDocDate(sale.day, locale)}
            </Span>
          </Div>
        </Div>
      ))}
    </Div>
  );
  const ready = data !== undefined && !read?.isLoadingFresh;
  const title = t("list.title");

  return (
    <WidgetShell layout="page">
      <WidgetHeader
        size="page"
        title={title}
        subtitle={t("list.description")}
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
            </Button>
          )
        }
      />
      {interactive && (
        <Div className="flex flex-col gap-3 @2xl:flex-row @2xl:items-center @2xl:justify-between">
          <Div className="flex flex-wrap items-center gap-1">
            {[undefined, ...SalesChannelDB].map((value) => (
              <Button
                type="button"
                key={value ?? "all"}
                aria-pressed={value === channel}
                variant={value === channel ? "secondary" : "ghost"}
                size="sm"
                onClick={() =>
                  form?.setValue("channel", value, { shouldDirty: true })
                }
              >
                {value ? t(value) : t("list.widget.all")}
              </Button>
            ))}
          </Div>
          <Div className="w-full @2xl:max-w-xs">
            <Input
              type="text"
              aria-label={t("list.fields.search.label")}
              placeholder={t("list.fields.search.placeholder")}
              value={search}
              onChangeText={(value) =>
                form?.setValue("search", value, { shouldDirty: true })
              }
            />
          </Div>
        </Div>
      )}
      {data?.view && <SenseDashboardWidget inline />}
      {response?.success === false ? (
        <EmptyBlock
          title={response.message}
          action={
            interactive && read
              ? {
                  label: t("list.errors.server.title"),
                  onClick: () => void read.refetch(),
                }
              : undefined
          }
        />
      ) : !ready ? (
        <LoadingBlock message={t("list.widget.loading")} />
      ) : rows.length === 0 ? (
        <EmptyBlock
          title={
            channel || search
              ? t("list.widget.noMatch")
              : t("list.widget.empty")
          }
          message={channel || search ? undefined : t("list.widget.emptyHint")}
        />
      ) : (
        <>
          <RecordTable
            label={title}
            columns={[
              { id: "sale", label: t("list.response.number") },
              { id: "date", label: t("list.response.day") },
              { id: "channel", label: t("list.response.channel") },
              {
                id: "total",
                label: t("list.response.amount"),
                numeric: true,
              },
            ]}
            rows={rows}
            compact={compact}
          />
          <Div className="flex items-center justify-between gap-3 text-sm text-muted-foreground">
            <Span>
              {t("list.widget.count", {
                shown: String(sales.length),
                total: String(data.total),
              })}
            </Span>
            {pageCount > 1 && interactive ? (
              <Div className="flex items-center gap-2">
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  disabled={page <= 1}
                  onClick={() =>
                    form?.setValue("page", page - 1, { shouldDirty: true })
                  }
                >
                  {t("list.widget.previous")}
                </Button>
                <Span className="tabular-nums">
                  {t("list.widget.pageOf", {
                    page: String(page),
                    pages: String(pageCount),
                  })}
                </Span>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  disabled={page >= pageCount}
                  onClick={() =>
                    form?.setValue("page", page + 1, { shouldDirty: true })
                  }
                >
                  {t("list.widget.next")}
                </Button>
              </Div>
            ) : null}
          </Div>
        </>
      )}
    </WidgetShell>
  );
}
