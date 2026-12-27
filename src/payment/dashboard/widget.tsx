"use client";

import { KpiGrid, KpiTile } from "next-vibe/ui/components/analytics";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { EmptyBlock } from "next-vibe/ui/components/empty-block";
import { ArrowRight } from "next-vibe/ui/components/icons/ArrowRight";
import { FilePlus } from "next-vibe/ui/components/icons/FilePlus";
import { FileText } from "next-vibe/ui/components/icons/FileText";
import { ListItem } from "next-vibe/ui/components/list-item";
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
  useWidgetContext,
  useWidgetIsInteractive,
  useWidgetLocale,
  useWidgetNavigation,
  useWidgetResponse,
  useWidgetResponseOnly,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import type { JSX } from "react";

import { documentStatusVariant } from "@/finance/document-status";

import {
  EstimateStatus,
  type EstimateStatusValue,
  InvoiceStatus,
  type InvoiceStatusValue,
} from "../enum";
import { scopedTranslation as paymentTranslation } from "../i18n";
import {
  deriveInvoiceDisplayStatus,
  InvoiceDisplayStatus,
} from "../invoice/list/display-status";
import { scopedTranslation as invoiceListTranslation } from "../invoice/list/i18n";
import type definition from "./definition";
import type { PaymentDashboardResponseOutput } from "./definition";

type RecentInvoice = PaymentDashboardResponseOutput["recentInvoices"][number];
type RecentEstimate =
  PaymentDashboardResponseOutput["estimates"]["recent"][number];

function quoteNumberCell(value: string): JSX.Element {
  return (
    <Span className="whitespace-nowrap text-muted-foreground">{value}</Span>
  );
}

