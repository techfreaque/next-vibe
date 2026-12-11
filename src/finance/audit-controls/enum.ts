/**
 * Client-safe enum constants, DTO schemas and regex helpers for Continuous
 * Audit Controls and Financial Anomaly Detection.
 *
 * NEVER import db.ts, drizzle-orm, pg or server-only here: definitions and
 * widgets bundle this module for the browser.
 */

import { z } from "zod";

export const AUDIT_CONTROL_RULES = [
  "UNUSUAL_JOURNAL_ENTRY",
  "SUPPLIER_IBAN_CHANGE",
  "UNPUBLISHED_SUPPLIER_IBAN",
  "SUSPICIOUS_SUPPLIER_PAYMENT",
  "UNRECORDED_LIABILITY",
  "MARGIN_DETERIORATION",
  "FINANCIAL_WEAKNESS",
  "RATIO_ANOMALY",
  "CONTRACT_PRICE_MISMATCH",
] as const;

export type AuditControlRule = (typeof AUDIT_CONTROL_RULES)[number];

export const AUDIT_FINDING_SEVERITIES = ["HIGH", "MEDIUM", "LOW"] as const;

export type AuditFindingSeverity = (typeof AUDIT_FINDING_SEVERITIES)[number];

export const AUDIT_FINDING_STATUSES = [
  "OPEN",
  "INVESTIGATING",
  "RESOLVED_VALID",
  "CONFIRMED_ISSUE",
] as const;

export type AuditFindingStatus = (typeof AUDIT_FINDING_STATUSES)[number];

export const AUDIT_FINDING_ENTITY_TYPES = [
  "JOURNAL_ENTRY",
  "SUPPLIER_BILL",
  "CUSTOMER_INVOICE",
  "BANK_LINE",
  "FINANCIAL_RATIO",
] as const;

export type AuditFindingEntityType =
  (typeof AUDIT_FINDING_ENTITY_TYPES)[number];

export const AUDIT_FINDING_SUB_KINDS = [
  "WEEKEND_POSTING",
  "ROUND_AMOUNT",
  "STATISTICAL_OUTLIER",
  "UNUSUAL_ACCOUNT_SIDE",
  "IBAN_CHANGED",
  "IBAN_NOT_PUBLISHED",
  "SPLIT_BELOW_THRESHOLD",
  "RAPID_DUPLICATE_AMOUNT",
  "POST_CUTOFF_BILL",
  "POST_CUTOFF_BANK_OUTFLOW",
  "GROSS_MARGIN_DROP",
  "OPERATING_MARGIN_DROP",
  "NET_MARGIN_DROP",
  "LOW_QUICK_RATIO_L2",
  "NEGATIVE_EQUITY",
  "HIGH_DEBT_RATIO",
  "PERIOD_RATIO_SPIKE",
  "CONTRACT_PRICE_ABOVE",
  "CONTRACT_PRICE_BELOW",
  "CONTRACT_ITEM_MISSING",
] as const;

export type AuditFindingSubKind = (typeof AUDIT_FINDING_SUB_KINDS)[number];

export const AUDIT_WEEKDAYS = [
  "SUNDAY",
  "MONDAY",
  "TUESDAY",
  "WEDNESDAY",
  "THURSDAY",
  "FRIDAY",
  "SATURDAY",
] as const;

export type AuditWeekday = (typeof AUDIT_WEEKDAYS)[number];

export function isAuditWeekday(value: string): value is AuditWeekday {
  return AUDIT_WEEKDAYS.some((day) => day === value);
}

export const AUDIT_METRICS = [
  "GROSS_MARGIN",
  "OPERATING_MARGIN",
  "NET_MARGIN",
  "QUICK_RATIO_L2",
  "TOTAL_EQUITY",
  "DEBT_RATIO",
  "CASH_RATIO",
  "CURRENT_RATIO",
  "EQUITY_RATIO",
  "ASSET_TURNOVER",
] as const;

export type AuditMetric = (typeof AUDIT_METRICS)[number];

/**
 * Findings persist stable translation keys instead of localized prose, so the
 * viewer reads every finding in their own language. These are the only keys a
 * detector may store in `title` and `summary`.
 */
export const AUDIT_FINDING_TITLE_KEYS = [
  "findings.UNUSUAL_JOURNAL_ENTRY.title",
  "findings.SUPPLIER_IBAN_CHANGE.title",
  "findings.UNPUBLISHED_SUPPLIER_IBAN.title",
  "findings.SUSPICIOUS_SUPPLIER_PAYMENT.title",
  "findings.UNRECORDED_LIABILITY.title",
  "findings.MARGIN_DETERIORATION.title",
  "findings.FINANCIAL_WEAKNESS.title",
  "findings.RATIO_ANOMALY.title",
  "findings.CONTRACT_PRICE_MISMATCH.title",
] as const;

