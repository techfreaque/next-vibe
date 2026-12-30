"use client";

import { DetailField, DetailGrid } from "next-vibe/ui/components/detail-grid";
import { Div } from "next-vibe/ui/components/div";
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
import { formatCentsDecimal } from "../parser";
import type definition from "./definition";
import { PayrollPayments } from "./payments/widget";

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
        push(endpoint.GET, {
          data: {
            companyId: batch.companyId,
            bookedFrom: `${batch.payrollPeriod}-01`,
            status: "all",
            statementId: "all",
          },
        }),
    );
  };
  const openPayrollList = (): void => {
    void import("../list/definition").then(({ default: endpoint }) =>
      push(endpoint.GET, { data: { companyId: batch.companyId } }),
    );
  };
  const month = formatDocMonth(batch.payrollPeriod, locale);
  const canManage = interactive && batch.canManage;
  const bookAction =
    canManage && batch.status === "RECONCILED"
      ? batch.mappingConfigured
        ? {
            key: "post",
            label: t("list.widget.postAction"),
            onClick: (): void => post("POST"),
          }
        : {
            key: "setup",
            label: t("statement.setupAccounts"),
            onClick: openPayrollList,
          }
      : undefined;
  return (
    <AdminRecordDetail
      wideBody
      title={month}
      subtitle={batch.sourceFileName ?? undefined}
      status={{
        status: batch.status,
        label: t(
          batch.status === "RECONCILED"
            ? "import.widget.reconciledTitle"
            : payrollBatchStatusLabelKey(batch.status),
        ),
        variant: payrollBatchStatusVariant(batch.status),
      }}
      moreActions={[
        ...(bookAction ? [bookAction] : []),
        ...(interactive
          ? [{ key: "bank", label: t("statement.viewBank"), onClick: openBank }]
          : []),
        ...(canManage && batch.status === "POSTED"
          ? [
              {
                key: "reverse",
                label: t("list.widget.reverseAction"),
                onClick: () => post("REVERSE"),
              },
            ]
          : []),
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

        <PayrollPayments key={batch.id} batch={batch} canManage={canManage} />
        <SectionGroup
          title={t("statement.otherDetails")}
          collapsible
          defaultOpen={false}
        >
          <DetailGrid columns={3}>
            <DetailField
              label={t("list.response.payDate")}
              value={formatDocDate(batch.payDate, locale)}
            />
            <DetailField
              label={t("list.response.employeeCount")}
              value={batch.people.length || batch.employeeCount}
            />
            <DetailField
              label={t("list.response.isBalanced")}
              value={t(
                batch.isBalanced
                  ? "list.widget.balancedYes"
                  : "list.widget.balancedNo",
              )}
            />
          </DetailGrid>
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
          <SectionGroup
            title={t("list.widget.previewHeading")}
            collapsible
            defaultOpen={false}
          >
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
          </SectionGroup>
        )}
      </Div>
    </AdminRecordDetail>
  );
}
