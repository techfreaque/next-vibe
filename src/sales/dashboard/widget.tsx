"use client";

import { toIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import { Button, type ButtonMouseEvent } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { ListItem } from "next-vibe/ui/components/list-item";
import { LoadingBlock } from "next-vibe/ui/components/loading-block";
import { MetricCard } from "next-vibe/ui/components/metric-card";
import { MetricGrid } from "next-vibe/ui/components/metric-grid";
import { RecordTable } from "next-vibe/ui/components/record-table";
import { SectionGroup } from "next-vibe/ui/components/section-group";
import { Span } from "next-vibe/ui/components/span";
import { StatusPill } from "next-vibe/ui/components/status-pill";
import { P } from "next-vibe/ui/components/typography";
import { WidgetShell } from "next-vibe/ui/components/widget-shell";
import {
  formatDocDate,
  formatMoney,
} from "next-vibe/unified-ui/_shared/format-money";
import {
  useWidgetIsInteractive,
  useWidgetLocale,
  useWidgetNavigation,
  useWidgetResponseOnly,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { ControlPanel } from "next-vibe/unified-ui/templates/control-panel";
import { type JSX, useState } from "react";

import { scopedTranslation as salesTranslation } from "../i18n";
import type definition from "./definition";

type RecentRow = NonNullable<
  (typeof definition.GET)["types"]["ResponseOutput"]["recent"]
>[number];

export function SalesDashboardWidget(): JSX.Element {
  const data = useWidgetValue<typeof definition.GET>();
  const locale = useWidgetLocale();
  const interactive = useWidgetIsInteractive();
  const embedded = useWidgetResponseOnly() && interactive;
  const navigation = useWidgetNavigation();
  const t = useWidgetTranslation<typeof definition.GET>();
  const { t: salesT } = salesTranslation.scopedT(locale);
  const [focusInvoices, setFocusInvoices] = useState(false);
  const companyId = data?.selectedCompanyId ?? undefined;

  const handleNewQuote = (e: ButtonMouseEvent): void => {
    e.stopPropagation();
    void (async (): Promise<void> => {
      const [createDef, getDef] = await Promise.all([
        import("@/payment/estimate/create/definition"),
        import("@/payment/estimate/[estimateId]/get/definition"),
      ]);
      navigation.push(createDef.default.POST, {
        data: companyId ? { companyId } : undefined,
        replaceOnSuccess: {
          endpoint: getDef.default.GET,
          getUrlPathParams: (responseData) => ({
            estimateId: responseData.estimate.id,
          }),
        },
      });
    })();
  };

  const handleNewOrder = (e: ButtonMouseEvent): void => {
    e.stopPropagation();
    void (async (): Promise<void> => {
      const [createDef, getDef] = await Promise.all([
        import("../order/create/definition"),
        import("../order/[orderId]/get/definition"),
      ]);
      navigation.push(createDef.default.POST, {
        data: companyId ? { companyId } : undefined,
        replaceOnSuccess: {
          endpoint: getDef.default.GET,
          getUrlPathParams: (responseData) => ({
            orderId: responseData.order.id,
          }),
        },
      });
    })();
  };

  const handleAllOrders = (e: ButtonMouseEvent): void => {
    e.stopPropagation();
    void (async (): Promise<void> => {
      const def = await import("../order/list/definition");
      navigation.push(def.default.GET, { data: { companyId } });
    })();
  };

  const handleAllSales = (e: ButtonMouseEvent): void => {
    e.stopPropagation();
    void (async (): Promise<void> => {
      const def = await import("../sale/list/definition");
      navigation.push(def.default.GET, { data: { companyId } });
    })();
  };

  const handleAllQuotes = (e: ButtonMouseEvent): void => {
    e.stopPropagation();
    void (async (): Promise<void> => {
      const def = await import("@/payment/estimate/list/definition");
      navigation.push(def.default.GET, { data: { companyId } });
    })();
  };

  const openRow = (row: RecentRow): void => {
    if (row.kind === "order") {
      void import("../order/[orderId]/get/definition").then((mod) =>
        navigation.push(mod.default.GET, {
          urlPathParams: { orderId: row.id },
        }),
      );
      return;
    }
    void import("@/payment/estimate/[estimateId]/get/definition").then((mod) =>
      navigation.push(mod.default.GET, {
        urlPathParams: { estimateId: row.id },
      }),
    );
  };

  const openRequests = (): void => {
    void import("@/crm/opportunity/list/definition").then(
      ({ default: pipeline }) =>
        navigation.push(pipeline.GET, { data: { companyId } }),
    );
  };
  const openRequest = (opportunityId: string): void => {
    void import("@/crm/opportunity/[opportunityId]/get/definition").then(
      ({ default: request }) =>
        navigation.push(request.GET, { urlPathParams: { opportunityId } }),
    );
  };
  const openOrder = (orderId: string): void => {
    void import("../order/[orderId]/get/definition").then(
      ({ default: order }) =>
        navigation.push(order.GET, { urlPathParams: { orderId } }),
    );
  };
  const openQuote = (estimateId: string): void => {
    void import("@/payment/estimate/[estimateId]/get/definition").then(
      ({ default: quote }) =>
        navigation.push(quote.GET, { urlPathParams: { estimateId } }),
    );
  };
  const createInvoice = (orderId: string): void => {
    void Promise.all([
      import("../order/[orderId]/invoice/definition"),
      import("@/payment/invoice/[invoiceId]/get/definition"),
    ]).then(([create, invoice]) =>
      navigation.push(create.default.POST, {
        urlPathParams: { orderId },
        replaceOnSuccess: {
          endpoint: invoice.default.GET,
          getUrlPathParams: (response) => ({
            invoiceId: response.invoice.invoiceId,
          }),
        },
      }),
    );
  };
  const openInvoiceList = (): void => {
    void import("@/payment/invoice/list/definition").then(
      ({ default: invoices }) =>
        navigation.push(invoices.GET, { data: { companyId } }),
    );
  };

  if (!data) {
    return <LoadingBlock message={t("get.widget.loading")} />;
  }
  if (!data.selectedCompanyId) {
    return (
      <WidgetShell layout={embedded ? "compact" : "page"} padding="md">
        <Div className="rounded-xl border bg-card px-4 py-6 text-center text-sm text-muted-foreground">
          {t("get.widget.noCompany")}
        </Div>
      </WidgetShell>
    );
  }

  const kindLabel = (row: RecentRow): string =>
    row.kind === "order"
      ? t("get.widget.kindOrder")
      : t("get.widget.kindQuote");
  const canCreate = interactive && data.canWrite;
  // Newest month first; several currencies of a month share one row.
  const months = [...new Set(data.salesByMonth.map((row) => row.month))]
    .toSorted()
    .toReversed()
    .map((month) => {
      const rows = data.salesByMonth.filter((row) => row.month === month);
      return {
        month,
        label: new Intl.DateTimeFormat(toIntlLocale(locale), {
          month: "long",
          year: "numeric",
          timeZone: "UTC",
        }).format(new Date(`${month}-01T00:00:00.000Z`)),
        count: rows.reduce((sum, row) => sum + row.count, 0),
        totals: rows
          .map((row) => formatMoney(row.total, row.currency, locale))
          .join(" · "),
      };
    });

  return (
    <WidgetShell
      layout={embedded ? "compact" : "page"}
      padding={embedded ? "none" : "md"}
    >
      {!embedded && (
        <ControlPanel
          locale={locale}
          title={t("category")}
          caption={<P>{t("get.description")}</P>}
          actions={
            canCreate && (
              <Div className="flex flex-wrap gap-2">
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={handleNewQuote}
                >
                  {t("get.widget.newQuote")}
                </Button>
                <Button type="button" size="sm" onClick={handleNewOrder}>
                  {t("get.widget.newOrder")}
                </Button>
              </Div>
            )
          }
        />
      )}
      {!embedded && data.workQueue && (
        <Div data-sales-work-queue="" className="flex min-w-0 flex-col gap-3">
          {data.toInvoiceCount > 0 && (
            <Div className="flex min-w-0 flex-wrap items-center justify-between gap-3 rounded-xl border border-primary/20 bg-primary/5 p-4">
              <Div className="min-w-0">
                <P className="font-semibold">
                  {t("get.widget.invoiceWork", {
                    count: new Intl.NumberFormat(toIntlLocale(locale)).format(
                      data.toInvoiceCount,
                    ),
                  })}
                </P>
                <P className="text-sm text-muted-foreground">
                  {t("get.widget.invoiceWorkHelp")}
                </P>
              </Div>
              {interactive && (
                <Button
                  onClick={() => setFocusInvoices((current) => !current)}
                  aria-pressed={focusInvoices}
                >
                  {t(
                    focusInvoices
                      ? "get.widget.workQueue"
                      : "get.widget.reviewOrders",
                  )}
                </Button>
              )}
            </Div>
          )}
          <Div className="flex flex-wrap gap-2">
            {interactive && (
              <Button variant="outline" onClick={handleAllOrders}>
                {t("get.widget.allOrders")}
              </Button>
            )}
            {interactive && (
              <Button variant="outline" onClick={openInvoiceList}>
                {t("get.widget.invoices")}
              </Button>
            )}
          </Div>
          <Div
            className={
              focusInvoices
                ? "grid min-w-0 gap-3"
                : "grid min-w-0 items-start gap-3 @3xl:grid-cols-3"
            }
          >
            {!focusInvoices && (
              <>
                <SectionGroup
                  title={t("get.widget.requests")}
                  subtitle={String(data.workQueue.requestCount)}
                >
                  <Div className="flex flex-col gap-2">
                    {data.workQueue.requests.slice(0, 3).map((request) => (
                      <Div
                        key={request.id}
                        className="min-w-0 rounded-lg border bg-card p-3"
                      >
                        <P className="break-words font-semibold">
                          {request.title}
                        </P>
                        <P className="text-xs text-muted-foreground">
                          {request.customer}
                        </P>
                        <Div className="my-2 flex flex-wrap items-center justify-between gap-1">
                          <StatusPill status={request.stage} variant="info" />
                          {request.value !== null && (
                            <Span className="text-sm tabular-nums">
                              {formatMoney(
                                request.value,
                                request.currency,
                                locale,
                              )}
                            </Span>
                          )}
                        </Div>
                        {interactive && (
                          <Button
                            size="sm"
                            variant="outline"
                            className="w-full"
                            onClick={() => openRequest(request.id)}
                          >
                            {t("get.widget.openRequest")}
                          </Button>
                        )}
                        {interactive && request.estimateId && (
                          <Button
                            size="sm"
                            variant="link"
                            className="w-full"
                            onClick={() => {
                              if (request.estimateId) {
                                openQuote(request.estimateId);
                              }
                            }}
                          >
                            {t("get.widget.kindQuote")}
                          </Button>
                        )}
                      </Div>
                    ))}
                    {interactive && (
                      <Button variant="ghost" size="sm" onClick={openRequests}>
                        {t("get.widget.allRequests")}
                      </Button>
                    )}
                  </Div>
                </SectionGroup>
                <SectionGroup
                  title={t("get.widget.drafts")}
                  subtitle={String(data.workQueue.draftCount)}
                >
                  {data.workQueue.drafts.map((order) => (
                    <Div
                      key={order.id}
                      data-sales-order={order.number}
                      className="min-w-0 rounded-lg border bg-card p-3"
                    >
                      <P className="break-words font-semibold">
                        {order.customer ?? order.number}
                      </P>
                      <P className="text-xs text-muted-foreground">
                        {order.number}
                      </P>
                      <P className="my-2 text-sm tabular-nums">
                        {formatMoney(order.total, order.currency, locale)}
                      </P>
                      {interactive && (
                        <Button
                          size="sm"
                          variant="outline"
                          className="w-full"
                          onClick={() => openOrder(order.id)}
                        >
                          {t("get.widget.reviewOrder")}
                        </Button>
                      )}
                    </Div>
                  ))}
                </SectionGroup>
              </>
            )}
            <SectionGroup
              className="order-first @3xl:order-none"
              title={t("get.widget.kpiToInvoice")}
              subtitle={String(data.toInvoiceCount)}
            >
              <Div
                className={
                  focusInvoices
                    ? "grid min-w-0 gap-2 @3xl:grid-cols-3"
                    : "flex flex-col gap-2"
                }
              >
                {data.workQueue.toInvoice.map((order) => (
                  <Div
                    key={order.id}
                    data-sales-order={order.number}
                    className="min-w-0 rounded-lg border bg-card p-3"
                  >
                    <P className="break-words font-semibold">
                      {order.customer ?? order.number}
                    </P>
                    <P className="text-xs text-muted-foreground">{`${order.number} · ${formatDocDate(order.date, locale)}`}</P>
                    <Div className="my-2 flex flex-wrap items-center justify-between gap-1">
                      <Span className="text-sm tabular-nums">
                        {formatMoney(order.total, order.currency, locale)}
                      </Span>
                      <StatusPill
                        status={salesT(order.invoiceStatus)}
                        variant="warning"
                      />
                    </Div>
                    {interactive && (
                      <Button
                        size="sm"
                        variant="outline"
                        className="w-full"
                        onClick={() => openOrder(order.id)}
                      >
                        {t("get.widget.reviewOrder")}
                      </Button>
                    )}
                    {interactive && data.workQueue?.canInvoice && (
                      <Button
                        size="sm"
                        className="mt-2 w-full"
                        onClick={() => createInvoice(order.id)}
                      >
                        {salesT("orderInvoice.title")}
                      </Button>
                    )}
                  </Div>
                ))}
                {interactive &&
                  data.toInvoiceCount > data.workQueue.toInvoice.length && (
                    <Button variant="ghost" size="sm" onClick={handleAllOrders}>
                      {t("get.widget.allOrders")}
                    </Button>
                  )}
              </Div>
            </SectionGroup>
          </Div>
        </Div>
      )}
      <MetricGrid
        columns={4}
        className={
          embedded
            ? "grid-cols-2 gap-2 [&>*]:px-3 [&>*]:py-2.5 [&>*>div:first-child>span]:whitespace-normal"
            : undefined
        }
      >
        <MetricCard
          label={t("get.widget.kpiOpenQuotes")}
          value={data.openQuoteCount}
        />
        <MetricCard
          label={t("get.widget.kpiToDeliver")}
          value={data.toDeliverCount}
          variant={data.toDeliverCount ? "warning" : "default"}
        />
        <MetricCard
          label={t("get.widget.kpiToInvoice")}
          value={data.toInvoiceCount}
          variant={data.toInvoiceCount ? "warning" : "default"}
        />
        <MetricCard
          label={t("get.widget.kpiConfirmedThisMonth")}
          value={data.confirmedThisMonthCount}
        />
      </MetricGrid>
      {data.moneyByCurrency.length > 0 ? (
        <Div
          className={
            embedded
              ? "grid min-w-0 grid-cols-2 gap-2 [&>*]:px-3 [&>*]:py-2.5 [&>*>div:first-child>span]:whitespace-normal [&>*>div:nth-child(2)>span]:break-words [&>*>div:nth-child(2)>span]:text-base @sm:[&>*>div:nth-child(2)>span]:text-lg @2xl:[&>*>div:nth-child(2)>span]:text-2xl"
              : "grid gap-3 @md:grid-cols-2"
          }
        >
          {(["openQuotes", "salesThisMonth"] as const).map((metric) => {
            // One card per figure: the first currency with an amount is the
            // value, other currencies with an amount go underneath. No
            // separate "$0.00" cards for currencies with nothing in them.
            const amounts = data.moneyByCurrency
              .filter((row) => row[metric] !== 0)
              .map((row) => formatMoney(row[metric], row.currency, locale));
            const fallbackCurrency = data.moneyByCurrency[0]?.currency ?? "EUR";
            return (
              <MetricCard
                key={metric}
                label={t(
                  metric === "openQuotes"
                    ? "get.widget.openQuotesValue"
                    : "get.widget.salesThisMonth",
                )}
                value={amounts[0] ?? formatMoney(0, fallbackCurrency, locale)}
                description={
                  amounts.length > 1 ? amounts.slice(1).join(" · ") : undefined
                }
              />
            );
          })}
        </Div>
      ) : null}
      <Div className="flex flex-col gap-2">
        <Span className="text-base font-semibold">
          {t("get.widget.salesByMonth")}
        </Span>
        {months.length === 0 ? (
          <Div className="rounded-xl border bg-card px-4 py-6 text-center text-sm text-muted-foreground">
            {t("get.widget.noSalesThisYear")}
          </Div>
        ) : (
          <RecordTable
            label={t("get.widget.salesByMonth")}
            columns={[
              { id: "month", label: t("get.widget.colMonth") },
              { id: "count", label: t("get.widget.colSales"), numeric: true },
              {
                id: "total",
                label: t("get.widget.colTotal"),
                numeric: true,
              },
            ]}
            rows={months.map((month) => ({
              id: month.month,
              cells: {
                month: month.label,
                count: String(month.count),
                total: month.totals,
              },
            }))}
            compact={
              <Div className="divide-y rounded-lg border bg-card">
                {months.map((month) => (
                  <ListItem
                    key={month.month}
                    title={month.label}
                    subtitle={String(month.count)}
                    meta={<Span className="tabular-nums">{month.totals}</Span>}
                  />
                ))}
              </Div>
            }
          />
        )}
      </Div>
      <Div className="flex flex-col gap-2">
        <Span className="text-base font-semibold">
          {t("get.widget.recent")}
        </Span>
        {data.recent.length === 0 ? (
          <Div className="rounded-xl border bg-card px-4 py-6 text-center text-sm text-muted-foreground">
            {t("get.widget.noRecent")}
          </Div>
        ) : (
          <RecordTable
            label={t("get.widget.recent")}
            columns={[
              { id: "number", label: t("get.widget.colNumber") },
              { id: "kind", label: t("get.widget.colKind") },
              { id: "customer", label: t("get.widget.colCustomer") },
              { id: "date", label: t("get.widget.colDate") },
              {
                id: "total",
                label: t("get.widget.colTotal"),
                numeric: true,
              },
            ]}
            rows={data.recent.map((row) => ({
              id: `${row.kind}-${row.id}`,
              cells: {
                number: interactive ? (
                  <Button
                    size="sm"
                    type="button"
                    variant="ghost"
                    onClick={() => openRow(row)}
                  >
                    {row.number}
                  </Button>
                ) : (
                  row.number
                ),
                kind: kindLabel(row),
                customer: row.customer,
                date: formatDocDate(row.date, locale),
                total: formatMoney(row.total, row.currency, locale),
              },
            }))}
            compact={
              <Div className="divide-y rounded-lg border bg-card">
                {data.recent.map((row) => (
                  <ListItem
                    key={`${row.kind}-${row.id}`}
                    title={row.number}
                    subtitle={[
                      kindLabel(row),
                      row.customer,
                      formatDocDate(row.date, locale),
                    ]
                      .filter(Boolean)
                      .join(" · ")}
                    meta={
                      <Span className="tabular-nums">
                        {formatMoney(row.total, row.currency, locale)}
                      </Span>
                    }
                    onClick={interactive ? () => openRow(row) : undefined}
                  />
                ))}
              </Div>
            }
          />
        )}
      </Div>
      {interactive && !embedded && (
        <Div className="flex flex-wrap gap-2">
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={handleAllSales}
          >
            {t("get.widget.allSales")}
          </Button>
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={handleAllOrders}
          >
            {t("get.widget.allOrders")}
          </Button>
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={handleAllQuotes}
          >
            {t("get.widget.allQuotes")}
          </Button>
        </Div>
      )}
    </WidgetShell>
  );
}