export type AuditFindingTitleKey = (typeof AUDIT_FINDING_TITLE_KEYS)[number];

export const AUDIT_FINDING_SUMMARY_KEYS = [
  "findings.UNUSUAL_JOURNAL_ENTRY.summary",
  "findings.SUPPLIER_IBAN_CHANGE.summary",
  "findings.UNPUBLISHED_SUPPLIER_IBAN.summary",
  "findings.SUSPICIOUS_SUPPLIER_PAYMENT.summarySplit",
  "findings.SUSPICIOUS_SUPPLIER_PAYMENT.summaryDuplicate",
  "findings.UNRECORDED_LIABILITY.summaryBill",
  "findings.UNRECORDED_LIABILITY.summaryBank",
  "findings.MARGIN_DETERIORATION.summary",
  "findings.FINANCIAL_WEAKNESS.summaryQuickRatio",
  "findings.FINANCIAL_WEAKNESS.summaryNegativeEquity",
  "findings.FINANCIAL_WEAKNESS.summaryDebtRatio",
  "findings.RATIO_ANOMALY.summary",
  "findings.CONTRACT_PRICE_MISMATCH.summary",
  "findings.CONTRACT_PRICE_MISMATCH.summaryNotInContract",
] as const;

export type AuditFindingSummaryKey =
  (typeof AUDIT_FINDING_SUMMARY_KEYS)[number];

export function isAuditFindingTitleKey(
  value: string,
): value is AuditFindingTitleKey {
  return AUDIT_FINDING_TITLE_KEYS.some((key) => key === value);
}

export function isAuditFindingSummaryKey(
  value: string,
): value is AuditFindingSummaryKey {
  return AUDIT_FINDING_SUMMARY_KEYS.some((key) => key === value);
}

export const ISO_DATE_REGEX = /^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/u;

export const auditAffectedAccountSchema = z.object({
  accountId: z.string(),
  code: z.string(),
  name: z.string(),
  currentAmount: z.number().finite(),
  priorAmount: z.number().finite(),
  deltaAmount: z.number().finite(),
});

export type AuditAffectedAccount = z.output<typeof auditAffectedAccountSchema>;

export const auditFindingEvidenceSchema = z.object({
  subKinds: z.array(z.enum(AUDIT_FINDING_SUB_KINDS)).default([]),
  currency: z.string().nullable().optional(),
  amount: z.number().finite().nullable().optional(),
  combinedAmount: z.number().finite().nullable().optional(),
  threshold: z.number().finite().nullable().optional(),
  mean: z.number().finite().nullable().optional(),
  stddev: z.number().finite().nullable().optional(),
  median: z.number().finite().nullable().optional(),
  historicalCount: z.number().int().nonnegative().nullable().optional(),
  zScore: z.number().finite().nullable().optional(),
  dayOfWeek: z.enum(AUDIT_WEEKDAYS).nullable().optional(),
  entryNumber: z.string().nullable().optional(),
  entryDate: z.string().nullable().optional(),
  accountCode: z.string().nullable().optional(),
  accountName: z.string().nullable().optional(),
  accountType: z.string().nullable().optional(),
  lineSide: z.string().nullable().optional(),
  supplierName: z.string().nullable().optional(),
  supplierTaxId: z.string().nullable().optional(),
  billNumber: z.string().nullable().optional(),
  billIds: z.array(z.string()).optional(),
  billNumbers: z.array(z.string()).optional(),
  previousIban: z.string().nullable().optional(),
  newIban: z.string().nullable().optional(),
  /** Day the supplier's published accounts were last read from the register. */
  verifiedOn: z.string().nullable().optional(),
  publishedIbanCount: z.number().int().nonnegative().nullable().optional(),
  previousBillId: z.string().nullable().optional(),
  previousBillNumber: z.string().nullable().optional(),
  windowDays: z.number().int().nonnegative().nullable().optional(),
  issueDate: z.string().nullable().optional(),
  recordedDate: z.string().nullable().optional(),
  periodFrom: z.string().nullable().optional(),
  periodTo: z.string().nullable().optional(),
  bankLineId: z.string().nullable().optional(),
  counterparty: z.string().nullable().optional(),
  metricName: z.enum(AUDIT_METRICS).nullable().optional(),
  currentValue: z.number().finite().nullable().optional(),
  priorValue: z.number().finite().nullable().optional(),
  deltaBps: z.number().finite().nullable().optional(),
  deltaPercent: z.number().finite().nullable().optional(),
  affectedAccounts: z.array(auditAffectedAccountSchema).optional(),
  /** Contract price checks: contract, document and the priced line. */
  contractNumber: z.string().nullable().optional(),
  documentNumber: z.string().nullable().optional(),
  lineDescription: z.string().nullable().optional(),
  quantity: z.number().finite().nullable().optional(),
  agreedPrice: z.number().finite().nullable().optional(),
  billedPrice: z.number().finite().nullable().optional(),
});

