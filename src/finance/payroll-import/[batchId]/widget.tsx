"use client";

import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { RecordTable } from "next-vibe/ui/components/record-table";
import { ResultBanner } from "next-vibe/ui/components/result-banner";
import { SectionGroup } from "next-vibe/ui/components/section-group";
import { Span } from "next-vibe/ui/components/span";
import { P } from "next-vibe/ui/components/typography";
import { AdminRecordDetail } from "next-vibe/unified-ui/_shared/admin-record-detail";
import {
  formatDocDate,
  formatDocMonth,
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

import {
  payrollBatchStatusLabelKey,
  payrollBatchStatusVariant,
  payrollLegLabelKey,
  type PayrollPostAction,
} from "../enum";
import { formatCentsDecimal, payrollPaymentAmounts } from "../parser";
import type definition from "./definition";

export function PayrollBatchWidget(): JSX.Element {
  const batch = useWidgetValue<typeof definition.GET>();
  const t = useWidgetTranslation<typeof definition.GET>();
  const locale = useWidgetLocale();
  const { push } = useWidgetNavigation();
  const interactive = useWidgetIsInteractive();
  if (!batch) {
    return (
      <AdminRecordDetail
        title={t("list.widget.details")}
        state={{ kind: "loading", label: t("list.widget.details") }}
      />
    );
  }

  const money = (cents: number, currency: string): string =>
    formatMoney(formatCentsDecimal(cents), currency, locale);
  const post = (action: PayrollPostAction): void => {
    void import("./post/definition").then(({ default: endpoint }) =>
      push(endpoint.POST, {
        urlPathParams: { batchId: batch.id },
        data: { action },
      }),
    );
  };
  const openBank = (): void => {
    void import("@/finance/bank/list/definition").then(
      ({ default: endpoint }) =>
        push(endpoint.GET, { data: { companyId: batch.companyId } }),
    );
  };
  const openPayrollList = (): void => {
    void import("../list/definition").then(({ default: endpoint }) =>
      push(endpoint.GET, { data: { companyId: batch.companyId } }),
    );
  };
  const paymentAmounts = payrollPaymentAmounts(batch);
  const paymentRows = (
    [
      "NET_WAGES_PAYABLE",
      "INCOME_TAX_PAYABLE",
      "SOCIAL_FUND_PAYABLE",
      "HEALTH_FUND_PAYABLE",
      "OTHER_DEDUCTIONS_PAYABLE",
    ] as const
  ).filter((key) => paymentAmounts[key] > 0);
  const month = formatDocMonth(batch.payrollPeriod, locale);
  const canManage = interactive && batch.canManage;
  return (
    <AdminRecordDetail
      wideBody
      title={month}
      subtitle={batch.sourceFileName ?? undefined}
      status={{
        status: batch.status,
        label: t(payrollBatchStatusLabelKey(batch.status)),
        variant: payrollBatchStatusVariant(batch.status),
      }}
      primaryAction={
        canManage && batch.status === "RECONCILED"
          ? batch.mappingConfigured
            ? {
                key: "post",
                label: t("list.widget.postAction"),
                onClick: () => post("POST"),
              }
            : {
                key: "setup",
                label: t("statement.setupAccounts"),
                onClick: openPayrollList,
              }
          : interactive && batch.status === "POSTED"
            ? { key: "bank", label: t("statement.viewBank"), onClick: openBank }
            : undefined
      }
      secondaryActions={
        canManage && batch.status === "POSTED"
          ? [
              {
                key: "reverse",
                label: t("list.widget.reverseAction"),
                onClick: () => post("REVERSE"),
              },
            ]
          : undefined
      }
      facts={[
        {
          key: "date",
          label: t("list.response.payDate"),
          value: formatDocDate(batch.payDate, locale),
        },
        {
          key: "employees",
          label: t("list.response.employeeCount"),
          value: batch.employeeCount,
        },
        {
          key: "balanced",
          label: t("list.response.isBalanced"),
          value: batch.isBalanced
            ? t("list.widget.balancedYes")
            : t("list.widget.balancedNo"),
        },
      ]}
      technicalDetails={[
        {
          key: "reference",
          label: t("list.response.batchNumber"),
          value: batch.batchNumber,
        },
        ...(batch.sourceSha256
          ? [
              {
                key: "checksum",
                label: t("list.response.sourceSha256"),
                value: batch.sourceSha256,
              },
            ]
          : []),
      ]}
    >
      <Div className="flex flex-col gap-3">
        {!batch.isBalanced && (
          <ResultBanner
            variant="warning"
            title={t("list.widget.discrepancyHeading")}
            message={t("list.widget.discrepancyMessage", {
              amount: money(Math.abs(batch.discrepancyCents), batch.currency),
            })}
          >
            <Div className="flex flex-col gap-1 text-xs">
              {batch.discrepantLines.map((line) => (
                <Span key={`${batch.id}-${line.employeeRef}`}>
                  {`${line.employeeRef}: ${money(line.lineDiscrepancyCents, batch.currency)}`}
                </Span>
              ))}
            </Div>
          </ResultBanner>
        )}

        <Div className="grid items-start gap-3 @3xl:grid-cols-2">
          <SectionGroup
            title={t("statement.payments")}
            className="@3xl:order-2"
          >
            <P className="text-sm text-muted-foreground">
              {t("statement.paymentExplanation")}
            </P>
            <Div className="divide-y">
              {paymentRows.map((key) => (
                <Div
                  key={key}
                  className="flex items-start justify-between gap-3 py-2 text-sm"
                >
                  <Span>
                    {key === "NET_WAGES_PAYABLE"
                      ? t("statement.staffPayment")
                      : t(payrollLegLabelKey(key))}
                  </Span>
                  <Span className="shrink-0 font-medium tabular-nums">
                    {money(paymentAmounts[key], batch.currency)}
                  </Span>
                </Div>
              ))}
            </Div>
            {interactive && batch.status !== "POSTED" && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="self-start"
                onClick={openBank}
              >
                {t("statement.viewBank")}
              </Button>
            )}
          </SectionGroup>
          {batch.people.length > 0 && (
            <SectionGroup
              title={t("statement.people")}
              className="@3xl:order-1"
            >
              <RecordTable
                plain
                compact={
                  <Div className="divide-y">
                    {batch.people.map((person) => (
                      <Div
                        key={person.employeeRef}
                        className="flex flex-col gap-1 py-2 text-sm"
                      >
                        <Span className="font-medium">
                          {person.employeeRef}
                        </Span>
                        <Div className="flex flex-wrap justify-between gap-x-3">
                          <Span className="text-muted-foreground">
                            {t("statement.employerCost")}
                          </Span>
                          <Span className="tabular-nums">
                            {money(person.employerCostCents, batch.currency)}
                          </Span>
                        </Div>
                        <Div className="flex flex-wrap justify-between gap-x-3">
                          <Span className="text-muted-foreground">
                            {t("statement.staffPayment")}
                          </Span>
                          <Span className="tabular-nums">
                            {money(person.netPayableCents, batch.currency)}
                          </Span>
                        </Div>
                      </Div>
                    ))}
                  </Div>
                }
                label={t("statement.people")}
                columns={[
                  { id: "person", label: t("list.response.employeeRef") },
                  {
                    id: "cost",
                    label: t("statement.employerCost"),
                    numeric: true,
                  },
                  {
                    id: "net",
                    label: t("statement.staffPayment"),
                    numeric: true,
                  },
                ]}
                rows={batch.people.map((person) => ({
                  id: person.employeeRef,
                  cells: {
                    person: person.employeeRef,
                    cost: money(person.employerCostCents, batch.currency),
                    net: money(person.netPayableCents, batch.currency),
                  },
                }))}
              />
            </SectionGroup>
          )}
        </Div>
        <SectionGroup
          title={t("statement.otherDetails")}
          collapsible
          defaultOpen={false}
        >
          <Div className="grid grid-cols-2 gap-2 text-xs md:grid-cols-4">
            {(
              [
                ["list.response.totalGross", batch.totalGrossCents],
                [
                  "list.response.totalEmployerSocial",
                  batch.totalEmployerSocialCents,
                ],
                [
                  "list.response.totalEmployerHealth",
                  batch.totalEmployerHealthCents,
                ],
                [
                  "list.response.totalEmployeeSocial",
                  batch.totalEmployeeSocialCents,
                ],
                [
                  "list.response.totalEmployeeHealth",
                  batch.totalEmployeeHealthCents,
                ],
                ["list.response.totalIncomeTax", batch.totalIncomeTaxCents],
                [
                  "list.response.totalOtherDeductions",
                  batch.totalOtherDeductionsCents,
                ],
                ["list.response.totalNetPayable", batch.totalNetPayableCents],
              ] as const
            ).map(([labelKey, cents]) => (
              <Div key={labelKey} className="flex flex-col">
                <Span className="text-muted-foreground">{t(labelKey)}</Span>
                <Span className="font-medium">
                  {money(cents, batch.currency)}
                </Span>
              </Div>
            ))}
          </Div>
          {batch.notes && <P className="text-sm">{batch.notes}</P>}
        </SectionGroup>

        {batch.glPreview.length > 0 && (
          <Div className="flex flex-col gap-1">
            <P className="text-sm font-medium">
              {t("list.widget.previewHeading")}
            </P>
            {batch.glPreview.map((leg) => (
              <Div
                key={`${batch.id}-${leg.legKey}`}
                className="flex items-center justify-between gap-3 rounded-md border px-2.5 py-1.5 text-xs"
              >
                <Span>
                  {`${leg.side === "DEBIT" ? t("list.widget.sideDebit") : t("list.widget.sideCredit")} · ${t(payrollLegLabelKey(leg.legKey))}`}
                </Span>
                <Span className="shrink-0 font-medium">
                  {money(leg.amountCents, batch.currency)}
                </Span>
              </Div>
            ))}
          </Div>
        )}
      </Div>
    </AdminRecordDetail>
  );
}
