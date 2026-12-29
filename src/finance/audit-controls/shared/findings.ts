/**
 * Audit controls: shared server-side helpers for the list, scan and resolve
 * repositories (finding DTO rendering and the open-by-severity summary).
 */

import "server-only";

import { eq, sql } from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  stableIntlLocale,
  toIntlLocale,
} from "next-vibe/core/i18n/core/language-utils";
import type { db } from "next-vibe/database";
import { formatMoney } from "next-vibe/unified-ui/_shared/format-money";

import { type AuditControlFindingRow, auditControlFindings } from "../db";
import {
  type AuditFindingDto,
  type AuditFindingEvidence,
  auditFindingEvidenceSchema,
  type AuditMetric,
  type AuditSeveritySummary,
  isAuditFindingSummaryKey,
  isAuditFindingTitleKey,
} from "../enum";
import type { AuditControlsT } from "../i18n";

export type AuditSummaryDb = Pick<typeof db, "select">;

export function parseEvidence(
  value: AuditControlFindingRow["evidence"],
): AuditFindingEvidence {
  const parsed = auditFindingEvidenceSchema.safeParse(value);
  return parsed.success ? parsed.data : { subKinds: [] };
}

function formatRatio(value: number | null | undefined, locale: string): string {
  return typeof value === "number"
    ? new Intl.NumberFormat(stableIntlLocale(locale), {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      }).format(value)
    : "-";
}

function formatPercentFraction(
  value: number | null | undefined,
  locale: string,
): string {
  return typeof value === "number"
    ? new Intl.NumberFormat(stableIntlLocale(locale), {
        style: "percent",
        minimumFractionDigits: 1,
        maximumFractionDigits: 1,
      }).format(value)
    : "-";
}

function formatMetricValue(
  metric: AuditMetric | null | undefined,
  value: number | null | undefined,
  currency: string | null | undefined,
  locale: string,
): string {
  switch (metric) {
    case "GROSS_MARGIN":
    case "OPERATING_MARGIN":
    case "NET_MARGIN":
      return formatPercentFraction(value, locale);
    case "TOTAL_EQUITY":
      return typeof value === "number"
        ? formatMoney(value, currency, locale)
        : "-";
    default:
      return formatRatio(value, locale);
  }
}

function summaryParams(
  evidence: AuditFindingEvidence,
  t: AuditControlsT,
  locale: string,
): Record<string, string | number> {
  const money = (value: number | null | undefined): string =>
    typeof value === "number"
      ? formatMoney(value, evidence.currency, locale)
      : "-";
  const metric = evidence.metricName ?? null;
  return {
    kindCount: evidence.subKinds.length,
    entryNumber: evidence.entryNumber ?? "-",
    entryDate: evidence.entryDate ?? "-",
    amount: money(evidence.amount),
    combinedAmount: money(evidence.combinedAmount),
    threshold:
      metric === null
        ? money(evidence.threshold)
        : formatMetricValue(
            metric,
            evidence.threshold,
            evidence.currency,
            locale,
          ),
    supplierName: evidence.supplierName ?? "-",
    billNumber: evidence.billNumber ?? evidence.billNumbers?.join(", ") ?? "-",
    billCount: evidence.billIds?.length ?? 0,
    previousIban: evidence.previousIban ?? "-",
    newIban: evidence.newIban ?? "-",
    verifiedOn: evidence.verifiedOn ?? "-",
    windowDays: evidence.windowDays ?? 0,
    issueDate: evidence.issueDate ?? "-",
    recordedDate: evidence.recordedDate ?? "-",
    periodTo: evidence.periodTo ?? "-",
    counterparty: evidence.counterparty ?? "-",
    metric: metric === null ? "-" : t(`metric.${metric}`),
    current: formatMetricValue(
      metric,
      evidence.currentValue,
      evidence.currency,
      locale,
    ),
    prior: formatMetricValue(
      metric,
      evidence.priorValue,
      evidence.currency,
      locale,
    ),
    deltaBps: evidence.deltaBps ?? 0,
    deltaPercent: formatRatio(evidence.deltaPercent, locale),
    contractNumber: evidence.contractNumber ?? "-",
    documentNumber: evidence.documentNumber ?? "-",
    lineDescription: evidence.lineDescription ?? "-",
    agreedPrice: money(evidence.agreedPrice),
    billedPrice: money(evidence.billedPrice),
  };
}

/** Localizes a stored finding in the viewer's language. */
export function toFindingDto(
  row: AuditControlFindingRow,
  t: AuditControlsT,
  locale: CountryLanguage,
): AuditFindingDto {
  const intlLocale = toIntlLocale(locale);
  const evidence = parseEvidence(row.evidence);
  return {
    id: row.id,
    companyId: row.companyId,
    ruleCode: row.ruleCode,
    severity: row.severity,
    status: row.status,
    fingerprint: row.fingerprint,
    periodFrom: row.periodFrom,
    periodTo: row.periodTo,
    entityType: row.entityType,
    entityId: row.entityId,
    title: isAuditFindingTitleKey(row.title) ? t(row.title) : row.title,
    summary: isAuditFindingSummaryKey(row.summary)
      ? t(row.summary, summaryParams(evidence, t, intlLocale))
      : row.summary,
    evidence,
    resolutionNote: row.resolutionNote,
    resolvedByUserId: row.resolvedByUserId,
    resolvedAt: row.resolvedAt ? row.resolvedAt.toISOString() : null,
    detectedAt: row.detectedAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}

/** Counts every finding of the company, independent of any list filter. */
export async function loadSeveritySummary(
  reader: AuditSummaryDb,
  companyId: string,
): Promise<AuditSeveritySummary> {
  const rows = await reader
    .select({
      status: auditControlFindings.status,
      severity: auditControlFindings.severity,
      total: sql<number>`count(*)::int`.mapWith(Number),
    })
    .from(auditControlFindings)
    .where(eq(auditControlFindings.companyId, companyId))
    .groupBy(auditControlFindings.status, auditControlFindings.severity);

  const summary: AuditSeveritySummary = {
    openHigh: 0,
    openMedium: 0,
    openLow: 0,
    openTotal: 0,
    investigatingTotal: 0,
    resolvedValidTotal: 0,
    confirmedIssueTotal: 0,
    total: 0,
  };
  for (const row of rows) {
    summary.total += row.total;
    switch (row.status) {
      case "OPEN":
        summary.openTotal += row.total;
        if (row.severity === "HIGH") {
          summary.openHigh += row.total;
        } else if (row.severity === "MEDIUM") {
          summary.openMedium += row.total;
        } else {
          summary.openLow += row.total;
        }
        break;
      case "INVESTIGATING":
        summary.investigatingTotal += row.total;
        break;
      case "RESOLVED_VALID":
        summary.resolvedValidTotal += row.total;
        break;
      case "CONFIRMED_ISSUE":
        summary.confirmedIssueTotal += row.total;
        break;
    }
  }
  return summary;
}