// eslint-disable-next-line @typescript-eslint/no-unused-vars
export function PaymentDashboardWidget(_props: {
  field: (typeof definition.GET)["fields"];
}): JSX.Element {
  const data = useWidgetValue<typeof definition.GET>();
  const locale = useWidgetLocale();
  const { t: tPayment } = paymentTranslation.scopedT(locale);
  const { t: tList } = invoiceListTranslation.scopedT(locale);
  const navigation = useWidgetNavigation();
  const t = useWidgetTranslation<typeof definition.GET>();
  const response = useWidgetResponse();
  const { endpointMutations } = useWidgetContext();
  const read = endpointMutations?.read;
  const responseOnly = useWidgetResponseOnly();
  const isInteractive = useWidgetIsInteractive() && !responseOnly;

  const newInvoice = (): void => {
    void Promise.all([
      import("@/payment/invoice/create/definition"),
      import("@/payment/invoice/[invoiceId]/get/definition"),
    ]).then(([createDef, getDef]) =>
      navigation.push(createDef.default.POST, {
        replaceOnSuccess: {
          endpoint: getDef.default.GET,
          getUrlPathParams: (responseData) => ({
            invoiceId: responseData.invoice.id,
          }),
        },
      }),
    );
  };

  const newEstimate = (): void => {
    void Promise.all([
      import("@/payment/estimate/create/definition"),
      import("@/payment/estimate/[estimateId]/get/definition"),
    ]).then(([createDef, getDef]) =>
      navigation.push(createDef.default.POST, {
        replaceOnSuccess: {
          endpoint: getDef.default.GET,
          getUrlPathParams: (responseData) => ({
            estimateId: responseData.estimate.id,
          }),
        },
      }),
    );
  };

  const openInvoices = (
    status?: "overdue" | typeof InvoiceStatusValue,
  ): void => {
    void import("@/payment/invoice/list/definition").then((def) =>
      navigation.push(def.default.GET, status ? { data: { status } } : {}),
    );
  };

  const openEstimates = (status?: typeof EstimateStatusValue): void => {
    void import("@/payment/estimate/list/definition").then((def) =>
      navigation.push(def.default.GET, status ? { data: { status } } : {}),
    );
  };

  const openBills = (): void => {
    void import("@/payment/bill/list/definition").then((def) =>
      navigation.push(def.default.GET, {}),
    );
  };

  const openInvoice = (invoiceId: string): void => {
    void import("@/payment/invoice/[invoiceId]/get/definition").then((def) =>
      navigation.push(def.default.GET, { urlPathParams: { invoiceId } }),
    );
  };

  const openEstimate = (estimateId: string): void => {
    void import("@/payment/estimate/[estimateId]/get/definition").then((def) =>
      navigation.push(def.default.GET, { urlPathParams: { estimateId } }),
    );
  };

  const makeInvoice = (estimateId: string): void => {
    void Promise.all([
      import("@/payment/estimate/[estimateId]/convert-to-invoice/definition"),
      import("@/payment/invoice/[invoiceId]/get/definition"),
    ]).then(([convert, invoice]) =>
      navigation.push(convert.default.POST, {
        urlPathParams: { estimateId },
        renderInModal: true,
        replaceOnSuccess: {
          endpoint: invoice.default.GET,
          getUrlPathParams: (responseData) => ({
            invoiceId: responseData.invoiceId,
          }),
        },
      }),
    );
  };

  const sendEstimate = (estimateId: string): void => {
    void import("@/payment/estimate/[estimateId]/send/definition").then((def) =>
      navigation.push(def.default.POST, {
        urlPathParams: { estimateId },
        renderInModal: true,
      }),
    );
  };

  const header = (
    <WidgetHeader
      size="page"
      title={t("widget.commercialDocuments")}
      actions={
        isInteractive ? (
          <>
            <Button type="button" variant="outline" onClick={newEstimate}>
              <FilePlus className="mr-1.5 h-4 w-4" />
              {t("widget.newEstimate")}
            </Button>
            <Button type="button" onClick={newInvoice}>
              <FilePlus className="mr-1.5 h-4 w-4" />
              {t("widget.newInvoice")}
            </Button>
          </>
        ) : undefined
      }
    />
  );

  if (!data) {
    return (
      <WidgetShell layout="page">
        {header}
        {response?.success === false && !read?.isFetching ? (
          <EmptyBlock
            title={t("get.errors.server.title")}
            message={response.message}
            action={
              isInteractive && read
                ? {
                    label: t("widget.retry"),
                    onClick: () => void read.refetch(),
                  }
                : undefined
            }
          />
        ) : (
          <LoadingBlock message={t("widget.loading")} />
        )}
      </WidgetShell>
    );
  }

  const currency = data.currency;
  const otherCurrencies = (
    key: "open" | "overdue" | "unpaid",
  ): string | undefined => {
    const amounts = data.byCurrency
      .filter((row) => row.currency !== currency && row[key] > 0)
      .map((row) => formatMoney(row[key], row.currency, locale));
    return amounts.length ? `+ ${amounts.join(" + ")}` : undefined;
  };
  const hint = (count: number, key: "open" | "overdue" | "unpaid"): string =>
    [
      count === 1
        ? t("widget.documentCountOne")
        : t("widget.documentCount", { count }),
      otherCurrencies(key),
    ]
      .filter(Boolean)
      .join(" · ");
  const estimateAmounts = data.estimates.sentByCurrency
    .map((row) => formatMoney(row.total, row.currency, locale))
    .join(" + ");

  const invoiceNumber = (row: RecentInvoice): string =>
    row.invoiceNumber ??
    (row.invoiceSequenceNumber === null
      ? t("widget.status.draft")
      : `#${row.invoiceSequenceNumber}`);
  const invoiceStatus = (row: RecentInvoice): JSX.Element => {
    const shown =
      row.displayStatus ??
      deriveInvoiceDisplayStatus({ ...row, amountPaid: 0 });
    return (
      <StatusPill
        status={shown}
        label={tList(shown)}
        variant={
          row.status === InvoiceStatus.VOID
            ? "muted"
            : documentStatusVariant(row.status, {
                overdue: shown === InvoiceDisplayStatus.OVERDUE,
                partialPayment: shown === InvoiceDisplayStatus.PARTLY_PAID,
              })
        }
        className={`whitespace-nowrap ${row.status === InvoiceStatus.VOID ? "line-through" : ""}`}
      />
    );
  };
  const dueCell = (row: RecentInvoice): JSX.Element =>
    row.dueDate ? (
      <Span
        className={
          row.isOverdue
            ? "whitespace-nowrap font-medium text-destructive"
            : "whitespace-nowrap text-foreground"
        }
      >
        {formatDocDate(row.dueDate, locale)}
      </Span>
    ) : (
      <Span className="text-muted-foreground">-</Span>
    );
  const money = (amount: number, code: string, muted = false): JSX.Element => (
    <Span
      className={`whitespace-nowrap tabular-nums ${muted ? "text-muted-foreground" : ""}`}
    >
      {formatMoney(amount, code, locale)}
    </Span>
  );

  const numberCell = (row: RecentInvoice): JSX.Element => (
    <Span className="whitespace-nowrap text-muted-foreground">
      {invoiceNumber(row)}
    </Span>
  );
  const openCell = (row: RecentInvoice): JSX.Element => (
    <Span
      className={`whitespace-nowrap tabular-nums ${row.amountDue > 0 ? (row.isOverdue ? "font-semibold text-destructive" : "font-semibold") : "text-muted-foreground"}`}
    >
      {formatMoney(row.amountDue, row.currency, locale)}
    </Span>
  );

  const customerCell = (name: string | null): JSX.Element => (
    <Span
      className={`block max-w-64 truncate ${name ? "font-semibold" : "text-muted-foreground"}`}
    >
      {name ?? t("widget.noCustomer")}
    </Span>
  );
  const estimateStatus = (row: RecentEstimate): JSX.Element => (
    <StatusPill
      status={row.status}
      variant={documentStatusVariant(row.status)}
      label={tPayment(row.status)}
      className="whitespace-nowrap"
    />
  );
  // The step a quote is waiting for; the others wait for the customer.
  const estimateStep = (row: RecentEstimate): JSX.Element | null => {
    if (!isInteractive) {
      return null;
    }
    if (row.status === EstimateStatus.ACCEPTED) {
      return (
        <Button
          type="button"
          size="sm"
          onClick={(event): void => {
            event.stopPropagation();
            makeInvoice(row.id);
          }}
        >
          {t("widget.quoteMakeInvoice")}
        </Button>
      );
    }
    return row.status === EstimateStatus.DRAFT ? (
      <Button
        type="button"
        size="sm"
        variant="outline"
        onClick={(event): void => {
          event.stopPropagation();
          sendEstimate(row.id);
        }}
      >
        {t("widget.quoteSend")}
      </Button>
    ) : null;
  };

  return (
    <WidgetShell layout="page">
      {header}
      <FormAlertWidget field={{}} />

      <KpiGrid columns={5}>
        <KpiTile
          wrapLabel
          label={t("widget.openInvoices")}
          value={data.openInvoices.total}
          format="currency"
          currency={currency}
          locale={locale}
          hint={hint(data.openInvoices.count, "open")}
          onClick={isInteractive ? (): void => openInvoices() : undefined}
        />
        <KpiTile
          wrapLabel
          label={t("widget.overdue")}
          value={data.overdueInvoices.total}
          format="currency"
          currency={currency}
          locale={locale}
          tone={data.overdueInvoices.count > 0 ? "negative" : "default"}
          hint={hint(data.overdueInvoices.count, "overdue")}
          onClick={
            isInteractive ? (): void => openInvoices("overdue") : undefined
          }
        />
        <KpiTile
          wrapLabel
          label={t("widget.unpaidBills")}
          value={data.unpaidBills.total}
          format="currency"
          currency={currency}
          locale={locale}
          hint={hint(data.unpaidBills.count, "unpaid")}
          onClick={isInteractive ? openBills : undefined}
        />
        <KpiTile
          wrapLabel
          label={t("widget.draftInvoices")}
          value={data.draftInvoices.count}
          locale={locale}
          hint={t("widget.draftHint")}
          onClick={
            isInteractive
              ? (): void => openInvoices(InvoiceStatus.DRAFT)
              : undefined
          }
        />
        <KpiTile
          wrapLabel
          label={t("widget.estimatesSent")}
          value={data.estimates.sentCount}
          locale={locale}
          hint={[
            estimateAmounts || null,
            data.estimates.draftCount === 1
              ? t("widget.estimateDraftOne")
              : t("widget.estimateDrafts", {
                  count: data.estimates.draftCount,
                }),
          ]
            .filter(Boolean)
            .join(" · ")}
          onClick={
            isInteractive
              ? (): void => openEstimates(EstimateStatus.SENT)
              : undefined
          }
        />
      </KpiGrid>
      {isInteractive && (
        <Div className="flex flex-wrap gap-2">
          {[
            {
              label: t("widget.allInvoices"),
              open: (): void => openInvoices(),
            },
            {
              label: t("widget.allEstimates"),
              open: (): void => openEstimates(),
            },
            { label: t("widget.allBills"), open: openBills },
          ].map(({ label, open }) => (
            <Button
              key={label}
              type="button"
              variant="outline"
              size="sm"
              className="min-h-10"
              onClick={open}
            >
              {label}
              <ArrowRight className="ms-1 h-3.5 w-3.5" />
            </Button>
          ))}
        </Div>
      )}

      <Div className="flex min-w-0 flex-col gap-6">
        <Div className="flex min-w-0 flex-col gap-3">
          <Div className="flex items-center justify-between gap-2">
            <Span className="text-base font-semibold">
              {t("widget.recentInvoices")}
            </Span>
            {isInteractive && data.recentInvoices.length > 0 && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="min-h-10"
                onClick={(): void => openInvoices()}
              >
                {t("widget.allInvoices")}
                <ArrowRight className="ml-1 h-3.5 w-3.5" />
              </Button>
            )}
          </Div>
          {data.recentInvoices.length === 0 ? (
            <EmptyBlock
              icon={<FileText className="h-6 w-6" />}
              title={t("widget.noRecentInvoices")}
              message={t("widget.noRecentInvoicesHint")}
              action={
                isInteractive
                  ? { label: t("widget.newInvoice"), onClick: newInvoice }
                  : undefined
              }
            />
          ) : (
            <RecordTable
              label={t("widget.recentInvoices")}
              columns={[
                { id: "customer", label: t("widget.columns.customer") },
                { id: "number", label: t("widget.columns.number") },
                { id: "due", label: t("widget.due") },
                { id: "status", label: t("widget.columns.status") },
                {
                  id: "total",
                  label: t("widget.columns.total"),
                  numeric: true,
                },
                { id: "open", label: t("widget.columns.open"), numeric: true },
              ]}
              rows={data.recentInvoices.map((row) => ({
                id: row.id,
                onOpen: isInteractive
                  ? (): void => openInvoice(row.id)
                  : undefined,
                cells: {
                  customer: customerCell(row.customerName),
                  number: numberCell(row),
                  due: dueCell(row),
                  status: invoiceStatus(row),
                  total: money(Number(row.amount), row.currency),
                  open: openCell(row),
                },
              }))}
              compact={
                <Div className="overflow-hidden rounded-lg border bg-card">
                  {data.recentInvoices.map((row) => (
                    <ListItem
                      key={row.id}
                      className="min-h-14 rounded-none border-0 border-b last:border-b-0"
                      title={row.customerName ?? t("widget.noCustomer")}
                      subtitle={[
                        invoiceNumber(row),
                        row.dueDate
                          ? `${t("widget.due")} ${formatDocDate(row.dueDate, locale)}`
                          : null,
                      ]
                        .filter(Boolean)
                        .join(" · ")}
                      badges={invoiceStatus(row)}
                      trailing={
                        <Span className="font-semibold tabular-nums text-foreground">
                          {formatMoney(
                            Number(row.amount),
                            row.currency,
                            locale,
                          )}
                        </Span>
                      }
                      onClick={
                        isInteractive
                          ? (): void => openInvoice(row.id)
                          : undefined
                      }
                    />
                  ))}
                </Div>
              }
            />
          )}
        </Div>

        <Div className="min-w-0">
          <Div className="flex min-w-0 flex-col gap-3">
            <Div className="flex items-center justify-between gap-2">
              <Span className="text-base font-semibold">
                {t("widget.recentEstimates")}
              </Span>
              {isInteractive && data.estimates.recent.length > 0 && (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="min-h-10"
                  onClick={(): void => openEstimates()}
                >
                  {t("widget.allEstimates")}
                  <ArrowRight className="ml-1 h-3.5 w-3.5" />
                </Button>
              )}
            </Div>
            {data.estimates.recent.length === 0 ? (
              <EmptyBlock
                icon={<FileText className="h-6 w-6" />}
                title={t("widget.noRecentEstimates")}
                message={t("widget.noRecentEstimatesHint")}
                action={
                  isInteractive
                    ? { label: t("widget.newEstimate"), onClick: newEstimate }
                    : undefined
                }
              />
            ) : (
              <RecordTable
                label={t("widget.recentEstimates")}
                columns={[
                  { id: "customer", label: t("widget.columns.customer") },
                  { id: "number", label: t("widget.columns.number") },
                  { id: "until", label: t("widget.validUntilLabel") },
                  { id: "status", label: t("widget.columns.status") },
                  {
                    id: "total",
                    label: t("widget.columns.total"),
                    numeric: true,
                  },
                  ...(isInteractive
                    ? [{ id: "step", label: "", numeric: true }]
                    : []),
                ]}
                rows={data.estimates.recent.map((row) => ({
                  id: row.id,
                  onOpen: isInteractive
                    ? (): void => openEstimate(row.id)
                    : undefined,
                  cells: {
                    customer: customerCell(row.customerName),
                    number: quoteNumberCell(row.estimateNumber),
                    until: row.validUntil
                      ? formatDocDate(row.validUntil, locale)
                      : "",
                    status: estimateStatus(row),
                    total: money(row.total, row.currency),
                    step: estimateStep(row),
                  },
                }))}
                compact={
                  <Div className="overflow-hidden rounded-lg border bg-card">
                    {data.estimates.recent.map((row) => (
                      <Div
                        key={row.id}
                        className="flex flex-col border-b last:border-b-0"
                      >
                        <ListItem
                          className="min-h-14 rounded-none border-0"
                          title={row.customerName ?? t("widget.noCustomer")}
                          subtitle={[
                            row.estimateNumber,
                            row.validUntil
                              ? t("widget.validUntil", {
                                  date: formatDocDate(row.validUntil, locale),
                                })
                              : null,
                          ]
                            .filter(Boolean)
                            .join(" · ")}
                          badges={estimateStatus(row)}
                          trailing={
                            <Span className="font-semibold tabular-nums text-foreground">
                              {formatMoney(row.total, row.currency, locale)}
                            </Span>
                          }
                          onClick={
                            isInteractive
                              ? (): void => openEstimate(row.id)
                              : undefined
                          }
                        />
                        {estimateStep(row) && (
                          <Div className="px-3 pb-3">{estimateStep(row)}</Div>
                        )}
                      </Div>
                    ))}
                  </Div>
                }
              />
            )}
          </Div>
        </Div>
      </Div>
    </WidgetShell>
  );
}
