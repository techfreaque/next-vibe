"use client";

import { stableIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { Span } from "next-vibe/ui/components/span";
import { H2 } from "next-vibe/ui/components/typography";
import { WidgetHeader } from "next-vibe/ui/components/widget-header";
import { WidgetShell } from "next-vibe/ui/components/widget-shell";
import {
  formatDocDate,
  formatMoney,
} from "next-vibe/unified-ui/_shared/format-money";
import {
  useWidgetForm,
  useWidgetIsInteractive,
  useWidgetLocale,
  useWidgetNavigation,
  useWidgetResponse,
  useWidgetResponseOnly,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { resolveEndpoint } from "next-vibe/unified-ui/hooks/resolve-endpoint";
import { Icon } from "next-vibe/unified-ui/widgets/form-fields/icon-field/icon-component";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import type { JSX } from "react";

import { DocumentScopePicker } from "@/finance/document-list-ui";

import type { AttentionItemKey } from "./constants";
import type definition from "./definition";
import type { AttentionItem } from "./definition";

const ITEM_ICONS = {
  overdueInvoices: "receipt",
  billsToApprove: "file-text",
  billsToPay: "banknote",
  bankLinesToBook: "wallet",
  documentsToReview: "inbox",
  mailBillsToReview: "mail",
  expenseReportsToApprove: "credit-card",
  draftJournalEntries: "pencil",
  taxFilingsDue: "calendar",
  unresolvedErrors: "alert-triangle",
  openSupportTickets: "message-square",
  subscriptionsCanceledToday: "x-circle",
  failedPayments: "credit-card",
} as const satisfies Record<AttentionItemKey, string>;

/** Items that warn rather than inform: money or deadlines already late. */
const URGENT_KEYS: ReadonlySet<AttentionItemKey> = new Set([
  "overdueInvoices",
  "taxFilingsDue",
  "unresolvedErrors",
  "failedPayments",
]);

export function WorkspaceAttentionWidget(): JSX.Element {
  const data = useWidgetValue<typeof definition.GET>();
  const t = useWidgetTranslation<typeof definition.GET>();
  const locale = useWidgetLocale();
  const { push } = useWidgetNavigation();
  const form = useWidgetForm<typeof definition.GET>();
  const response = useWidgetResponse();
  const responseOnly = useWidgetResponseOnly();
  const interactive = useWidgetIsInteractive();
  const embedded = interactive && responseOnly;
  const isInteractive = interactive && !responseOnly;
  const companyId = form.watch("companyId");
  const items = data?.items ?? [];

  const navigate = (route: string, args?: AttentionItem["args"]): void => {
    void resolveEndpoint(route)
      .catch(() => null)
      .then((endpoint) => {
        if (endpoint) {
          push(endpoint, { data: args });
        }
        return undefined;
      });
  };

  const detail = (item: AttentionItem): string | undefined => {
    if (item.amount !== undefined && item.currency) {
      return formatMoney(item.amount, item.currency, locale);
    }
    if (item.dueDate) {
      return t("widget.nextDue", {
        date: formatDocDate(item.dueDate, locale),
      });
    }
    return undefined;
  };

  const setupRoutes = {
    customer: "contacts-partner-create",
    invoice: "payment_invoice_create_POST",
    bank: "bank-statement-import",
  };
  const companyArgs = data?.selectedCompanyId
    ? { companyId: data.selectedCompanyId }
    : undefined;
  const report = data?.performance;
  const forecast = data?.forecast;
  const money = (amount: number, currency: string): string =>
    formatMoney(amount, currency, locale);
  const number = new Intl.NumberFormat(stableIntlLocale(locale));

  return (
    <WidgetShell
      layout={embedded ? "compact" : "page"}
      padding={embedded ? "none" : "md"}
      className="min-w-0"
    >
      {!embedded && <WidgetHeader size="page" title={t("title")} />}
      {isInteractive && (
        <Div className="flex min-w-0 flex-wrap items-center gap-2">
          <DocumentScopePicker
            kind="company"
            required
            appliedLabel={data?.selectedCompanyName}
            value={companyId ?? data?.selectedCompanyId ?? undefined}
            onSelect={(id) =>
              form.setValue("companyId", id, { shouldDirty: true })
            }
          />
        </Div>
      )}
      <FormAlertWidget field={{}} />
      {response?.success !== false && !data && (
        <Span className="text-sm text-muted-foreground">
          {t("widget.loading")}
        </Span>
      )}
      {data && (
        <Div className="grid min-w-0 items-start gap-4 xl:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
          <Div className="flex min-w-0 flex-col gap-4">
            {embedded && data.setup && data.setup.length > 0 && (
              <Div className="rounded-xl border bg-card">
                <H2 className="border-b px-4 py-3 text-lg font-semibold">
                  {t("widget.setup")}
                </H2>
                {data.setup.map((step, index) => (
                  <Div
                    key={step}
                    className="flex items-center justify-between gap-3 border-b px-4 py-3 last:border-b-0"
                  >
                    <Span className="text-sm font-medium">
                      {t(`widget.setupSteps.${step}`)}
                    </Span>
                    <Button
                      size="sm"
                      variant={index === 0 ? "default" : "outline"}
                      onClick={() => navigate(setupRoutes[step], companyArgs)}
                    >
                      {t("widget.start")}
                    </Button>
                  </Div>
                ))}
              </Div>
            )}
            <Div className="min-w-0 overflow-hidden rounded-xl border bg-card">
              {embedded && (
                <H2 className="border-b px-4 py-3 text-lg font-semibold">
                  {t("title")}
                </H2>
              )}
              {items.length === 0 ? (
                <Div className="flex items-center gap-2 p-4">
                  <Icon
                    icon="check-circle"
                    className="size-4 shrink-0 text-success"
                  />
                  <Span className="text-sm text-muted-foreground">
                    {t("widget.empty")}
                  </Span>
                </Div>
              ) : (
                items.map((item, index) => {
                  const extra = detail(item);
                  const urgent = URGENT_KEYS.has(item.key);
                  const label = t(`items.${item.key}`);
                  return (
                    <Div
                      key={item.key}
                      className="flex min-w-0 items-center gap-3 border-b px-3 py-3 last:border-b-0 sm:px-4"
                    >
                      <Div
                        className={
                          urgent
                            ? "rounded-lg bg-destructive/10 p-2 text-destructive"
                            : "rounded-lg bg-primary/10 p-2 text-primary"
                        }
                      >
                        <Icon
                          icon={ITEM_ICONS[item.key]}
                          className="size-4 shrink-0"
                        />
                      </Div>
                      <Div className="flex min-w-0 flex-1 flex-col gap-0.5">
                        <Span className="text-sm font-semibold tabular-nums">
                          {number.format(item.count)} {label}
                        </Span>
                        {extra && (
                          <Span className="text-xs text-muted-foreground tabular-nums">
                            {extra}
                          </Span>
                        )}
                      </Div>
                      {interactive && (
                        <Button
                          size="sm"
                          variant={index === 0 ? "default" : "outline"}
                          onClick={() => navigate(item.alias, item.args)}
                          aria-label={`${t("widget.review")} ${label}`}
                        >
                          {t(`widget.actions.${item.key}`)}
                        </Button>
                      )}
                    </Div>
                  );
                })
              )}
            </Div>
          </Div>
          {embedded && (report || forecast) && (
            <Div className="flex min-w-0 flex-col gap-4">
              {report && (
                <Div className="overflow-hidden rounded-xl border bg-card">
                  <Div className="border-b px-4 py-3">
                    <H2 className="text-lg font-semibold">
                      {t("widget.performance")}
                    </H2>
                    <Span className="text-xs text-muted-foreground">
                      {new Intl.DateTimeFormat(stableIntlLocale(locale), {
                        dateStyle: "medium",
                        timeZone: "UTC",
                      }).formatRange(
                        new Date(report.from),
                        new Date(report.to),
                      )}
                      {` (${report.currency})`}
                    </Span>
                  </Div>
                  {(["revenue", "expenses", "profit"] as const).map((field) => (
                    <Div
                      key={field}
                      className={
                        field === "profit"
                          ? "flex justify-between gap-3 bg-muted px-4 py-3 text-sm font-semibold"
                          : "flex justify-between gap-3 border-b px-4 py-3 text-sm"
                      }
                    >
                      <Span>{t(`widget.performanceRows.${field}`)}</Span>
                      <Span className="font-semibold tabular-nums">
                        {money(report[field], report.currency)}
                      </Span>
                    </Div>
                  ))}
                </Div>
              )}
              {forecast && (
                <Div className="overflow-hidden rounded-xl border bg-card">
                  <Div className="border-b px-4 py-3">
                    <H2 className="text-lg font-semibold">
                      {t("widget.forecast")}
                    </H2>
                    <Span className="text-xs text-muted-foreground">
                      {t("widget.through", {
                        date: formatDocDate(forecast.through, locale),
                      })}
                    </Span>
                  </Div>
                  {(["incoming", "outgoing"] as const).map((key) => {
                    const amounts = forecast[key];
                    return (
                      amounts && (
                        <Div
                          key={key}
                          className="flex justify-between gap-3 px-4 py-3 text-sm"
                        >
                          <Button
                            variant="link"
                            size="unset"
                            onClick={() =>
                              navigate(
                                key === "incoming"
                                  ? "payment-invoice-list"
                                  : "payment-bill-list",
                                companyArgs,
                              )
                            }
                          >
                            {t(`widget.forecastRows.${key}`)}
                          </Button>
                          <Div className="flex flex-col items-end font-semibold tabular-nums">
                            {amounts.length ? (
                              amounts.map((item) => (
                                <Span key={item.currency}>
                                  {money(item.amount, item.currency)}
                                </Span>
                              ))
                            ) : (
                              <Span>{t("widget.noneDue")}</Span>
                            )}
                          </Div>
                        </Div>
                      )
                    );
                  })}
                  {forecast.nextTaxDate && (
                    <Div className="flex justify-between gap-3 border-t px-4 py-3 text-sm">
                      <Button
                        variant="link"
                        size="unset"
                        onClick={() => navigate("tax-calendar", companyArgs)}
                      >
                        {t("widget.forecastRows.tax")}
                      </Button>
                      <Span>{formatDocDate(forecast.nextTaxDate, locale)}</Span>
                    </Div>
                  )}
                </Div>
              )}
            </Div>
          )}
        </Div>
      )}
    </WidgetShell>
  );
}
