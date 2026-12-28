"use client";

import { Button } from "next-vibe/ui/components/button";
import { DetailField, DetailGrid } from "next-vibe/ui/components/detail-grid";
import { Div } from "next-vibe/ui/components/div";
import { EmptyBlock } from "next-vibe/ui/components/empty-block";
import { Calendar } from "next-vibe/ui/components/icons/Calendar";
import { ChevronLeft } from "next-vibe/ui/components/icons/ChevronLeft";
import { Play } from "next-vibe/ui/components/icons/Play";
import { Plus } from "next-vibe/ui/components/icons/Plus";
import { ListItem } from "next-vibe/ui/components/list-item";
import { MetricCard } from "next-vibe/ui/components/metric-card";
import { RecordTable } from "next-vibe/ui/components/record-table";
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
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import { type JSX, useEffect } from "react";

import { useToolCompanyId } from "@/companies/_shared/workspace-company-context";
import { DocumentScopePicker } from "@/finance/document-list-ui";

import journalEntryGetDef from "../../[entryId]/get/definition";
import accrualsCreateDef from "../create/definition";
import {
  ACCRUAL_SCHEDULE_KINDS,
  ACCRUAL_SCHEDULE_STATUSES,
  type AccrualScheduleKind,
  type AccrualScheduleStatus,
} from "../enum";
import accrualsRunDef from "../run/definition";
import type definition from "./definition";

const ALL_FILTER = "__all__";

function isScheduleKind(value: string): value is AccrualScheduleKind {
  return ACCRUAL_SCHEDULE_KINDS.some((item) => item === value);
}

function isScheduleStatus(value: string): value is AccrualScheduleStatus {
  return ACCRUAL_SCHEDULE_STATUSES.some((item) => item === value);
}

