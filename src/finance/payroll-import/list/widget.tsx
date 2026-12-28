"use client";

import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { EmptyBlock } from "next-vibe/ui/components/empty-block";
import { Plus } from "next-vibe/ui/components/icons/Plus";
import { ListItem } from "next-vibe/ui/components/list-item";
import { LoadingBlock } from "next-vibe/ui/components/loading-block";
import { ResultBanner } from "next-vibe/ui/components/result-banner";
import { SectionGroup } from "next-vibe/ui/components/section-group";
import { Span } from "next-vibe/ui/components/span";
import { StatusPill } from "next-vibe/ui/components/status-pill";
import { P } from "next-vibe/ui/components/typography";
import { WidgetHeader } from "next-vibe/ui/components/widget-header";
import { WidgetShell } from "next-vibe/ui/components/widget-shell";
import {
  formatDocDate,
  formatDocMonth,
  formatMoney,
} from "next-vibe/unified-ui/_shared/format-money";
import {
  useWidgetForm,
  useWidgetIsInteractive,
  useWidgetLocale,
  useWidgetNavigation,
  useWidgetResponseOnly,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { EntityPickerFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/entity-picker-field/widget";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import { type JSX, useState } from "react";

import {
  PAYROLL_BATCH_STATUSES,
  type PayrollBatchStatus,
  payrollBatchStatusLabelKey,
  payrollBatchStatusVariant,
  payrollLegLabelKey,
  type PayrollPostAction,
} from "../enum";
import { formatCentsDecimal } from "../parser";
import type definition from "./definition";

type Batch = NonNullable<
  typeof definition.GET.types.ResponseOutput
>["batches"][number];

export function PayrollImportListWidget({
  field,
}: {
  field: (typeof definition.GET)["fields"];
}): JSX.Element {
  const data = useWidgetValue<typeof definition.GET>();
  const form = useWidgetForm<typeof definition.GET>();
  const { push } = useWidgetNavigation();
  const t = useWidgetTranslation<typeof definition.GET>();
  const locale = useWidgetLocale();
  const responseOnly = useWidgetResponseOnly();
  const interactive = useWidgetIsInteractive() && !responseOnly;
  const currentStatus = form.watch("status");
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const money = (cents: number, currency: string): string =>
    formatMoney(formatCentsDecimal(cents), currency, locale);

  const openImport = (): void => {
    void (async (): Promise<void> => {
      const def = await import("../import/definition");
      push(def.default.POST, {
        data: data?.selectedCompanyId
          ? {
              companyId: data.selectedCompanyId,
              currency: data.selectedCompanyCurrency ?? undefined,
              payDate: new Date().toISOString().slice(0, 10),
              payrollPeriod: new Date().toISOString().slice(0, 7),
            }
          : undefined,
      });
    })();
  };

  const openMapping = (): void => {
    void (async (): Promise<void> => {
      const def = await import("./definition");
      const legs = data?.mappingLegs ?? [];
      const pick = (leg: string): string | undefined => {
        const entry = legs.find((item) => item.legKey === leg);
        return entry?.accountId ?? entry?.suggestedAccountId ?? undefined;
      };
      const gross = pick("GROSS_WAGE_EXPENSE");
      const employerSocial = pick("EMPLOYER_SOCIAL_EXPENSE");
      const employerHealth = pick("EMPLOYER_HEALTH_EXPENSE");
      const net = pick("NET_WAGES_PAYABLE");
      const tax = pick("INCOME_TAX_PAYABLE");
      const social = pick("SOCIAL_FUND_PAYABLE");
      const health = pick("HEALTH_FUND_PAYABLE");
      push(def.default.POST, {
        data: data?.selectedCompanyId
          ? {
              companyId: data.selectedCompanyId,
              grossWageExpenseAccountId: gross,
              employerSocialExpenseAccountId: employerSocial,
              employerHealthExpenseAccountId: employerHealth,
              netWagesPayableAccountId: net,
              incomeTaxPayableAccountId: tax,
              socialFundPayableAccountId: social,
              healthFundPayableAccountId: health,
              otherDeductionsPayableAccountId: pick("OTHER_DEDUCTIONS_PAYABLE"),
            }
          : undefined,
      });
    })();
  };

  const openPostAction = (batchId: string, action: PayrollPostAction): void => {
    void (async (): Promise<void> => {
      const def = await import("../[batchId]/post/definition");
      push(def.default.POST, {
        urlPathParams: { batchId },
        data: { action },
      });
    })();
  };

  const setStatusFilter = (status: PayrollBatchStatus | undefined): void => {
    form.setValue("status", status, { shouldDirty: true });
    form.setValue("page", 1, { shouldDirty: true });
  };

  const setPage = (page: number): void => {
    form.setValue("page", page, { shouldDirty: true });
  };

  const renderBatchDetails = (batch: Batch): JSX.Element => (
    <Div className="flex flex-col gap-3 border-t pt-3">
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
            <Span className="font-medium">{money(cents, batch.currency)}</Span>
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
              <Span className="font-medium">
                {money(leg.amountCents, batch.currency)}
              </Span>
            </Div>
          ))}
        </Div>
      )}
    </Div>
  );

  return (
    <WidgetShell layout="page">
      <WidgetHeader
        size="page"
        title={t("list.title")}
        subtitle={t("list.description")}
        actions={
          interactive && data?.canManage && data.selectedCompanyId ? (
            <Div className="flex flex-wrap items-center gap-2">
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={openMapping}
              >
                {t("list.widget.configureAccounts")}
              </Button>
              <Button type="button" size="sm" onClick={openImport}>
                <Plus className="h-4 w-4" aria-hidden="true" />
                {t("list.widget.importPayroll")}
              </Button>
            </Div>
          ) : undefined
        }
      />

      {interactive && (
        <Div className="flex flex-col gap-3">
          <EntityPickerFieldWidget
            fieldName="companyId"
            field={field.children.companyId}
          />
          <Div className="flex flex-wrap items-center gap-1.5">
            <Button
              type="button"
              size="sm"
              variant={currentStatus === undefined ? "default" : "outline"}
              onClick={() => setStatusFilter(undefined)}
            >
              {t("list.widget.allStatuses")}
            </Button>
            {PAYROLL_BATCH_STATUSES.map((status) => (
              <Button
                key={status}
                type="button"
                size="sm"
                variant={currentStatus === status ? "default" : "outline"}
                onClick={() => setStatusFilter(status)}
              >
                {t(payrollBatchStatusLabelKey(status))}
              </Button>
            ))}
          </Div>
        </Div>
      )}

      <FormAlertWidget field={{}} />

      {!data ? (
        <LoadingBlock />
      ) : (
        <Div className="flex flex-col gap-6">
          {data.selectedCompanyId && !data.mappingConfigured && (
            <ResultBanner
              variant="info"
              title={t("list.widget.mappingEmptyTitle")}
              message={t("list.widget.mappingEmptyMessage")}
            >
              {interactive && data.canManage && (
                <Button
                  type="button"
                  size="sm"
                  className="self-start"
                  onClick={openMapping}
                >
                  {t("list.widget.chooseAccounts")}
                </Button>
              )}
            </ResultBanner>
          )}

          <SectionGroup title={t("list.widget.batchesHeading")}>
            {data.batches.length === 0 ? (
              <EmptyBlock
                title={t("list.widget.emptyTitle")}
                message={t("list.widget.emptyMessage")}
              />
            ) : (
              <Div className="flex flex-col gap-3">
                {data.batches.map((batch) => {
                  const isOpen = expandedId === batch.id;
                  return (
                    <Div key={batch.id} className="flex flex-col gap-2">
                      <ListItem
                        title={`${batch.batchNumber} · ${formatDocMonth(batch.payrollPeriod, locale)}`}
                        subtitle={
                          batch.sourceFileName
                            ? `${batch.sourceFileName} · ${batch.currency}`
                            : batch.currency
                        }
                        badges={
                          <StatusPill
                            status={batch.status}
                            label={t(payrollBatchStatusLabelKey(batch.status))}
                            variant={payrollBatchStatusVariant(batch.status)}
                          />
                        }
                        meta={
                          <>
                            <Span className="font-medium text-foreground">
                              {`${t("list.response.totalNetPayable")}: ${money(batch.totalNetPayableCents, batch.currency)}`}
                            </Span>
                            <Span>
                              {`${t("list.response.totalGross")}: ${money(batch.totalGrossCents, batch.currency)}`}
                            </Span>
                            <Span>
                              {t("list.widget.employeesCount", {
                                count: batch.employeeCount,
                              })}
                            </Span>
                            <Span>
                              {t("list.widget.payDateLabel", {
                                date: formatDocDate(batch.payDate, locale),
                              })}
                            </Span>
                            <Span>
                              {batch.isBalanced
                                ? t("list.widget.balancedYes")
                                : t("list.widget.balancedNo")}
                            </Span>
                          </>
                        }
                        actions={
                          interactive ? (
                            <Div className="flex flex-wrap items-center gap-1.5">
                              <Button
                                type="button"
                                size="sm"
                                variant="outline"
                                onClick={() =>
                                  setExpandedId(isOpen ? null : batch.id)
                                }
                              >
                                {isOpen
                                  ? t("list.widget.hideDetails")
                                  : t("list.widget.details")}
                              </Button>
                              {data.canManage &&
                                batch.status === "RECONCILED" &&
                                data.mappingConfigured && (
                                  <Button
                                    type="button"
                                    size="sm"
                                    onClick={() =>
                                      openPostAction(batch.id, "POST")
                                    }
                                  >
                                    {t("list.widget.postAction")}
                                  </Button>
                                )}
                              {data.canManage && batch.status === "POSTED" && (
                                <Button
                                  type="button"
                                  size="sm"
                                  variant="outline"
                                  onClick={() =>
                                    openPostAction(batch.id, "REVERSE")
                                  }
                                >
                                  {t("list.widget.reverseAction")}
                                </Button>
                              )}
                            </Div>
                          ) : undefined
                        }
                      />
                      {isOpen && renderBatchDetails(batch)}
                    </Div>
                  );
                })}

                {interactive && data.pageCount > 1 && (
                  <Div className="flex items-center justify-between border-t pt-3">
                    <Span className="text-xs text-muted-foreground">
                      {t("list.widget.pageInfo", {
                        page: data.currentPage,
                        total: data.pageCount,
                      })}
                    </Span>
                    <Div className="flex items-center gap-2">
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        disabled={data.currentPage <= 1}
                        onClick={() => setPage(data.currentPage - 1)}
                      >
                        {t("list.widget.previous")}
                      </Button>
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        disabled={data.currentPage >= data.pageCount}
                        onClick={() => setPage(data.currentPage + 1)}
                      >
                        {t("list.widget.next")}
                      </Button>
                    </Div>
                  </Div>
                )}
              </Div>
            )}
          </SectionGroup>

          {data.mappingLegs.some(
            (leg) => leg.accountCode ?? leg.suggestedAccountCode,
          ) && (
            <SectionGroup
              title={t("list.widget.mappingHeading")}
              subtitle={t("list.widget.mappingSubtitle")}
            >
              <Div className="grid grid-cols-1 gap-2 md:grid-cols-2">
                {data.mappingLegs.map((leg) => (
                  <Div
                    key={leg.legKey}
                    className="flex items-center justify-between gap-3 rounded-md border px-2.5 py-1.5 text-xs"
                  >
                    <Span className="font-medium">
                      {t(payrollLegLabelKey(leg.legKey))}
                    </Span>
                    <Span className="text-muted-foreground">
                      {leg.accountCode
                        ? `${leg.accountCode} ${leg.accountName ?? ""}`
                        : leg.suggestedAccountCode
                          ? t("list.widget.suggestedLabel", {
                              code: leg.suggestedAccountCode,
                            })
                          : t("list.widget.notMapped")}
                    </Span>
                  </Div>
                ))}
              </Div>
            </SectionGroup>
          )}

          {data.selectedCompanyId &&
            (data.profileStatus === "NOT_CONFIGURED" ? (
              <ResultBanner
                variant="warning"
                title={t("list.widget.profileNotConfiguredTitle")}
                message={t("list.widget.profileNotConfiguredMessage")}
              />
            ) : (
              <ResultBanner
                variant="warning"
                title={t("list.widget.profileDraftTitle")}
                message={t("list.widget.profileDraftMessage")}
              />
            ))}

          <P className="text-xs text-muted-foreground">{data.disclaimer}</P>
        </Div>
      )}
    </WidgetShell>
  );
}
