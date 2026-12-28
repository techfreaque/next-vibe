"use client";

import { Button } from "next-vibe/ui/components/button";
import { DetailField, DetailGrid } from "next-vibe/ui/components/detail-grid";
import { Div } from "next-vibe/ui/components/div";
import { EmptyBlock } from "next-vibe/ui/components/empty-block";
import { ChevronLeft } from "next-vibe/ui/components/icons/ChevronLeft";
import { Plus } from "next-vibe/ui/components/icons/Plus";
import { Wallet } from "next-vibe/ui/components/icons/Wallet";
import { ListItem } from "next-vibe/ui/components/list-item";
import { MetricCard } from "next-vibe/ui/components/metric-card";
import { RecordTable } from "next-vibe/ui/components/record-table";
import { ResultBanner } from "next-vibe/ui/components/result-banner";
import { SectionGroup } from "next-vibe/ui/components/section-group";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "next-vibe/ui/components/select";
import { Span } from "next-vibe/ui/components/span";
import { StatusPill } from "next-vibe/ui/components/status-pill";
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
  useWidgetResponseOnly,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import { type JSX, useEffect } from "react";

import journalEntryGetDef from "@/chart-of-accounts/journal/[entryId]/get/definition";
import { useToolCompanyId } from "@/companies/_shared/workspace-company-context";
import { DocumentScopePicker } from "@/finance/document-list-ui";

import postInstalmentDef from "../[facilityId]/post-instalment/definition";
import debtCreateDef from "../create/definition";
import {
  DEBT_FACILITY_STATUSES,
  DEBT_FACILITY_TYPES,
  type DebtFacilityStatus,
  type DebtFacilityType,
  type DebtInstalmentStatus,
} from "../enum";
import type definition from "./definition";

const ALL_FILTER = "__all__";

function isFacilityType(value: string): value is DebtFacilityType {
  return DEBT_FACILITY_TYPES.some((item) => item === value);
}

function isFacilityStatus(value: string): value is DebtFacilityStatus {
  return DEBT_FACILITY_STATUSES.some((item) => item === value);
}

function facilityStatusVariant(
  status: DebtFacilityStatus,
): "success" | "warning" | "muted" {
  if (status === "PAID_OFF") {
    return "success";
  }
  if (status === "ACTIVE") {
    return "warning";
  }
  return "muted";
}

function instalmentStatusVariant(
  status: DebtInstalmentStatus | "CANCELLED",
): "success" | "warning" | "muted" {
  if (status === "POSTED") {
    return "success";
  }
  if (status === "SCHEDULED") {
    return "warning";
  }
  return "muted";
}