export type AuditFindingEvidence = z.output<typeof auditFindingEvidenceSchema>;

export const auditFindingDtoSchema = z.object({
  id: z.uuid(),
  companyId: z.uuid(),
  ruleCode: z.enum(AUDIT_CONTROL_RULES),
  severity: z.enum(AUDIT_FINDING_SEVERITIES),
  status: z.enum(AUDIT_FINDING_STATUSES),
  fingerprint: z.string(),
  periodFrom: z.string(),
  periodTo: z.string(),
  entityType: z.enum(AUDIT_FINDING_ENTITY_TYPES),
  entityId: z.string().nullable(),
  /** Localized in the viewer's language at read time. */
  title: z.string(),
  /** Localized in the viewer's language at read time. */
  summary: z.string(),
  evidence: auditFindingEvidenceSchema,
  resolutionNote: z.string().nullable(),
  resolvedByUserId: z.uuid().nullable(),
  resolvedAt: z.string().nullable(),
  detectedAt: z.string(),
  updatedAt: z.string(),
});

export type AuditFindingDto = z.output<typeof auditFindingDtoSchema>;

export const auditSeveritySummarySchema = z.object({
  openHigh: z.number().int().nonnegative(),
  openMedium: z.number().int().nonnegative(),
  openLow: z.number().int().nonnegative(),
  openTotal: z.number().int().nonnegative(),
  investigatingTotal: z.number().int().nonnegative(),
  resolvedValidTotal: z.number().int().nonnegative(),
  confirmedIssueTotal: z.number().int().nonnegative(),
  total: z.number().int().nonnegative(),
});

export type AuditSeveritySummary = z.output<typeof auditSeveritySummarySchema>;

/** Resolve transitions: every status is reachable, reopening included. */
export const AUDIT_RESOLVE_TARGET_STATUSES = AUDIT_FINDING_STATUSES;

export const auditRuleOptions = [
  {
    value: "UNUSUAL_JOURNAL_ENTRY",
    label: "rules.UNUSUAL_JOURNAL_ENTRY" as const,
  },
  {
    value: "SUPPLIER_IBAN_CHANGE",
    label: "rules.SUPPLIER_IBAN_CHANGE" as const,
  },
  {
    value: "UNPUBLISHED_SUPPLIER_IBAN",
    label: "rules.UNPUBLISHED_SUPPLIER_IBAN" as const,
  },
  {
    value: "SUSPICIOUS_SUPPLIER_PAYMENT",
    label: "rules.SUSPICIOUS_SUPPLIER_PAYMENT" as const,
  },
  {
    value: "UNRECORDED_LIABILITY",
    label: "rules.UNRECORDED_LIABILITY" as const,
  },
  {
    value: "MARGIN_DETERIORATION",
    label: "rules.MARGIN_DETERIORATION" as const,
  },
  {
    value: "FINANCIAL_WEAKNESS",
    label: "rules.FINANCIAL_WEAKNESS" as const,
  },
  {
    value: "RATIO_ANOMALY",
    label: "rules.RATIO_ANOMALY" as const,
  },
  {
    value: "CONTRACT_PRICE_MISMATCH",
    label: "rules.CONTRACT_PRICE_MISMATCH" as const,
  },
] as const;

export const auditSeverityOptions = [
  { value: "HIGH", label: "severity.HIGH" as const },
  { value: "MEDIUM", label: "severity.MEDIUM" as const },
  { value: "LOW", label: "severity.LOW" as const },
] as const;

export const auditStatusOptions = [
  { value: "OPEN", label: "status.OPEN" as const },
  { value: "INVESTIGATING", label: "status.INVESTIGATING" as const },
  { value: "RESOLVED_VALID", label: "status.RESOLVED_VALID" as const },
  { value: "CONFIRMED_ISSUE", label: "status.CONFIRMED_ISSUE" as const },
] as const;

export function isAuditControlRule(value: string): value is AuditControlRule {
  return AUDIT_CONTROL_RULES.some((rule) => rule === value);
}

export function isAuditFindingSeverity(
  value: string,
): value is AuditFindingSeverity {
  return AUDIT_FINDING_SEVERITIES.some((severity) => severity === value);
}

export function isAuditFindingStatus(
  value: string,
): value is AuditFindingStatus {
  return AUDIT_FINDING_STATUSES.some((status) => status === value);
}
