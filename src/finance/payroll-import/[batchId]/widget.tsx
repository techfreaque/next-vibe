"use client";

import { Div } from "next-vibe/ui/components/div";
import { ResultBanner } from "next-vibe/ui/components/result-banner";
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
        popNavigationOnSuccess: 1,
      }),
    );
  };
  const canManage = interactive && batch.canManage;
  return (
    <AdminRecordDetail
      wideBody
      title={batch.batchNumber}
      subtitle={formatDocMonth(batch.payrollPeriod, locale)}
      status={{
        status: batch.status,
        label: t(payrollBatchStatusLabelKey(batch.status)),
        variant: payrollBatchStatusVariant(batch.status),
      }}
      primaryAction={
        canManage && batch.status === "RECONCILED" && batch.mappingConfigured
          ? {
              key: "post",
              label: t("list.widget.postAction"),
              onClick: () => post("POST"),
            }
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
          key: "source",
          label: t("list.response.sourceFileName"),
          value: batch.sourceFileName ?? undefined,
        },
        {
          key: "balanced",
          label: t("list.response.isBalanced"),
          value: batch.isBalanced
            ? t("list.widget.balancedYes")
            : t("list.widget.balancedNo"),
        },
      ]}
    >
      <Div className="flex flex-col gap-3">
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

        {batch.sourceSha256 && (
          <P className="break-all text-xs text-muted-foreground">
            {`${t("list.response.sourceSha256")}: ${batch.sourceSha256}`}
          </P>
        )}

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
                  {`${leg.side === "DEBIT" ? t("list.widget.sideDebit") : t("list.widget.sideCredit")} · ${leg.accountCode ?? "?"} ${leg.accountName ?? ""} · ${t(payrollLegLabelKey(leg.legKey))}`}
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