export function DebtListWidget(): JSX.Element {
  const data = useWidgetValue<typeof definition.GET>();
  const form = useWidgetForm<typeof definition.GET>();
  const navigation = useWidgetNavigation();
  const t = useWidgetTranslation<typeof definition.GET>();
  const locale = useWidgetLocale();
  const interactive = useWidgetIsInteractive();
  const responseOnly = useWidgetResponseOnly();
  const showActions = interactive && !responseOnly;
  const toolCompanyId = useToolCompanyId();
  const companyId = form.watch("companyId") ?? toolCompanyId;
  const facilityType = form.watch("facilityType");
  const status = form.watch("status");

  useEffect(() => {
    if (!showActions || !toolCompanyId) {
      return;
    }
    if (form.getValues("companyId") !== toolCompanyId) {
      form.setValue("companyId", toolCompanyId, {
        shouldDirty: false,
        shouldValidate: true,
      });
    }
  }, [form, showActions, toolCompanyId]);

  const scoped =
    data && (companyId ?? data.scopeCompanyId) === data.scopeCompanyId
      ? data
      : undefined;

  const openJournal = (entryId: string): void => {
    navigation.push(journalEntryGetDef.GET, {
      urlPathParams: { entryId },
    });
  };

  const openCreate = (): void => {
    navigation.push(debtCreateDef.POST, {
      data: companyId ? { companyId } : undefined,
    });
  };

  const openPostInstalment = (
    facilityId: string,
    instalmentId: string,
    dueDate: string,
  ): void => {
    if (!companyId) {
      return;
    }
    navigation.push(postInstalmentDef.POST, {
      urlPathParams: { facilityId },
      data: {
        companyId,
        instalmentId,
        postingDate: dueDate,
      },
    });
  };

  const facilities = scoped?.facilities ?? [];
  const currencyTotals = scoped?.currencyTotals ?? [];
  const canWrite = scoped?.canWrite ?? false;

  return (
    <WidgetShell layout="page">
      <WidgetHeader
        size="page"
        title={t("list.title")}
        subtitle={t("list.description")}
        backButton={
          showActions && navigation.canGoBack ? (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => navigation.pop()}
            >
              <ChevronLeft className="h-4 w-4" />
              {t("list.back")}
            </Button>
          ) : undefined
        }
        actions={
          showActions && companyId && canWrite ? (
            <Button type="button" size="sm" onClick={openCreate}>
              <Plus className="h-4 w-4" />
              {t("list.createAction")}
            </Button>
          ) : undefined
        }
      />

      <FormAlertWidget field={{}} />

      {showActions && (
        <Div className="flex flex-wrap items-end gap-3">
          {!toolCompanyId && (
            <Div className="min-w-[220px] flex-1">
              <DocumentScopePicker
                kind="company"
                required
                value={companyId}
                onSelect={(next) => {
                  form.setValue("companyId", next, {
                    shouldDirty: true,
                    shouldValidate: true,
                  });
                }}
              />
            </Div>
          )}
          <Div className="min-w-[180px]">
            <Select
              value={facilityType ?? ALL_FILTER}
              onValueChange={(value) => {
                form.setValue(
                  "facilityType",
                  value === ALL_FILTER || !isFacilityType(value)
                    ? undefined
                    : value,
                  { shouldDirty: true },
                );
              }}
            >
              <SelectTrigger>
                <SelectValue placeholder={t("list.allTypes")} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={ALL_FILTER}>{t("list.allTypes")}</SelectItem>
                {DEBT_FACILITY_TYPES.map((item) => (
                  <SelectItem key={item} value={item}>
                    {t(`facilityType.${item}`)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Div>
          <Div className="min-w-[160px]">
            <Select
              value={status ?? ALL_FILTER}
              onValueChange={(value) => {
                form.setValue(
                  "status",
                  value === ALL_FILTER || !isFacilityStatus(value)
                    ? undefined
                    : value,
                  { shouldDirty: true },
                );
              }}
            >
              <SelectTrigger>
                <SelectValue placeholder={t("list.allStatuses")} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={ALL_FILTER}>
                  {t("list.allStatuses")}
                </SelectItem>
                {DEBT_FACILITY_STATUSES.map((item) => (
                  <SelectItem key={item} value={item}>
                    {t(`facilityStatus.${item}`)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Div>
        </Div>
      )}

      {!companyId && (
        <EmptyBlock
          icon={<Wallet className="h-5 w-5" />}
          title={t("list.title")}
          message={t("list.pickCompany")}
        />
      )}

      {companyId && scoped && facilities.length === 0 && (
        <EmptyBlock
          icon={<Wallet className="h-5 w-5" />}
          title={t("list.title")}
          message={t("list.empty")}
          action={
            showActions && canWrite
              ? {
                  label: t("list.createAction"),
                  onClick: openCreate,
                }
              : undefined
          }
        />
      )}

      {companyId && scoped && currencyTotals.length > 0 && (
        <SectionGroup
          title={t("list.currencyTotalsTitle")}
          subtitle={t("list.currencyTotalsHint")}
        >
          <Div className="flex flex-col gap-3">
            {currencyTotals.map((ct) => (
              <Div
                key={ct.currency}
                className="grid gap-3 @sm:grid-cols-2 @lg:grid-cols-4"
              >
                <MetricCard
                  label={`${ct.currency} · ${t("fields.facilities")}`}
                  value={t("list.facilitiesCount", {
                    active: String(ct.activeCount),
                    total: String(ct.facilityCount),
                  })}
                />
                <MetricCard
                  label={`${ct.currency} · ${t("list.remainingPrincipal")}`}
                  value={formatMoney(
                    ct.remainingPrincipal,
                    ct.currency,
                    locale,
                  )}
                />
                <MetricCard
                  label={`${ct.currency} · ${t("list.remainingInterest")}`}
                  value={formatMoney(ct.remainingInterest, ct.currency, locale)}
                />
                <MetricCard
                  label={`${ct.currency} · ${t("list.totalScheduledOutflow")}`}
                  value={formatMoney(
                    ct.totalScheduledOutflow,
                    ct.currency,
                    locale,
                  )}
                />
              </Div>
            ))}
          </Div>
        </SectionGroup>
      )}

      {companyId && scoped && facilities.length > 0 && (
        <Div className="flex flex-col gap-6">
          {facilities.map((facility) => (
            <SectionGroup
              key={facility.id}
              title={`${facility.facilityNumber} · ${facility.name}`}
              subtitle={
                <Div className="flex flex-wrap items-center gap-2">
                  <Span className="text-xs text-muted-foreground">
                    {facility.nextDueInstalment
                      ? t("list.nextDueLabel", {
                          number: String(
                            facility.nextDueInstalment.instalmentNumber,
                          ),
                          date: formatDocDate(
                            facility.nextDueInstalment.dueDate,
                            locale,
                          ),
                          amount: formatMoney(
                            facility.nextDueInstalment.totalPayment,
                            facility.currency,
                            locale,
                          ),
                        })
                      : t("list.noUpcomingInstalment")}
                  </Span>
                  <StatusPill
                    status={facility.status}
                    variant={facilityStatusVariant(facility.status)}
                    label={t(`facilityStatus.${facility.status}`)}
                  />
                  {facility.leaseSummary?.isDraftPolicyReview && (
                    <StatusPill
                      status="DRAFT"
                      variant="warning"
                      label={t("list.leaseDraftBadge")}
                    />
                  )}
                  {showActions &&
                    canWrite &&
                    facility.status === "ACTIVE" &&
                    facility.nextDueInstalment && (
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          if (!facility.nextDueInstalment) {
                            return;
                          }
                          openPostInstalment(
                            facility.id,
                            facility.nextDueInstalment.id,
                            facility.nextDueInstalment.dueDate,
                          );
                        }}
                      >
                        {t("list.postInstalmentAction")}
                      </Button>
                    )}
                </Div>
              }
            >
              <Div className="flex flex-col gap-4">
                <DetailGrid>
                  <DetailField
                    label={t("fields.facilityType")}
                    value={t(`facilityType.${facility.facilityType}`)}
                  />
                  <DetailField
                    label={t("fields.lenderName")}
                    value={facility.lenderName}
                  />
                  <DetailField
                    label={t("fields.amortizationMethod")}
                    value={t(
                      `amortizationMethod.${facility.amortizationMethod}`,
                    )}
                  />
                  <DetailField
                    label={t("fields.dayCountBasis")}
                    value={t(`dayCountBasis.${facility.dayCountBasis}`)}
                  />
                  <DetailField
                    label={t("fields.principalAmount")}
                    value={formatMoney(
                      facility.principalAmount,
                      facility.currency,
                      locale,
                    )}
                  />
                  <DetailField
                    label={t("fields.annualInterestRatePercent")}
                    value={`${facility.annualInterestRatePercent}%`}
                  />
                  <DetailField
                    label={t("list.remainingPrincipal")}
                    value={formatMoney(
                      facility.remainingPrincipal,
                      facility.currency,
                      locale,
                    )}
                  />
                  <DetailField
                    label={t("list.remainingInterest")}
                    value={formatMoney(
                      facility.remainingInterest,
                      facility.currency,
                      locale,
                    )}
                  />
                  <DetailField
                    label={t("fields.instalments")}
                    value={t("list.progress", {
                      posted: String(facility.postedCount),
                      total: String(facility.termMonths),
                    })}
                  />
                </DetailGrid>

                {facility.leaseSummary && (
                  <Div className="flex flex-col gap-3">
                    <ResultBanner
                      variant="warning"
                      title={t("list.leaseSectionTitle")}
                      message={t("list.leaseDraftNotice")}
                    />
                    <DetailGrid>
                      <DetailField
                        label={t("fields.presentValue")}
                        value={formatMoney(
                          facility.leaseSummary.presentValue,
                          facility.currency,
                          locale,
                        )}
                      />
                      <DetailField
                        label={t("fields.initialRouAsset")}
                        value={formatMoney(
                          facility.leaseSummary.initialRouAsset,
                          facility.currency,
                          locale,
                        )}
                      />
                      <DetailField
                        label={t("fields.monthlyRouAmortization")}
                        value={formatMoney(
                          facility.leaseSummary.monthlyRouAmortization,
                          facility.currency,
                          locale,
                        )}
                      />
                      <DetailField
                        label={t("fields.totalInterestUnwinding")}
                        value={formatMoney(
                          facility.leaseSummary.totalInterestUnwinding,
                          facility.currency,
                          locale,
                        )}
                      />
                    </DetailGrid>
                  </Div>
                )}

                <RecordTable
                  label={t("list.instalmentsTitle")}
                  columns={[
                    {
                      id: "instalmentNumber",
                      label: t("fields.instalmentNumber"),
                    },
                    { id: "dueDate", label: t("fields.dueDate") },
                    { id: "openingBalance", label: t("fields.openingBalance") },
                    {
                      id: "principalPayment",
                      label: t("fields.principalPayment"),
                    },
                    {
                      id: "interestPayment",
                      label: t("fields.interestPayment"),
                    },
                    { id: "totalPayment", label: t("fields.totalPayment") },
                    { id: "closingBalance", label: t("fields.closingBalance") },
                    { id: "status", label: t("fields.status") },
                    { id: "action", label: t("fields.journalEntryNumber") },
                  ]}
                  rows={facility.instalments.map((inst) => {
                    const statusCell = (
                      <StatusPill
                        status={inst.status}
                        variant={instalmentStatusVariant(inst.status)}
                        label={t(`instalmentStatus.${inst.status}`)}
                      />
                    );
                    let actionCell: JSX.Element | string = "—";
                    if (inst.journalEntryId) {
                      actionCell = showActions ? (
                        <Button
                          type="button"
                          variant="link"
                          size="sm"
                          onClick={() => {
                            if (inst.journalEntryId) {
                              openJournal(inst.journalEntryId);
                            }
                          }}
                        >
                          {inst.journalEntryNumber ?? t("list.openJournal")}
                        </Button>
                      ) : (
                        <Span>
                          {inst.journalEntryNumber ?? inst.journalEntryId}
                        </Span>
                      );
                    } else if (
                      showActions &&
                      canWrite &&
                      facility.status === "ACTIVE" &&
                      inst.status === "SCHEDULED"
                    ) {
                      actionCell = (
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() =>
                            openPostInstalment(
                              facility.id,
                              inst.id,
                              inst.dueDate,
                            )
                          }
                        >
                          {t("list.postInstalmentAction")}
                        </Button>
                      );
                    }

                    return {
                      id: inst.id,
                      cells: {
                        instalmentNumber: String(inst.instalmentNumber),
                        dueDate: formatDocDate(inst.dueDate, locale),
                        openingBalance: formatMoney(
                          inst.openingBalance,
                          facility.currency,
                          locale,
                        ),
                        principalPayment: formatMoney(
                          inst.principalPayment,
                          facility.currency,
                          locale,
                        ),
                        interestPayment: formatMoney(
                          inst.interestPayment,
                          facility.currency,
                          locale,
                        ),
                        totalPayment: formatMoney(
                          inst.totalPayment,
                          facility.currency,
                          locale,
                        ),
                        closingBalance: formatMoney(
                          inst.closingBalance,
                          facility.currency,
                          locale,
                        ),
                        status: statusCell,
                        action: actionCell,
                      },
                    };
                  })}
                  compact={
                    <Div className="flex flex-col gap-2">
                      {facility.instalments.map((inst) => (
                        <ListItem
                          key={inst.id}
                          title={`#${inst.instalmentNumber} · ${formatDocDate(inst.dueDate, locale)}`}
                          subtitle={[
                            t(`instalmentStatus.${inst.status}`),
                            `${t("fields.principalPayment")}: ${formatMoney(inst.principalPayment, facility.currency, locale)}`,
                            `${t("fields.interestPayment")}: ${formatMoney(inst.interestPayment, facility.currency, locale)}`,
                          ].join(" · ")}
                          meta={formatMoney(
                            inst.totalPayment,
                            facility.currency,
                            locale,
                          )}
                        />
                      ))}
                    </Div>
                  }
                />
              </Div>
            </SectionGroup>
          ))}
        </Div>
      )}
    </WidgetShell>
  );
}
