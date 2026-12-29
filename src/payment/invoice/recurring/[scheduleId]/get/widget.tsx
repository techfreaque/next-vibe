"use client";

import { Button } from "next-vibe/ui/components/button";
import { DetailField, DetailGrid } from "next-vibe/ui/components/detail-grid";
import { Div } from "next-vibe/ui/components/div";
import { EmptyBlock } from "next-vibe/ui/components/empty-block";
import { ChevronLeft } from "next-vibe/ui/components/icons/ChevronLeft";
import { ListItem } from "next-vibe/ui/components/list-item";
import { RecordTable } from "next-vibe/ui/components/record-table";
import { ResultBanner } from "next-vibe/ui/components/result-banner";
import { SectionGroup } from "next-vibe/ui/components/section-group";
import { StatusPill } from "next-vibe/ui/components/status-pill";
import { AdminRecordDetail } from "next-vibe/unified-ui/_shared/admin-record-detail";
import {
  formatDocDate,
  formatMoney,
} from "next-vibe/unified-ui/_shared/format-money";
import {
  useWidgetIsInteractive,
  useWidgetLocale,
  useWidgetNavigation,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import type { JSX } from "react";

import { DocumentLineItems } from "@/finance/document-line-items";
import { documentStatusVariant } from "@/finance/document-status";
import { documentLineTotals } from "@/finance/product-document-lines";
import { scopedTranslation as paymentTranslation } from "@/payment/i18n";
import { scopedTranslation as productsTranslation } from "@/products/i18n";
import { salesLinePreview } from "@/sales/order/shared/lines-total";

import { RecurringStatus } from "../../enum";
import { CompanyOffNotice } from "../../shared/company-off-notice";
import { todayIso } from "../../shared/schedule-math";
import type definition from "./definition";

const STATUS_VARIANT = {
  [RecurringStatus.ACTIVE]: "success",
  [RecurringStatus.PAUSED]: "warning",
  [RecurringStatus.ENDED]: "muted",
} as const;

export function RecurringGetWidget(): JSX.Element {
  const t = useWidgetTranslation<typeof definition.GET>();
  const locale = useWidgetLocale();
  const { t: lineT } = productsTranslation.scopedT(locale);
  const { t: paymentT } = paymentTranslation.scopedT(locale);
  const data = useWidgetValue<typeof definition.GET>();
  const interactive = useWidgetIsInteractive();
  const { push, pop, canGoBack } = useWidgetNavigation();

  if (!data) {
    return (
      <AdminRecordDetail
        title={t("recurring.getTitle")}
        state={{ kind: "loading", label: t("recurring.getTitle") }}
      />
    );
  }
  const { schedule, invoices, canManage, companyEnabled } = data;
  const { id: scheduleId, companyId, status } = schedule;
  const active = status === RecurringStatus.ACTIVE;
  const overdue = active && companyEnabled && schedule.nextRunDate < todayIso();
  const money = (amount: number): string =>
    formatMoney(amount, schedule.currency, locale);
  const date = (day: string): string => formatDocDate(day, locale);

  const edit = (): void => {
    void import("../update/definition").then((module) =>
      push(module.default.PATCH, { urlPathParams: { scheduleId } }),
    );
  };
  const toggle = (isEnabled: boolean): void => {
    void import("../toggle/definition").then((module) =>
      push(module.default.POST, {
        urlPathParams: { scheduleId },
        data: { isEnabled },
        renderInModal: true,
        popNavigationOnSuccess: 1,
      }),
    );
  };
  const run = (): void => {
    void import("../../run/definition").then((module) =>
      push(module.default.POST, { data: { companyId, dryRun: true } }),
    );
  };
  const openInvoice = (invoiceId: string): void => {
    void import("../../../[invoiceId]/get/definition").then((module) =>
      push(module.default.GET, { urlPathParams: { invoiceId } }),
    );
  };
  const openCustomer = (partnerId: string): void => {
    void import("@/contacts/partner/[partnerId]/get/definition").then(
      (module) => push(module.default.GET, { urlPathParams: { partnerId } }),
    );
  };

  const editable = interactive && canManage;
  const editAction = {
    key: "edit",
    label: t("recurring.edit"),
    onClick: edit,
  };
  const lines = data.lines.map((line) => ({
    ...line,
    productId: line.productId ?? undefined,
  }));
  const totals = documentLineTotals(lines, (line) =>
    salesLinePreview(line, schedule.currency),
  );
  const pill = (state: (typeof invoices)[number]["status"]): JSX.Element => (
    <StatusPill
      status={paymentT(state)}
      variant={documentStatusVariant(state)}
    />
  );

  return (
    <AdminRecordDetail
      wideBody
      title={schedule.customerName}
      subtitle={schedule.title}
      answer={
        active
          ? t("recurring.nextOn", { date: date(schedule.nextRunDate) })
          : t(
              status === RecurringStatus.PAUSED
                ? "recurring.pausedNow"
                : "recurring.endedNow",
            )
      }
      status={{ status: t(status), variant: STATUS_VARIANT[status] }}
      backButton={
        canGoBack ? (
          <Button type="button" variant="ghost" size="sm" onClick={() => pop()}>
            <ChevronLeft className="h-4 w-4" />
            {t("recurring.listTitle")}
          </Button>
        ) : undefined
      }
      primaryAction={
        !editable
          ? undefined
          : status === RecurringStatus.PAUSED
            ? {
                key: "resume",
                label: t("recurring.resumeAction"),
                onClick: () => toggle(true),
              }
            : editAction
      }
      secondaryActions={
        !editable
          ? undefined
          : status === RecurringStatus.PAUSED
            ? [editAction]
            : active
              ? [
                  {
                    key: "pause",
                    label: t("recurring.pauseAction"),
                    onClick: () => toggle(false),
                  },
                ]
              : undefined
      }
    >
      <Div className="flex min-w-0 flex-col gap-4">
        {active && !companyEnabled && (
          <CompanyOffNotice companyId={companyId} />
        )}
        {overdue && (
          <ResultBanner
            variant="warning"
            title={t("recurring.missing", { date: date(schedule.nextRunDate) })}
            message={t("recurring.missingHint")}
          >
            {editable && (
              <Button type="button" size="sm" variant="outline" onClick={run}>
                {t("recurring.runDue")}
              </Button>
            )}
          </ResultBanner>
        )}
        <DetailGrid columns={3}>
          <DetailField
            label={t("fields.partnerId")}
            value={
              interactive && schedule.partnerId ? (
                <Button
                  type="button"
                  variant="link"
                  className="h-auto p-0 text-start whitespace-normal"
                  onClick={() =>
                    schedule.partnerId && openCustomer(schedule.partnerId)
                  }
                >
                  {schedule.customerName}
                </Button>
              ) : (
                schedule.customerName
              )
            }
          />
          <DetailField
            label={t("fields.frequency")}
            value={t(`recurring.frequency.${schedule.frequency}`)}
          />
          <DetailField
            label={t("fields.delivery")}
            value={t(`recurring.delivery.${schedule.delivery}`)}
          />
          <DetailField
            label={t("fields.endDate")}
            value={
              schedule.endDate ? date(schedule.endDate) : t("fields.noEnd")
            }
          />
          <DetailField
            label={t("fields.dueDays")}
            value={t("recurring.daysToPay", { days: schedule.dueDays })}
          />
          {schedule.notes && (
            <DetailField label={t("fields.notes")} value={schedule.notes} />
          )}
        </DetailGrid>

        <DocumentLineItems
          title={t("fields.lineItems")}
          lines={lines.map((line, index) => ({
            ...line,
            ...salesLinePreview(line, schedule.currency),
            id: String(index),
          }))}
          labels={{
            description: lineT("documentLine.item"),
            quantity: lineT("documentLine.quantity"),
            unitPrice: lineT("documentLine.unitPrice"),
            tax: lineT("documentLine.taxRate"),
            total: lineT("documentLine.total"),
          }}
          money={money}
          sums={[
            {
              key: "net",
              label: lineT("documentLine.net"),
              value: money(totals.gross - totals.tax),
            },
            {
              key: "tax",
              label: lineT("documentLine.taxRate"),
              value: money(totals.tax),
            },
            {
              key: "total",
              label: lineT("documentLine.total"),
              value: money(totals.gross),
              strong: true,
            },
          ]}
        />

        <SectionGroup title={t("fields.invoices")}>
          {invoices.length === 0 ? (
            <EmptyBlock
              title={t("recurring.noInvoices")}
              message={t("recurring.noInvoicesHint")}
            />
          ) : (
            <RecordTable
              label={t("fields.invoices")}
              columns={[
                { id: "number", label: t("fields.invoiceId") },
                { id: "date", label: t("fields.runDate") },
                { id: "status", label: t("fields.status") },
                { id: "total", label: t("fields.total"), numeric: true },
              ]}
              rows={invoices.map((invoice) => ({
                id: invoice.id,
                onOpen: interactive
                  ? (): void => openInvoice(invoice.id)
                  : undefined,
                cells: {
                  number: invoice.invoiceNumber ?? "-",
                  date: date(invoice.createdAt),
                  status: pill(invoice.status),
                  total: formatMoney(invoice.amount, invoice.currency, locale),
                },
              }))}
              compact={
                <Div className="flex flex-col gap-2">
                  {invoices.map((invoice) => (
                    <ListItem
                      key={invoice.id}
                      title={invoice.invoiceNumber ?? date(invoice.createdAt)}
                      subtitle={`${date(invoice.createdAt)} · ${paymentT(invoice.status)}`}
                      meta={formatMoney(
                        invoice.amount,
                        invoice.currency,
                        locale,
                      )}
                      onClick={
                        interactive
                          ? (): void => openInvoice(invoice.id)
                          : undefined
                      }
                    />
                  ))}
                </Div>
              }
            />
          )}
        </SectionGroup>
      </Div>
    </AdminRecordDetail>
  );
}