export function AccrualsListWidget(): JSX.Element {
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
  const kind = form.watch("kind");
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
    navigation.push(accrualsCreateDef.POST, {
      data: companyId ? { companyId } : undefined,
    });
  };

  const openRun = (scheduleId?: string): void => {
    navigation.push(accrualsRunDef.POST, {
      data: {
        ...(companyId ? { companyId } : {}),
        ...(scheduleId ? { scheduleId } : {}),
        dryRun: true,
      },
    });
  };

  const schedules = scoped?.schedules ?? [];
  const activeSchedules = schedules.filter((s) => s.status === "ACTIVE").length;
  const postedInstallments = schedules.reduce(
    (sum, s) => sum + s.postedCount,
    0,
  );
  const pendingInstallments = schedules.reduce(
    (sum, s) => sum + s.pendingCount,
    0,
  );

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
          showActions && scoped?.canWrite !== false ? (
            <Div className="flex flex-wrap gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => openRun()}
              >
                <Play className="mr-1 h-4 w-4" />
                {t("list.runDueAction")}
              </Button>
              <Button type="button" size="sm" onClick={openCreate}>
                <Plus className="mr-1 h-4 w-4" />
                {t("list.createAction")}
              </Button>
            </Div>
          ) : undefined
        }
      />

      <FormAlertWidget field={{}} />

      {showActions && (
        <Div className="flex flex-wrap items-end gap-3 rounded-lg border bg-card p-3">
          {!toolCompanyId && (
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
          )}
          <Div className="min-w-44">
            <Select
              value={kind ?? ALL_FILTER}
              onValueChange={(value) => {
                form.setValue(
                  "kind",
                  value === ALL_FILTER || !isScheduleKind(value)
                    ? undefined
                    : value,
                  { shouldDirty: true },
                );
              }}
            >
              <SelectTrigger>
                <SelectValue placeholder={t("list.allKinds")} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={ALL_FILTER}>{t("list.allKinds")}</SelectItem>
                {ACCRUAL_SCHEDULE_KINDS.map((item) => (
                  <SelectItem key={item} value={item}>
                    {t(`kind.${item}`)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Div>
          <Div className="min-w-40">
            <Select
              value={status ?? ALL_FILTER}
              onValueChange={(value) => {
                form.setValue(
                  "status",
                  value === ALL_FILTER || !isScheduleStatus(value)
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
                {ACCRUAL_SCHEDULE_STATUSES.map((item) => (
                  <SelectItem key={item} value={item}>
                    {t(`scheduleStatus.${item}`)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Div>
        </Div>
      )}

      {!companyId && showActions ? (
        <Div className="rounded-lg border border-dashed bg-card">
          <EmptyBlock
            size="compact"
            icon={<Calendar className="h-5 w-5" />}
            title={t("list.pickCompany")}
          />
        </Div>
      ) : scoped ? (
        <>
          <Div className="grid gap-3 @sm:grid-cols-3">
            <MetricCard
              label={t("list.activeSchedules")}
              value={activeSchedules}
            />
            <MetricCard
              label={t("list.postedInstallments")}
              value={postedInstallments}
            />
            <MetricCard
              label={t("list.pendingInstallments")}
              value={pendingInstallments}
            />
          </Div>

          {schedules.length === 0 ? (
            <Div className="rounded-lg border border-dashed bg-card">
              <EmptyBlock
                size="compact"
                icon={<Calendar className="h-5 w-5" />}
                title={t("list.empty")}
              />
            </Div>
          ) : (
            <Div className="flex flex-col gap-5">
              {schedules.map((schedule) => (
                <SectionGroup
                  key={schedule.id}
                  title={`${schedule.scheduleNumber} · ${schedule.name}`}
                >
                  <Div className="flex flex-wrap items-center justify-between gap-2 pb-2">
                    <Div className="flex flex-wrap items-center gap-2">
                      <StatusPill
                        status={schedule.kind}
                        variant="info"
                        label={t(`kind.${schedule.kind}`)}
                      />
                      <StatusPill
                        status={schedule.status}
                        variant={
                          schedule.status === "COMPLETED"
                            ? "success"
                            : schedule.status === "ACTIVE"
                              ? "info"
                              : "muted"
                        }
                        label={t(`scheduleStatus.${schedule.status}`)}
                      />
                      <StatusPill
                        status={schedule.autoPost ? "auto" : "manual"}
                        variant={schedule.autoPost ? "success" : "muted"}
                        label={
                          schedule.autoPost
                            ? t("list.autoPostOn")
                            : t("list.autoPostOff")
                        }
                      />
                    </Div>
                    {showActions &&
                      scoped.canWrite &&
                      schedule.status === "ACTIVE" && (
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => openRun(schedule.id)}
                        >
                          <Play className="mr-1 h-4 w-4" />
                          {t("list.runDueAction")}
                        </Button>
                      )}
                  </Div>

                  <DetailGrid>
                    <DetailField
                      label={t("fields.debitAccountId")}
                      value={`${schedule.debitAccountCode} · ${schedule.debitAccountName}`}
                    />
                    <DetailField
                      label={t("fields.creditAccountId")}
                      value={`${schedule.creditAccountCode} · ${schedule.creditAccountName}`}
                    />
                    <DetailField
                      label={t("fields.totalAmount")}
                      value={formatMoney(
                        schedule.totalAmount,
                        schedule.currency,
                        locale,
                      )}
                    />
                    <DetailField
                      label={t("fields.evidenceReference")}
                      value={schedule.evidenceReference}
                    />
                    <DetailField
                      label={t("list.postedInstallments")}
                      value={`${t("list.progress", { posted: String(schedule.postedCount), total: String(schedule.installmentCount) })} (${formatMoney(schedule.postedAmount, schedule.currency, locale)})`}
                    />
                    <DetailField
                      label={t("list.pendingInstallments")}
                      value={formatMoney(
                        schedule.remainingAmount,
                        schedule.currency,
                        locale,
                      )}
                    />
                  </DetailGrid>

                  <RecordTable
                    label={t("list.installmentsTitle")}
                    columns={[
                      {
                        id: "installmentIndex",
                        label: t("fields.installmentIndex"),
                      },
                      { id: "periodMonth", label: t("fields.periodMonth") },
                      { id: "postingDate", label: t("fields.postingDate") },
                      { id: "amount", label: t("fields.amount") },
                      { id: "status", label: t("fields.status") },
                      {
                        id: "journalEntry",
                        label: t("fields.journalEntryNumber"),
                      },
                      { id: "lastError", label: t("fields.lastError") },
                    ]}
                    rows={schedule.installments.map((inst) => {
                      const statusCell = (
                        <StatusPill
                          status={inst.status}
                          variant={
                            inst.status === "POSTED"
                              ? "success"
                              : inst.status === "FAILED"
                                ? "danger"
                                : "warning"
                          }
                          label={t(`installmentStatus.${inst.status}`)}
                        />
                      );
                      const journalCell =
                        inst.journalEntryId && inst.journalEntryNumber ? (
                          showActions ? (
                            <Button
                              type="button"
                              variant="link"
                              size="sm"
                              className="h-auto px-0 font-mono"
                              onClick={() => {
                                if (inst.journalEntryId) {
                                  openJournal(inst.journalEntryId);
                                }
                              }}
                            >
                              {inst.journalEntryNumber}
                            </Button>
                          ) : (
                            <Span className="font-mono">
                              {inst.journalEntryNumber}
                            </Span>
                          )
                        ) : (
                          "-"
                        );
                      return {
                        id: inst.id,
                        cells: {
                          installmentIndex: String(inst.installmentIndex),
                          periodMonth: formatDocMonth(inst.periodMonth, locale),
                          postingDate: formatDocDate(inst.postingDate, locale),
                          amount: formatMoney(
                            inst.amount,
                            schedule.currency,
                            locale,
                          ),
                          status: statusCell,
                          journalEntry: journalCell,
                          lastError: inst.lastError ?? "-",
                        },
                      };
                    })}
                    compact={
                      <Div className="flex flex-col gap-2">
                        {schedule.installments.map((inst) => (
                          <ListItem
                            key={inst.id}
                            title={`#${inst.installmentIndex} · ${formatDocMonth(inst.periodMonth, locale)}`}
                            subtitle={`${formatDocDate(inst.postingDate, locale)} · ${formatMoney(inst.amount, schedule.currency, locale)}${inst.lastError ? ` · ${inst.lastError}` : ""}`}
                            meta={
                              inst.journalEntryNumber ??
                              t(`installmentStatus.${inst.status}`)
                            }
                            onClick={
                              showActions && inst.journalEntryId
                                ? () => {
                                    if (inst.journalEntryId) {
                                      openJournal(inst.journalEntryId);
                                    }
                                  }
                                : undefined
                            }
                          />
                        ))}
                      </Div>
                    }
                  />
                </SectionGroup>
              ))}
            </Div>
          )}
        </>
      ) : null}
    </WidgetShell>
  );
}
