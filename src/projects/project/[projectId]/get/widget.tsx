"use client";

import { KpiGrid } from "next-vibe/ui/components/analytics";
import { Button } from "next-vibe/ui/components/button";
import { DetailField, DetailGrid } from "next-vibe/ui/components/detail-grid";
import { Div } from "next-vibe/ui/components/div";
import { MetricCard } from "next-vibe/ui/components/metric-card";
import { RecordTable } from "next-vibe/ui/components/record-table";
import { SectionGroup } from "next-vibe/ui/components/section-group";
import { Span } from "next-vibe/ui/components/span";
import { AdminRecordDetail } from "next-vibe/unified-ui/_shared/admin-record-detail";
import {
  formatDocDate,
  formatMoney,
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

import { CustomFieldEntity } from "@/companies/custom-fields/enum";
import { RecordCustomFieldsPanel } from "@/companies/custom-fields/values/widget";
import { InvoiceStatus } from "@/payment/enum";
import { scopedTranslation as paymentTranslation } from "@/payment/i18n";

import {
  ProjectBillingMode,
  ProjectInvoiceMode,
  ProjectStatus,
} from "../../../enum";
import {
  formatBillingPeriod,
  ProjectsBackButton,
  useHoursLabel,
} from "../../../shared/widget-parts";
import type definition from "./definition";

const STATUS_VARIANT = {
  [ProjectStatus.ACTIVE]: "success",
  [ProjectStatus.ON_HOLD]: "warning",
  [ProjectStatus.DONE]: "muted",
  [ProjectStatus.CANCELLED]: "muted",
} as const;

export function ProjectGetWidget(): JSX.Element {
  const data = useWidgetValue<typeof definition.GET>();
  const navigation = useWidgetNavigation();
  const interactive = useWidgetIsInteractive();
  const t = useWidgetTranslation<typeof definition.GET>();
  const locale = useWidgetLocale();
  const hours = useHoursLabel();
  const payment = paymentTranslation.scopedT(locale).t;

  const response = useWidgetResponse();

  if (!data || response?.success === false) {
    return (
      <AdminRecordDetail
        title={t("projectGet.title")}
        backButton={<ProjectsBackButton />}
        state={
          response?.success === false
            ? { kind: "error", title: response.message }
            : { kind: "loading", label: t("widget.loading") }
        }
      />
    );
  }

  const projectId = data.id;
  const money = (amount: number): string =>
    formatMoney(amount, data.currency, locale);
  const day = (value: string | null): string | null =>
    value ? formatDocDate(value, locale) : null;
  const edit = (): void => {
    void import("../update/definition").then((def) =>
      navigation.push(def.default.PATCH, { urlPathParams: { projectId } }),
    );
  };
  const archive = (): void => {
    void import("../archive/definition").then((def) =>
      navigation.push(def.default.POST, { urlPathParams: { projectId } }),
    );
  };
  const invoice = (): void => {
    void import("../invoice/definition").then((def) =>
      navigation.push(def.default.POST, {
        urlPathParams: { projectId },
        data: {
          mode:
            data.billingMode === ProjectBillingMode.FIXED_PRICE
              ? ProjectInvoiceMode.MILESTONE
              : ProjectInvoiceMode.HOURS,
        },
      }),
    );
  };
  const tasks = (): void => {
    void import("../../../task/list/definition").then((def) =>
      navigation.push(def.default.GET, {
        data: { companyId: data.companyId, projectId },
      }),
    );
  };
  const timesheets = (): void => {
    void import("../../../timesheet/list/definition").then((def) =>
      navigation.push(def.default.GET, {
        data: { companyId: data.companyId, projectId },
      }),
    );
  };
  const logTime = (): void => {
    void import("../../../timesheet/create/definition").then((def) =>
      navigation.push(def.default.POST, { data: { projectId } }),
    );
  };
  const openInvoice = (invoiceId: string): void => {
    void import("@/payment/invoice/[invoiceId]/get/definition").then((def) =>
      navigation.push(def.default.GET, { urlPathParams: { invoiceId } }),
    );
  };

  const billable = data.billingMode !== ProjectBillingMode.NON_BILLABLE;
  const canBill =
    data.canInvoice &&
    data.partnerId !== null &&
    ((data.billingMode === ProjectBillingMode.TIME_AND_MATERIALS &&
      data.toInvoiceHours > 0) ||
      data.billingMode === ProjectBillingMode.FIXED_PRICE);

  return (
    <AdminRecordDetail
      locale={locale}
      title={data.name}
      subtitle={
        [data.code, data.partnerName].filter(Boolean).join(" · ") || undefined
      }
      status={
        data.overdue
          ? {
              status: data.status,
              variant: "warning",
              label: t("enums.inbox.overdue"),
            }
          : {
              status: data.status,
              variant: STATUS_VARIANT[data.status],
              label: t(data.status),
            }
      }
      backButton={<ProjectsBackButton />}
      primaryAction={
        canBill
          ? {
              key: "invoice",
              label: t("widget.createInvoice"),
              onClick: invoice,
            }
          : { key: "tasks", label: t("widget.openTasks"), onClick: tasks }
      }
      secondaryActions={[
        { key: "log", label: t("widget.logTime"), onClick: logTime },
        ...(canBill
          ? [{ key: "tasks", label: t("widget.tasks"), onClick: tasks }]
          : []),
        ...(data.canWrite
          ? [{ key: "edit", label: t("widget.edit"), onClick: edit }]
          : []),
        {
          key: "timesheets",
          label: t("widget.timesheets"),
          onClick: timesheets,
        },
      ]}
      moreActions={
        data.canWrite &&
        (data.status === ProjectStatus.ACTIVE ||
          data.status === ProjectStatus.ON_HOLD)
          ? [
              {
                key: "archive",
                label: t("widget.closeProject"),
                onClick: archive,
                destructive: true,
              },
            ]
          : undefined
      }
    >
      <KpiGrid columns={billable ? 4 : 2}>
        <MetricCard
          label={t("response.tasksOpen")}
          value={t("widget.openOfTotal", {
            open: String(data.tasksOpen),
            total: String(data.tasksTotal),
          })}
          onClick={tasks}
        />
        <MetricCard
          label={t("response.hoursLogged")}
          value={hours(data.hoursLogged)}
          description={
            data.budgetHours === null
              ? undefined
              : t("widget.hoursOfBudget", {
                  logged: hours(data.hoursLogged),
                  budget: hours(data.budgetHours),
                })
          }
          onClick={timesheets}
        />
        {billable ? (
          <MetricCard
            label={t("response.toInvoiceAmount")}
            value={money(data.toInvoiceAmount)}
            description={hours(data.toInvoiceHours)}
          />
        ) : null}
        {billable ? (
          <MetricCard
            label={t("widget.includedAmount")}
            value={money(data.invoicedAmount)}
          />
        ) : null}
      </KpiGrid>
      <Div className="grid min-w-0 items-start gap-4 @3xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <Div className="flex min-w-0 flex-col gap-4">
          <SectionGroup title={t("widget.sectionProject")}>
            {data.description ? (
              <Span className="block pb-3 text-sm whitespace-pre-line">
                {data.description}
              </Span>
            ) : null}
            <DetailGrid columns={2}>
              <DetailField
                label={t("fields.partnerId.label")}
                value={data.partnerName}
              />
              <DetailField
                label={t("fields.managerEmployeeId.label")}
                value={data.managerName}
              />
              <DetailField
                label={t("fields.billingMode.label")}
                value={t(data.billingMode)}
              />
              <DetailField
                label={
                  data.billingMode === ProjectBillingMode.FIXED_PRICE
                    ? t("fields.fixedPrice.label")
                    : t("fields.hourlyRate.label")
                }
                value={
                  data.billingMode === ProjectBillingMode.FIXED_PRICE
                    ? data.fixedPrice === null
                      ? null
                      : money(data.fixedPrice)
                    : data.hourlyRate === null
                      ? null
                      : money(data.hourlyRate)
                }
              />
              <DetailField
                label={t("fields.startDate.label")}
                value={day(data.startDate)}
              />
              <DetailField
                label={t("fields.endDate.label")}
                value={day(data.endDate)}
              />
              <DetailField
                label={t("response.billableHours")}
                value={hours(data.billableHours)}
              />
              <DetailField
                label={t("widget.includedHours")}
                value={hours(data.invoicedHours)}
              />
            </DetailGrid>
          </SectionGroup>
          <SectionGroup title={t("widget.sectionInvoices")}>
            {data.invoices.length === 0 ? (
              <Span className="text-sm text-muted-foreground">
                {t("widget.noInvoices")}
              </Span>
            ) : (
              <RecordTable
                label={t("widget.sectionInvoices")}
                columns={[
                  { id: "number", label: t("response.invoiceNumber") },
                  { id: "status", label: t("response.invoiceStatus") },
                  { id: "date", label: t("response.createdAt") },
                  { id: "period", label: t("response.billedPeriod") },
                  {
                    id: "hours",
                    label: t("fields.hours.label"),
                    numeric: true,
                  },
                ]}
                rows={data.invoices.map((row) => ({
                  id: row.invoiceId,
                  onOpen: () => openInvoice(row.invoiceId),
                  cells: {
                    number:
                      row.status === InvoiceStatus.DRAFT ? "" : row.number,
                    status: payment(row.status),
                    date: formatDocDate(row.createdAt, locale),
                    period:
                      row.periodStart && row.periodEnd
                        ? formatBillingPeriod(
                            row.periodStart,
                            row.periodEnd,
                            locale,
                          )
                        : "",
                    hours: hours(row.hours),
                  },
                }))}
                compact={
                  <Div className="divide-y rounded-sm border">
                    {data.invoices.map((row) => (
                      <Button
                        key={row.invoiceId}
                        type="button"
                        variant="ghost"
                        className="h-auto w-full justify-between gap-3 rounded-none px-3 py-2 text-start text-sm font-normal"
                        onClick={() => openInvoice(row.invoiceId)}
                      >
                        <Span className="min-w-0 flex flex-col whitespace-normal">
                          <Span>
                            {row.status === InvoiceStatus.DRAFT
                              ? payment(row.status)
                              : [row.number, payment(row.status)].join(" · ")}
                          </Span>
                          {row.periodStart && row.periodEnd && (
                            <Span className="text-xs text-muted-foreground">
                              {t("response.billedPeriod")}{" "}
                              {formatBillingPeriod(
                                row.periodStart,
                                row.periodEnd,
                                locale,
                              )}
                            </Span>
                          )}
                        </Span>
                        <Span className="tabular-nums text-muted-foreground">
                          {hours(row.hours)}
                        </Span>
                      </Button>
                    ))}
                  </Div>
                }
              />
            )}
          </SectionGroup>
        </Div>
        {data.profitability ? (
          <SectionGroup title={t("response.profitability")}>
            <DetailGrid columns={1}>
              <DetailField
                label={t("response.revenue")}
                value={formatMoney(
                  data.profitability.revenue,
                  data.profitability.currency,
                  locale,
                )}
              />
              <DetailField
                label={t("response.cost")}
                value={formatMoney(
                  data.profitability.cost,
                  data.profitability.currency,
                  locale,
                )}
              />
              <DetailField
                label={t("response.margin")}
                value={formatMoney(
                  data.profitability.margin,
                  data.profitability.currency,
                  locale,
                )}
              />
              {billable && data.toInvoiceAmount > 0 ? (
                <Span className="text-sm text-muted-foreground">
                  {t("widget.notInvoicedYet", {
                    amount: money(data.toInvoiceAmount),
                  })}
                </Span>
              ) : null}
              {data.profitability.costUnknownHours > 0 ? (
                <DetailField
                  label={t("response.costUnknownHours")}
                  value={t("widget.costUnknown", {
                    hours: hours(data.profitability.costUnknownHours),
                  })}
                />
              ) : null}
            </DetailGrid>
          </SectionGroup>
        ) : null}
      </Div>
      {interactive ? (
        <RecordCustomFieldsPanel
          companyId={data.companyId}
          entity={CustomFieldEntity.PROJECT}
          recordId={projectId}
        />
      ) : null}
    </AdminRecordDetail>
  );
}
