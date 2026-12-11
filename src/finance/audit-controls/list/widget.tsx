"use client";

import { toIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import { Button } from "next-vibe/ui/components/button";
import { DetailField, DetailGrid } from "next-vibe/ui/components/detail-grid";
import { Div } from "next-vibe/ui/components/div";
import { EmptyBlock } from "next-vibe/ui/components/empty-block";
import { ChevronLeft } from "next-vibe/ui/components/icons/ChevronLeft";
import { Shield } from "next-vibe/ui/components/icons/Shield";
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

import { useToolCompanyId } from "@/companies/_shared/workspace-company-context";
import { DocumentScopePicker } from "@/finance/document-list-ui";

import resolveDef from "../[findingId]/resolve/definition";
import {
  AUDIT_CONTROL_RULES,
  AUDIT_FINDING_SEVERITIES,
  AUDIT_FINDING_STATUSES,
  type AuditControlRule,
  type AuditFindingDto,
  type AuditFindingSeverity,
  type AuditFindingStatus,
  type AuditMetric,
  isAuditControlRule,
  isAuditFindingSeverity,
  isAuditFindingStatus,
  isAuditWeekday,
} from "../enum";
import scanDef from "../scan/definition";
import type definition from "./definition";

const ALL_FILTER = "__all__";

function severityVariant(
  severity: AuditFindingSeverity,
): "danger" | "warning" | "info" {
  switch (severity) {
    case "HIGH":
      return "danger";
    case "MEDIUM":
      return "warning";
    case "LOW":
      return "info";
  }
}

function statusVariant(
  status: AuditFindingStatus,
): "warning" | "info" | "success" | "danger" {
  switch (status) {
    case "OPEN":
      return "warning";
    case "INVESTIGATING":
      return "info";
    case "RESOLVED_VALID":
      return "success";
    case "CONFIRMED_ISSUE":
      return "danger";
  }
}

/** The step a reviewer most likely takes next from the current status. */
function suggestedStatus(status: AuditFindingStatus): AuditFindingStatus {
  switch (status) {
    case "OPEN":
      return "INVESTIGATING";
    case "INVESTIGATING":
      return "RESOLVED_VALID";
    case "RESOLVED_VALID":
    case "CONFIRMED_ISSUE":
      return "OPEN";
  }
}

function isoToday(): string {
  return new Date().toISOString().slice(0, 10);
}

function isoYearStart(): string {
  return `${new Date().getUTCFullYear()}-01-01`;
}

function formatNumber(
  value: number | null | undefined,
  locale: string,
  digits: number,
): string {
  return typeof value === "number"
    ? new Intl.NumberFormat(locale, {
        minimumFractionDigits: digits,
        maximumFractionDigits: digits,
      }).format(value)
    : "-";
}

function formatPercent(
  value: number | null | undefined,
  locale: string,
): string {
  return typeof value === "number"
    ? new Intl.NumberFormat(locale, {
        style: "percent",
        minimumFractionDigits: 1,
        maximumFractionDigits: 1,
      }).format(value)
    : "-";
}

function formatMetric(
  metric: AuditMetric | null | undefined,
  value: number | null | undefined,
  currency: string | null | undefined,
  locale: string,
): string {
  switch (metric) {
    case "GROSS_MARGIN":
    case "OPERATING_MARGIN":
    case "NET_MARGIN":
      return formatPercent(value, locale);
    case "TOTAL_EQUITY":
      return typeof value === "number"
        ? formatMoney(value, currency, locale)
        : "-";
    default:
      return formatNumber(value, locale, 2);
  }
}

export function AuditControlsListWidget(): JSX.Element {
  const data = useWidgetValue<typeof definition.GET>();
  const form = useWidgetForm<typeof definition.GET>();
  const navigation = useWidgetNavigation();
  const t = useWidgetTranslation<typeof definition.GET>();
  const locale = useWidgetLocale();
  const interactive = useWidgetIsInteractive();
  const responseOnly = useWidgetResponseOnly();
  const showActions = interactive && !responseOnly;
  const toolCompanyId = useToolCompanyId();
  const intlLocale = toIntlLocale(locale);

  const companyId = form.watch("companyId") ?? toolCompanyId;
  const status = form.watch("status");
  const severity = form.watch("severity");
  const ruleCode = form.watch("ruleCode");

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

  const openScan = (): void => {
    navigation.push(scanDef.POST, {
      data: {
        ...(companyId ? { companyId } : {}),
        periodFrom: isoYearStart(),
        periodTo: isoToday(),
      },
    });
  };

  const openReview = (finding: AuditFindingDto): void => {
    navigation.push(resolveDef.POST, {
      urlPathParams: { findingId: finding.id },
      data: {
        ...(companyId ? { companyId } : {}),
        status: suggestedStatus(finding.status),
      },
    });
  };

  const findings = scoped?.findings ?? [];
  const summary = scoped?.summary;

  const evidenceFields = (
    finding: AuditFindingDto,
  ): { key: string; label: string; value: string }[] => {
    const ev = finding.evidence;
    const currency = ev.currency;
    const rows: { key: string; label: string; value: string }[] = [];
    const add = (
      key: string,
      label: string,
      value: string | null | undefined,
    ): void => {
      if (value !== null && value !== undefined && value !== "") {
        rows.push({ key, label, value });
      }
    };
    const money = (value: number | null | undefined): string | null =>
      typeof value === "number"
        ? formatMoney(value, currency, intlLocale)
        : null;

    add("entryNumber", t("evidence.entryNumber"), ev.entryNumber);
    add(
      "entryDate",
      t("evidence.entryDate"),
      ev.entryDate ? formatDocDate(ev.entryDate, locale) : null,
    );
    add(
      "dayOfWeek",
      t("evidence.dayOfWeek"),
      ev.dayOfWeek && isAuditWeekday(ev.dayOfWeek)
        ? t(`weekday.${ev.dayOfWeek}`)
        : null,
    );
    add("amount", t("evidence.amount"), money(ev.amount));
    add(
      "account",
      t("evidence.account"),
      ev.accountCode ? `${ev.accountCode} · ${ev.accountName ?? ""}` : null,
    );
    add(
      "lineSide",
      t("evidence.side"),
      ev.lineSide === "DEBIT" || ev.lineSide === "CREDIT"
        ? t(`side.${ev.lineSide}`)
        : null,
    );
    add("mean", t("evidence.mean"), money(ev.mean));
    add("stddev", t("evidence.stddev"), money(ev.stddev));
    add("median", t("evidence.median"), money(ev.median));
    add(
      "zScore",
      t("evidence.zScore"),
      typeof ev.zScore === "number"
        ? formatNumber(ev.zScore, intlLocale, 2)
        : null,
    );
    add(
      "historicalCount",
      t("evidence.historicalCount"),
      typeof ev.historicalCount === "number"
        ? String(ev.historicalCount)
        : null,
    );
    add("supplierName", t("evidence.supplier"), ev.supplierName);
    add("supplierTaxId", t("evidence.supplierTaxId"), ev.supplierTaxId);
    add("billNumber", t("evidence.billNumber"), ev.billNumber);
    add(
      "billNumbers",
      t("evidence.billNumbers"),
      Array.isArray(ev.billNumbers) && ev.billNumbers.length > 0
        ? ev.billNumbers.join(", ")
        : null,
    );
    add("previousBill", t("evidence.previousBill"), ev.previousBillNumber);
    add("previousIban", t("evidence.previousIban"), ev.previousIban);
    add("newIban", t("evidence.newIban"), ev.newIban);
    add(
      "verifiedOn",
      t("evidence.verifiedOn"),
      ev.verifiedOn ? formatDocDate(ev.verifiedOn, locale) : null,
    );
    add("contractNumber", t("evidence.contractNumber"), ev.contractNumber);
    add("documentNumber", t("evidence.documentNumber"), ev.documentNumber);
    add("lineDescription", t("evidence.lineDescription"), ev.lineDescription);
    add(
      "quantity",
      t("evidence.quantity"),
      typeof ev.quantity === "number"
        ? formatNumber(ev.quantity, intlLocale, 2)
        : null,
    );
    add("agreedPrice", t("evidence.agreedPrice"), money(ev.agreedPrice));
    add("billedPrice", t("evidence.billedPrice"), money(ev.billedPrice));
    add(
      "combinedAmount",
      t("evidence.combinedAmount"),
      money(ev.combinedAmount),
    );
    if (ev.metricName) {
      add("metric", t("evidence.metric"), t(`metric.${ev.metricName}`));
      add(
        "current",
        t("evidence.current"),
        formatMetric(ev.metricName, ev.currentValue, currency, intlLocale),
      );
      add(
        "prior",
        t("evidence.prior"),
        formatMetric(ev.metricName, ev.priorValue, currency, intlLocale),
      );
    }
    add(
      "deltaBps",
      t("evidence.changeBps"),
      typeof ev.deltaBps === "number" ? `${ev.deltaBps} bps` : null,
    );
    add(
      "deltaPercent",
      t("evidence.changePercent"),
      typeof ev.deltaPercent === "number"
        ? `${formatNumber(ev.deltaPercent, intlLocale, 1)} %`
        : null,
    );
    add(
      "threshold",
      t("evidence.threshold"),
      ev.metricName
        ? formatMetric(ev.metricName, ev.threshold, currency, intlLocale)
        : money(ev.threshold),
    );
    add(
      "windowDays",
      t("evidence.windowDays"),
      typeof ev.windowDays === "number" ? String(ev.windowDays) : null,
    );
    add(
      "issueDate",
      t("evidence.issueDate"),
      ev.issueDate ? formatDocDate(ev.issueDate, locale) : null,
    );
    add(
      "recordedDate",
      t("evidence.recordedDate"),
      ev.recordedDate ? formatDocDate(ev.recordedDate, locale) : null,
    );
    add("counterparty", t("evidence.counterparty"), ev.counterparty);
    return rows;
  };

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
            <Button type="button" size="sm" onClick={openScan}>
              <Shield className="mr-1 h-4 w-4" />
              {t("list.scanAction")}
            </Button>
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
              value={status ?? ALL_FILTER}
              onValueChange={(value) => {
                form.setValue(
                  "status",
                  value === ALL_FILTER || !isAuditFindingStatus(value)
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
                {AUDIT_FINDING_STATUSES.map((item) => (
                  <SelectItem key={item} value={item}>
                    {t(`status.${item}`)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Div>
          <Div className="min-w-44">
            <Select
              value={severity ?? ALL_FILTER}
              onValueChange={(value) => {
                form.setValue(
                  "severity",
                  value === ALL_FILTER || !isAuditFindingSeverity(value)
                    ? undefined
                    : value,
                  { shouldDirty: true },
                );
              }}
            >
              <SelectTrigger>
                <SelectValue placeholder={t("list.allSeverities")} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={ALL_FILTER}>
                  {t("list.allSeverities")}
                </SelectItem>
                {AUDIT_FINDING_SEVERITIES.map((item) => (
                  <SelectItem key={item} value={item}>
                    {t(`severity.${item}`)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Div>
          <Div className="min-w-56">
            <Select
              value={ruleCode ?? ALL_FILTER}
              onValueChange={(value) => {
                form.setValue(
                  "ruleCode",
                  value === ALL_FILTER || !isAuditControlRule(value)
                    ? undefined
                    : value,
                  { shouldDirty: true },
                );
              }}
            >
              <SelectTrigger>
                <SelectValue placeholder={t("list.allRules")} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={ALL_FILTER}>{t("list.allRules")}</SelectItem>
                {AUDIT_CONTROL_RULES.map((item: AuditControlRule) => (
                  <SelectItem key={item} value={item}>
                    {t(`rules.${item}`)}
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
            icon={<Shield className="h-5 w-5" />}
            title={t("list.pickCompany")}
          />
        </Div>
      ) : scoped && summary ? (
        <>
          {scoped.profileConfigured ? (
            <ResultBanner
              variant="warning"
              title={t("list.draftTitle")}
              message={t("list.draftNotice")}
            />
          ) : (
            <ResultBanner
              variant="danger"
              title={t("list.notConfiguredTitle")}
              message={
                scoped.notConfiguredReason === "currency"
                  ? t("list.notConfiguredCurrency")
                  : t("list.notConfiguredCountry")
              }
            />
          )}

          <Div className="grid gap-3 @sm:grid-cols-2 @lg:grid-cols-3">
            <MetricCard
              label={t("list.openHigh")}
              value={summary.openHigh}
              variant={summary.openHigh > 0 ? "danger" : "default"}
            />
            <MetricCard
              label={t("list.openMedium")}
              value={summary.openMedium}
              variant={summary.openMedium > 0 ? "warning" : "default"}
            />
            <MetricCard label={t("list.openLow")} value={summary.openLow} />
            <MetricCard
              label={t("list.investigating")}
              value={summary.investigatingTotal}
            />
            <MetricCard
              label={t("list.confirmedIssues")}
              value={summary.confirmedIssueTotal}
            />
            <MetricCard
              label={t("list.resolvedValid")}
              value={summary.resolvedValidTotal}
            />
          </Div>

          {findings.length === 0 ? (
            <Div className="rounded-lg border border-dashed bg-card">
              <EmptyBlock
                size="compact"
                icon={<Shield className="h-5 w-5" />}
                title={t("list.empty")}
              />
            </Div>
          ) : (
            <Div className="flex flex-col gap-5">
              {scoped.total > findings.length && (
                <Span className="text-xs text-muted-foreground">
                  {t("list.truncatedNotice", {
                    shown: findings.length,
                    total: scoped.total,
                  })}
                </Span>
              )}
              {findings.map((finding) => {
                const rows = evidenceFields(finding);
                const accounts = finding.evidence.affectedAccounts ?? [];
                return (
                  <SectionGroup key={finding.id} title={finding.title}>
                    <Div className="flex flex-wrap items-center justify-between gap-2 pb-2">
                      <Div className="flex flex-wrap items-center gap-2">
                        <StatusPill
                          status={finding.severity}
                          variant={severityVariant(finding.severity)}
                          label={t(`severity.${finding.severity}`)}
                        />
                        <StatusPill
                          status={finding.status}
                          variant={statusVariant(finding.status)}
                          label={t(`status.${finding.status}`)}
                        />
                        <StatusPill
                          status={finding.ruleCode}
                          variant="muted"
                          label={t(`rules.${finding.ruleCode}`)}
                        />
                      </Div>
                      {showActions && scoped.canWrite && (
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          onClick={() => openReview(finding)}
                        >
                          {t("list.reviewAction")}
                        </Button>
                      )}
                    </Div>

                    <Span className="text-sm">{finding.summary}</Span>

                    {finding.evidence.subKinds.length > 0 && (
                      <Div className="flex flex-wrap gap-2 pt-2">
                        {finding.evidence.subKinds.map((kind) => (
                          <StatusPill
                            key={kind}
                            status={kind}
                            variant="info"
                            label={t(`subKind.${kind}`)}
                          />
                        ))}
                      </Div>
                    )}

                    <DetailGrid>
                      <DetailField
                        label={t("list.periodLabel")}
                        value={`${formatDocDate(finding.periodFrom, locale)} - ${formatDocDate(finding.periodTo, locale)}`}
                      />
                      <DetailField
                        label={t("list.detectedLabel")}
                        value={formatDocDate(finding.detectedAt, locale)}
                      />
                      {rows.map((row) => (
                        <DetailField
                          key={row.key}
                          label={row.label}
                          value={row.value}
                        />
                      ))}
                      {finding.resolutionNote && (
                        <DetailField
                          label={t("list.resolutionNoteLabel")}
                          value={finding.resolutionNote}
                        />
                      )}
                      {finding.resolvedAt && (
                        <DetailField
                          label={t("list.reviewedAtLabel")}
                          value={formatDocDate(finding.resolvedAt, locale)}
                        />
                      )}
                    </DetailGrid>

                    {accounts.length > 0 && (
                      <RecordTable
                        label={t("list.affectedAccountsTitle")}
                        columns={[
                          { id: "account", label: t("evidence.account") },
                          { id: "prior", label: t("evidence.prior") },
                          { id: "current", label: t("evidence.current") },
                          { id: "delta", label: t("list.deltaLabel") },
                        ]}
                        rows={accounts.map((account) => ({
                          id: account.accountId,
                          cells: {
                            account: `${account.code} · ${account.name}`,
                            prior: formatMoney(
                              account.priorAmount,
                              finding.evidence.currency,
                              intlLocale,
                            ),
                            current: formatMoney(
                              account.currentAmount,
                              finding.evidence.currency,
                              intlLocale,
                            ),
                            delta: formatMoney(
                              account.deltaAmount,
                              finding.evidence.currency,
                              intlLocale,
                            ),
                          },
                        }))}
                        compact={
                          <Div className="flex flex-col gap-2">
                            {accounts.map((account) => (
                              <ListItem
                                key={account.accountId}
                                title={`${account.code} · ${account.name}`}
                                subtitle={`${formatMoney(account.priorAmount, finding.evidence.currency, intlLocale)} → ${formatMoney(account.currentAmount, finding.evidence.currency, intlLocale)}`}
                                meta={formatMoney(
                                  account.deltaAmount,
                                  finding.evidence.currency,
                                  intlLocale,
                                )}
                              />
                            ))}
                          </Div>
                        }
                      />
                    )}
                  </SectionGroup>
                );
              })}
            </Div>
          )}
        </>
      ) : null}
    </WidgetShell>
  );
}
