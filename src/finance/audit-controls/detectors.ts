/**
 * Deterministic audit-control detectors.
 *
 * Pure, reproducible rule functions: the same facts and the same profile
 * always yield the same candidate findings with the same fingerprints. No
 * database, no clock, no randomness and no language model. The repository
 * loads facts, these functions judge them, and the repository stores the
 * result idempotently by fingerprint.
 *
 * Money rules: every candidate states its own currency and no function sums
 * amounts across currencies. Threshold-based rules only look at amounts that
 * are already in the profile currency.
 *
 * Findings carry translation keys, never localized prose.
 */

import { createHash } from "node:crypto";

import { roundToTwoDecimals } from "@/finance/money";

import {
  AUDIT_CONTROL_RULES,
  AUDIT_WEEKDAYS,
  type AuditAffectedAccount,
  type AuditControlRule,
  type AuditFindingEntityType,
  type AuditFindingEvidence,
  type AuditFindingSeverity,
  type AuditFindingSubKind,
  type AuditFindingSummaryKey,
  type AuditFindingTitleKey,
  type AuditMetric,
  type AuditWeekday,
} from "./enum";
import type { AuditControlProfile } from "./profile";

// ---------------------------------------------------------------------------
// Shared types and helpers
// ---------------------------------------------------------------------------

export interface AuditFindingCandidate {
  ruleCode: AuditControlRule;
  severity: AuditFindingSeverity;
  fingerprint: string;
  /** Part of the fingerprint: scopes how long a finding stays "the same". */
  periodKey: string;
  periodFrom: string;
  periodTo: string;
  entityType: AuditFindingEntityType;
  entityId: string | null;
  title: AuditFindingTitleKey;
  summary: AuditFindingSummaryKey;
  evidence: AuditFindingEvidence;
}

export interface DetectorContext {
  companyId: string;
  /** ISO day, inclusive. */
  periodFrom: string;
  /** ISO day, inclusive. */
  periodTo: string;
  profile: AuditControlProfile;
  /** Company functional currency; all journal amounts are stated in it. */
  currency: string;
}

/** The entity-bound key: such a finding is the same in any scan window. */
export const ENTITY_PERIOD_KEY = "ENTITY";

export function buildFingerprint(
  companyId: string,
  ruleCode: AuditControlRule,
  periodKey: string,
  entityId: string | null,
): string {
  return createHash("sha256")
    .update([companyId, ruleCode, periodKey, entityId ?? ""].join("|"))
    .digest("hex");
}

const MS_PER_DAY = 86_400_000;

function dayIndex(isoDay: string): number {
  return Math.floor(Date.parse(`${isoDay}T00:00:00.000Z`) / MS_PER_DAY);
}

export function daysBetween(fromDay: string, toDay: string): number {
  return dayIndex(toDay) - dayIndex(fromDay);
}

export function addDays(isoDay: string, days: number): string {
  return new Date((dayIndex(isoDay) + days) * MS_PER_DAY)
    .toISOString()
    .slice(0, 10);
}

function utcWeekday(isoDay: string): number {
  return new Date(`${isoDay}T00:00:00.000Z`).getUTCDay();
}

function weekdayName(isoDay: string): AuditWeekday {
  return AUDIT_WEEKDAYS[utcWeekday(isoDay)] ?? AUDIT_WEEKDAYS[0];
}

function round4(value: number): number {
  return Math.round(value * 10_000) / 10_000;
}

function round4OrNull(value: number | null | undefined): number | null {
  return typeof value === "number" ? round4(value) : null;
}

function toCents(value: number): number {
  return Math.round(value * 100);
}

function compareText(a: string, b: string): number {
  if (a < b) {
    return -1;
  }
  return a > b ? 1 : 0;
}

function groupBy<T>(
  items: readonly T[],
  keyOf: (item: T) => string,
): Map<string, T[]> {
  const groups = new Map<string, T[]>();
  for (const item of items) {
    const key = keyOf(item);
    const list = groups.get(key);
    if (list) {
      list.push(item);
    } else {
      groups.set(key, [item]);
    }
  }
  return groups;
}

function sortedGroups<T>(groups: Map<string, T[]>): T[][] {
  return [...groups.entries()]
    .toSorted(([a], [b]) => compareText(a, b))
    .map(([, items]) => items);
}

function mean(values: readonly number[]): number {
  return values.reduce((sum, value) => sum + value, 0) / values.length;
}

function populationStddev(values: readonly number[], average: number): number {
  const variance =
    values.reduce((sum, value) => sum + (value - average) ** 2, 0) /
    values.length;
  return Math.sqrt(variance);
}

function median(values: readonly number[]): number {
  const sorted = values.toSorted((a, b) => a - b);
  const middle = Math.floor(sorted.length / 2);
  const upper = sorted[middle] ?? 0;
  if (sorted.length % 2 === 1) {
    return upper;
  }
  const lower = sorted[middle - 1] ?? upper;
  return (lower + upper) / 2;
}

function inPeriod(
  day: string,
  ctx: Pick<DetectorContext, "periodFrom" | "periodTo">,
): boolean {
  return day >= ctx.periodFrom && day <= ctx.periodTo;
}

function rangeKey(ctx: DetectorContext): string {
  return `${ctx.periodFrom}..${ctx.periodTo}`;
}

function candidate(
  ctx: Pick<DetectorContext, "companyId" | "periodFrom" | "periodTo">,
  input: {
    ruleCode: AuditControlRule;
    severity: AuditFindingSeverity;
    periodKey: string;
    entityType: AuditFindingEntityType;
    entityId: string | null;
    title: AuditFindingTitleKey;
    summary: AuditFindingSummaryKey;
    evidence: AuditFindingEvidence;
  },
): AuditFindingCandidate {
  return {
    ruleCode: input.ruleCode,
    severity: input.severity,
    fingerprint: buildFingerprint(
      ctx.companyId,
      input.ruleCode,
      input.periodKey,
      input.entityId,
    ),
    periodKey: input.periodKey,
    periodFrom: ctx.periodFrom,
    periodTo: ctx.periodTo,
    entityType: input.entityType,
    entityId: input.entityId,
    title: input.title,
    summary: input.summary,
    evidence: input.evidence,
  };
}

/** Stable output order: rule order first, then fingerprint. */
export function sortCandidates(
  candidates: readonly AuditFindingCandidate[],
): AuditFindingCandidate[] {
  return candidates.toSorted((a, b) => {
    const rule =
      AUDIT_CONTROL_RULES.indexOf(a.ruleCode) -
      AUDIT_CONTROL_RULES.indexOf(b.ruleCode);
    return rule === 0 ? compareText(a.fingerprint, b.fingerprint) : rule;
  });
}

// ---------------------------------------------------------------------------
// Supplier helpers
// ---------------------------------------------------------------------------

export interface SupplierBillFact {
  id: string;
  supplierName: string;
  supplierTaxId: string | null;
  billNumber: string | null;
  /** ISO day the supplier issued the bill. */
  issueDate: string;
  /** ISO timestamp the bill was created in the books. */
  recordedAt: string;
  /** ISO day the bill was posted to the ledger, null when not posted. */
  postedDate: string | null;
  /** DRAFT, RECEIVED, APPROVED, PAID or DISPUTED. */
  status: string;
  currency: string;
  total: number;
  iban: string | null;
  /** Contact partner of the supplier, when the bill is linked to one. */
  vendorId?: string | null;
}

export function normalizeIban(value: string | null | undefined): string | null {
  const cleaned = (value ?? "").replaceAll(/\s+/gu, "").toUpperCase();
  return cleaned.length > 0 ? cleaned : null;
}

function normalizeSupplierName(name: string): string {
  return name
    .normalize("NFKD")
    .replaceAll(/\p{M}/gu, "")
    .toLowerCase()
    .replaceAll(/[^\p{L}\p{N}]+/gu, " ")
    .trim();
}

/** Tax id first, falling back to the normalized supplier name. */
export function supplierKey(bill: SupplierBillFact): string {
  const taxId = (bill.supplierTaxId ?? "")
    .replaceAll(/[^\p{L}\p{N}]+/gu, "")
    .toUpperCase();
  return taxId.length > 0
    ? `tax:${taxId}`
    : `name:${normalizeSupplierName(bill.supplierName)}`;
}

export function compareBills(a: SupplierBillFact, b: SupplierBillFact): number {
  return (
    compareText(a.issueDate, b.issueDate) ||
    compareText(a.recordedAt, b.recordedAt) ||
    compareText(a.id, b.id)
  );
}

function isApprovedOrPaid(bill: SupplierBillFact): boolean {
  return bill.status === "APPROVED" || bill.status === "PAID";
}

function billLabel(bill: SupplierBillFact): string {
  return bill.billNumber ?? bill.id;
}

// ---------------------------------------------------------------------------
// 1. Unusual journal entries (r724)
// ---------------------------------------------------------------------------

export interface JournalLineFact {
  accountId: string;
  accountCode: string;
  accountName: string;
  /** ASSET, LIABILITY, EQUITY, REVENUE or EXPENSE. */
  accountType: string;
  side: "DEBIT" | "CREDIT";
  /** Amount in the company currency, null when it cannot be stated in it. */
  amount: number | null;
}

export interface JournalEntryFact {
  id: string;
  entryNumber: string;
  /** ISO booking day. */
  date: string;
  sourceType: string;
  isReversal: boolean;
  lines: readonly JournalLineFact[];
}

export interface AccountHistoryPoint {
  entryId: string;
  date: string;
  side: "DEBIT" | "CREDIT";
  amount: number;
}

export interface JournalDetectorInput extends DetectorContext {
  entries: readonly JournalEntryFact[];
  /** Posted lines per account id, any source, up to the period end. */
  history: ReadonlyMap<string, readonly AccountHistoryPoint[]>;
}

const JOURNAL_SUB_KIND_WEIGHT: Partial<Record<AuditFindingSubKind, number>> = {
  WEEKEND_POSTING: 1,
  ROUND_AMOUNT: 1,
  STATISTICAL_OUTLIER: 2,
  UNUSUAL_ACCOUNT_SIDE: 2,
};

function normalSide(accountType: string): "DEBIT" | "CREDIT" | null {
  switch (accountType) {
    case "ASSET":
    case "EXPENSE":
      return "DEBIT";
    case "LIABILITY":
    case "EQUITY":
    case "REVENUE":
      return "CREDIT";
    default:
      return null;
  }
}

function journalSeverity(
  subKinds: readonly AuditFindingSubKind[],
): AuditFindingSeverity {
  const score = subKinds.reduce(
    (sum, kind) => sum + (JOURNAL_SUB_KIND_WEIGHT[kind] ?? 0),
    0,
  );
  if (score >= 4) {
    return "HIGH";
  }
  return score >= 2 ? "MEDIUM" : "LOW";
}

export function detectUnusualJournalEntries(
  input: JournalDetectorInput,
): AuditFindingCandidate[] {
  const { profile } = input;
  const rules = profile.journal;
  const results: AuditFindingCandidate[] = [];

  for (const entry of input.entries.toSorted((a, b) =>
    compareText(a.id, b.id),
  )) {
    if (
      entry.sourceType !== "MANUAL" ||
      entry.isReversal ||
      !inPeriod(entry.date, input)
    ) {
      continue;
    }

    const subKinds: AuditFindingSubKind[] = [];
    const evidence: AuditFindingEvidence = {
      subKinds,
      currency: input.currency,
      entryNumber: entry.entryNumber,
      entryDate: entry.date,
    };

    if (profile.weekendDays.includes(utcWeekday(entry.date))) {
      subKinds.push("WEEKEND_POSTING");
      evidence.dayOfWeek = weekdayName(entry.date);
    }

    const debitAmounts = entry.lines
      .filter((line) => line.side === "DEBIT")
      .map((line) => line.amount);
    const entryAmount = debitAmounts.every((amount) => amount !== null)
      ? roundToTwoDecimals(
          debitAmounts.reduce((sum, amount) => sum + (amount ?? 0), 0),
        )
      : null;
    if (entryAmount !== null) {
      evidence.amount = entryAmount;
      const cents = toCents(entryAmount);
      if (
        entryAmount >= rules.roundAmountMinimum &&
        cents % toCents(rules.roundAmountMultiple) === 0
      ) {
        subKinds.push("ROUND_AMOUNT");
        evidence.threshold = rules.roundAmountMultiple;
      }
    }

    let worstOutlier: {
      line: JournalLineFact;
      amount: number;
      stats: { mean: number; stddev: number; median: number; count: number };
    } | null = null;
    let unusualSide: {
      line: JournalLineFact;
      amount: number;
      count: number;
    } | null = null;

    for (const line of entry.lines) {
      if (line.amount === null) {
        continue;
      }
      const history = (input.history.get(line.accountId) ?? []).filter(
        (point) => point.entryId !== entry.id && point.date <= entry.date,
      );
      if (history.length < rules.outlierMinHistory) {
        continue;
      }
      const amounts = history.map((point) => point.amount);
      const average = mean(amounts);
      const stddev = populationStddev(amounts, average);
      const mid = median(amounts);
      const isOutlier =
        line.amount > average + rules.outlierStddevMultiplier * stddev ||
        (mid > 0 && line.amount >= rules.outlierMedianMultiple * mid);
      if (isOutlier && (!worstOutlier || line.amount > worstOutlier.amount)) {
        worstOutlier = {
          line,
          amount: line.amount,
          stats: { mean: average, stddev, median: mid, count: history.length },
        };
      }

      const expected = normalSide(line.accountType);
      if (expected && line.side !== expected && !unusualSide) {
        const onNormalSide = history.filter(
          (point) => point.side === expected,
        ).length;
        if (onNormalSide / history.length >= rules.unusualSideMinShare) {
          unusualSide = { line, amount: line.amount, count: history.length };
        }
      }
    }

    if (worstOutlier) {
      subKinds.push("STATISTICAL_OUTLIER");
      const { line, stats, amount } = worstOutlier;
      evidence.accountCode = line.accountCode;
      evidence.accountName = line.accountName;
      evidence.accountType = line.accountType;
      evidence.lineSide = line.side;
      evidence.mean = roundToTwoDecimals(stats.mean);
      evidence.stddev = roundToTwoDecimals(stats.stddev);
      evidence.median = roundToTwoDecimals(stats.median);
      evidence.historicalCount = stats.count;
      evidence.zScore =
        stats.stddev > 0
          ? roundToTwoDecimals((amount - stats.mean) / stats.stddev)
          : null;
      evidence.amount ??= roundToTwoDecimals(amount);
    }
    if (unusualSide) {
      subKinds.push("UNUSUAL_ACCOUNT_SIDE");
      if (!worstOutlier) {
        evidence.accountCode = unusualSide.line.accountCode;
        evidence.accountName = unusualSide.line.accountName;
        evidence.accountType = unusualSide.line.accountType;
        evidence.lineSide = unusualSide.line.side;
        evidence.historicalCount = unusualSide.count;
        evidence.amount ??= roundToTwoDecimals(unusualSide.amount);
      }
    }

    if (subKinds.length === 0) {
      continue;
    }

    results.push(
      candidate(input, {
        ruleCode: "UNUSUAL_JOURNAL_ENTRY",
        severity: journalSeverity(subKinds),
        periodKey: ENTITY_PERIOD_KEY,
        entityType: "JOURNAL_ENTRY",
        entityId: entry.id,
        title: "findings.UNUSUAL_JOURNAL_ENTRY.title",
        summary: "findings.UNUSUAL_JOURNAL_ENTRY.summary",
        evidence,
      }),
    );
  }

  return results;
}

// ---------------------------------------------------------------------------
// Bills paying an account the tax register does not publish (r639)
// ---------------------------------------------------------------------------

/** Latest published-account register check of one supplier contact. */
export interface PublishedAccountFact {
  /** IBANs the register publishes for the supplier (normalized). */
  ibans: readonly string[];
  /** ISO day of the check. */
  checkedOn: string;
  /** Bank account stored on the contact, used when the bill names none. */
  partnerIban: string | null;
}

export interface UnpublishedIbanDetectorInput extends DetectorContext {
  bills: readonly SupplierBillFact[];
  /** By contact partner id; suppliers without a register check are absent. */
  publishedAccounts: ReadonlyMap<string, PublishedAccountFact>;
}

export function detectUnpublishedSupplierIbans(
  input: UnpublishedIbanDetectorInput,
): AuditFindingCandidate[] {
  const results: AuditFindingCandidate[] = [];
  for (const bill of input.bills.toSorted(compareBills)) {
    if (bill.status === "DRAFT" || !bill.vendorId) {
      continue;
    }
    if (!inPeriod(bill.issueDate, input)) {
      continue;
    }
    const published = input.publishedAccounts.get(bill.vendorId);
    if (!published || published.ibans.length === 0) {
      continue;
    }
    const iban =
      normalizeIban(bill.iban) ?? normalizeIban(published.partnerIban);
    if (iban === null || published.ibans.includes(iban)) {
      continue;
    }
    results.push(
      candidate(input, {
        ruleCode: "UNPUBLISHED_SUPPLIER_IBAN",
        severity: "HIGH",
        periodKey: ENTITY_PERIOD_KEY,
        entityType: "SUPPLIER_BILL",
        entityId: bill.id,
        title: "findings.UNPUBLISHED_SUPPLIER_IBAN.title",
        summary: "findings.UNPUBLISHED_SUPPLIER_IBAN.summary",
        evidence: {
          subKinds: ["IBAN_NOT_PUBLISHED"],
          supplierName: bill.supplierName,
          supplierTaxId: bill.supplierTaxId,
          billNumber: bill.billNumber,
          billIds: [bill.id],
          newIban: iban,
          verifiedOn: published.checkedOn,
          publishedIbanCount: published.ibans.length,
          amount: roundToTwoDecimals(bill.total),
          currency: bill.currency,
          issueDate: bill.issueDate,
          recordedDate: bill.recordedAt.slice(0, 10),
        },
      }),
    );
  }
  return results;
}

// ---------------------------------------------------------------------------
// 2. Supplier IBAN changes (r727)
// ---------------------------------------------------------------------------

export interface SupplierBillDetectorInput extends DetectorContext {
  bills: readonly SupplierBillFact[];
}

export function detectSupplierIbanChanges(
  input: Pick<
    SupplierBillDetectorInput,
    "bills" | "companyId" | "periodFrom" | "periodTo"
  >,
): AuditFindingCandidate[] {
  const results: AuditFindingCandidate[] = [];

  for (const group of sortedGroups(groupBy(input.bills, supplierKey))) {
    let lastApproved: { iban: string; bill: SupplierBillFact } | null = null;
    for (const bill of group.toSorted(compareBills)) {
      const iban = normalizeIban(bill.iban);
      if (
        bill.status === "DRAFT" ||
        bill.status === "VOIDED" ||
        iban === null
      ) {
        continue;
      }
      if (
        lastApproved &&
        lastApproved.iban !== iban &&
        inPeriod(bill.issueDate, input)
      ) {
        results.push(
          candidate(input, {
            ruleCode: "SUPPLIER_IBAN_CHANGE",
            severity: "HIGH",
            periodKey: ENTITY_PERIOD_KEY,
            entityType: "SUPPLIER_BILL",
            entityId: bill.id,
            title: "findings.SUPPLIER_IBAN_CHANGE.title",
            summary: "findings.SUPPLIER_IBAN_CHANGE.summary",
            evidence: {
              subKinds: ["IBAN_CHANGED"],
              supplierName: bill.supplierName,
              supplierTaxId: bill.supplierTaxId,
              billNumber: bill.billNumber,
              billIds: [bill.id],
              previousIban: lastApproved.iban,
              newIban: iban,
              previousBillId: lastApproved.bill.id,
              previousBillNumber: lastApproved.bill.billNumber,
              amount: roundToTwoDecimals(bill.total),
              currency: bill.currency,
              issueDate: bill.issueDate,
              recordedDate: bill.recordedAt.slice(0, 10),
            },
          }),
        );
      }
      if (isApprovedOrPaid(bill)) {
        lastApproved = { iban, bill };
      }
    }
  }

  return results;
}

// ---------------------------------------------------------------------------
// 3. Suspicious supplier payments (r725)
// ---------------------------------------------------------------------------

/**
 * Greedy anchored windows: a cluster starts at the earliest unclustered bill
 * and takes every following bill issued within `windowDays` of that anchor.
 */
function anchoredClusters(
  sorted: readonly SupplierBillFact[],
  windowDays: number,
): SupplierBillFact[][] {
  const clusters: SupplierBillFact[][] = [];
  let index = 0;
  while (index < sorted.length) {
    const anchor = sorted[index];
    if (!anchor) {
      break;
    }
    const cluster = [anchor];
    let next = index + 1;
    while (next < sorted.length) {
      const following = sorted[next];
      if (
        !following ||
        daysBetween(anchor.issueDate, following.issueDate) > windowDays
      ) {
        break;
      }
      cluster.push(following);
      next++;
    }
    clusters.push(cluster);
    index = next;
  }
  return clusters;
}

export function detectSuspiciousSupplierPayments(
  input: SupplierBillDetectorInput & { approvalThreshold?: number | undefined },
): AuditFindingCandidate[] {
  const { profile } = input;
  const threshold =
    input.approvalThreshold ?? profile.supplier.approvalThreshold;
  const thresholdCents = toCents(threshold);
  const results: AuditFindingCandidate[] = [];

  // Threshold rules only judge amounts already in the company currency.
  const bills = input.bills.filter(
    (bill) =>
      bill.status !== "DRAFT" &&
      bill.total > 0 &&
      bill.currency.toUpperCase() === input.currency.toUpperCase() &&
      inPeriod(bill.issueDate, input),
  );

  for (const group of sortedGroups(groupBy(bills, supplierKey))) {
    const sorted = group.toSorted(compareBills);

    // Split purchases: individually below the threshold, together above it.
    const belowThreshold = sorted.filter(
      (bill) => toCents(bill.total) < thresholdCents,
    );
    for (const cluster of anchoredClusters(
      belowThreshold,
      profile.supplier.splitWindowDays,
    )) {
      const anchor = cluster[0];
      const combinedCents = cluster.reduce(
        (sum, bill) => sum + toCents(bill.total),
        0,
      );
      if (!anchor || cluster.length < 2 || combinedCents <= thresholdCents) {
        continue;
      }
      results.push(
        candidate(input, {
          ruleCode: "SUSPICIOUS_SUPPLIER_PAYMENT",
          severity: "HIGH",
          periodKey: "SPLIT",
          entityType: "SUPPLIER_BILL",
          entityId: anchor.id,
          title: "findings.SUSPICIOUS_SUPPLIER_PAYMENT.title",
          summary: "findings.SUSPICIOUS_SUPPLIER_PAYMENT.summarySplit",
          evidence: {
            subKinds: ["SPLIT_BELOW_THRESHOLD"],
            supplierName: anchor.supplierName,
            supplierTaxId: anchor.supplierTaxId,
            billIds: cluster.map((bill) => bill.id),
            billNumbers: cluster.map(billLabel),
            combinedAmount: roundToTwoDecimals(combinedCents / 100),
            threshold,
            currency: input.currency,
            windowDays: profile.supplier.splitWindowDays,
            issueDate: anchor.issueDate,
          },
        }),
      );
    }

    // Rapid duplicate amounts: same supplier, same amount, close together.
    for (const sameAmount of sortedGroups(
      groupBy(sorted, (bill) => String(toCents(bill.total))),
    )) {
      for (const cluster of anchoredClusters(
        sameAmount.toSorted(compareBills),
        profile.supplier.duplicateWindowDays,
      )) {
        const anchor = cluster[0];
        if (!anchor || cluster.length < 2) {
          continue;
        }
        const numbers = cluster
          .map((bill) => bill.billNumber)
          .filter((value): value is string => value !== null);
        const sameNumber =
          numbers.length === cluster.length &&
          new Set(numbers).size < numbers.length;
        results.push(
          candidate(input, {
            ruleCode: "SUSPICIOUS_SUPPLIER_PAYMENT",
            severity: sameNumber ? "HIGH" : "MEDIUM",
            periodKey: "DUPLICATE",
            entityType: "SUPPLIER_BILL",
            entityId: anchor.id,
            title: "findings.SUSPICIOUS_SUPPLIER_PAYMENT.title",
            summary: "findings.SUSPICIOUS_SUPPLIER_PAYMENT.summaryDuplicate",
            evidence: {
              subKinds: ["RAPID_DUPLICATE_AMOUNT"],
              supplierName: anchor.supplierName,
              supplierTaxId: anchor.supplierTaxId,
              billIds: cluster.map((bill) => bill.id),
              billNumbers: cluster.map(billLabel),
              amount: roundToTwoDecimals(anchor.total),
              combinedAmount: roundToTwoDecimals(
                cluster.reduce((sum, bill) => sum + toCents(bill.total), 0) /
                  100,
              ),
              threshold,
              currency: input.currency,
              windowDays: profile.supplier.duplicateWindowDays,
              issueDate: anchor.issueDate,
            },
          }),
        );
      }
    }
  }

  return results;
}

// ---------------------------------------------------------------------------
// 4. Unrecorded liabilities (r732)
// ---------------------------------------------------------------------------

export interface BankLineFact {
  id: string;
  /** ISO day the bank booked the line. */
  bookedDate: string;
  /** ISO day the money moved, null when the bank gave none. */
  valueDate: string | null;
  /** Signed: negative is an outflow. */
  amount: number;
  currency: string;
  counterparty: string | null;
  /** True when the line is already matched to a bill or a journal leg. */
  matched: boolean;
}

export interface UnrecordedLiabilityInput extends SupplierBillDetectorInput {
  bankLines: readonly BankLineFact[];
}

function cutoffSeverity(
  amount: number,
  currency: string,
  input: DetectorContext,
): AuditFindingSeverity {
  return currency.toUpperCase() === input.profile.currency &&
    amount >= input.profile.supplier.approvalThreshold
    ? "HIGH"
    : "MEDIUM";
}

export function detectUnrecordedLiabilities(
  input: UnrecordedLiabilityInput,
): AuditFindingCandidate[] {
  const results: AuditFindingCandidate[] = [];
  const latest = addDays(input.periodTo, input.profile.cutoff.lookaheadDays);

  for (const bill of input.bills.toSorted(compareBills)) {
    const recordedDate = bill.recordedAt.slice(0, 10);
    const postedInPeriod =
      bill.postedDate !== null && bill.postedDate <= input.periodTo;
    if (
      bill.total <= 0 ||
      bill.issueDate > input.periodTo ||
      recordedDate <= input.periodTo ||
      recordedDate > latest ||
      postedInPeriod
    ) {
      continue;
    }
    results.push(
      candidate(input, {
        ruleCode: "UNRECORDED_LIABILITY",
        severity: cutoffSeverity(bill.total, bill.currency, input),
        periodKey: input.periodTo,
        entityType: "SUPPLIER_BILL",
        entityId: bill.id,
        title: "findings.UNRECORDED_LIABILITY.title",
        summary: "findings.UNRECORDED_LIABILITY.summaryBill",
        evidence: {
          subKinds: ["POST_CUTOFF_BILL"],
          supplierName: bill.supplierName,
          supplierTaxId: bill.supplierTaxId,
          billNumber: bill.billNumber,
          billIds: [bill.id],
          amount: roundToTwoDecimals(bill.total),
          currency: bill.currency,
          issueDate: bill.issueDate,
          recordedDate,
          periodTo: input.periodTo,
          windowDays: input.profile.cutoff.lookaheadDays,
        },
      }),
    );
  }

  for (const line of input.bankLines.toSorted((a, b) =>
    compareText(a.id, b.id),
  )) {
    if (
      line.amount >= 0 ||
      line.matched ||
      line.valueDate === null ||
      line.valueDate > input.periodTo ||
      line.bookedDate <= input.periodTo ||
      line.bookedDate > latest
    ) {
      continue;
    }
    const outflow = roundToTwoDecimals(Math.abs(line.amount));
    results.push(
      candidate(input, {
        ruleCode: "UNRECORDED_LIABILITY",
        severity: cutoffSeverity(outflow, line.currency, input),
        periodKey: input.periodTo,
        entityType: "BANK_LINE",
        entityId: line.id,
        title: "findings.UNRECORDED_LIABILITY.title",
        summary: "findings.UNRECORDED_LIABILITY.summaryBank",
        evidence: {
          subKinds: ["POST_CUTOFF_BANK_OUTFLOW"],
          bankLineId: line.id,
          counterparty: line.counterparty,
          amount: outflow,
          currency: line.currency,
          issueDate: line.valueDate,
          recordedDate: line.bookedDate,
          periodTo: input.periodTo,
          windowDays: input.profile.cutoff.lookaheadDays,
        },
      }),
    );
  }

  return results;
}

// ---------------------------------------------------------------------------
// 5. Margin deterioration, financial weakness, ratio anomalies (r733, r513, r514)
// ---------------------------------------------------------------------------

/** Ratios as fractions (0.25 = 25 %). Null when the denominator is zero. */
export interface RatioSnapshot {
  grossMargin: number | null;
  operatingMargin: number | null;
  netMargin: number | null;
  /** Quick ratio (liquidity level 2): (current assets - inventory) / short-term liabilities. */
  quickRatio: number | null;
  currentRatio: number | null;
  cashRatio: number | null;
  /** Total liabilities / total assets. */
  debtRatio: number | null;
  equityRatio: number | null;
  assetTurnover: number | null;
  totalEquity: number;
}

export type IncomeStatementGroup =
  | "revenue"
  | "cogs"
  | "operatingExpenses"
  | "financialExpense"
  | "taxExpense";

export interface IncomeAccountDelta {
  accountId: string;
  code: string;
  name: string;
  group: IncomeStatementGroup;
  currentAmount: number;
  priorAmount: number;
}

export interface RatioDetectorInput extends DetectorContext {
  current: RatioSnapshot;
  /** The comparison period, null when it has no data. */
  prior: RatioSnapshot | null;
  accountDeltas: readonly IncomeAccountDelta[];
}

interface MarginSpec {
  metric: AuditMetric;
  subKind: AuditFindingSubKind;
  read: (snapshot: RatioSnapshot) => number | null;
  groups: readonly IncomeStatementGroup[];
}

const MARGIN_SPECS: readonly MarginSpec[] = [
  {
    metric: "GROSS_MARGIN",
    subKind: "GROSS_MARGIN_DROP",
    read: (snapshot) => snapshot.grossMargin,
    groups: ["revenue", "cogs"],
  },
  {
    metric: "OPERATING_MARGIN",
    subKind: "OPERATING_MARGIN_DROP",
    read: (snapshot) => snapshot.operatingMargin,
    groups: ["revenue", "cogs", "operatingExpenses"],
  },
  {
    metric: "NET_MARGIN",
    subKind: "NET_MARGIN_DROP",
    read: (snapshot) => snapshot.netMargin,
    groups: [
      "revenue",
      "cogs",
      "operatingExpenses",
      "financialExpense",
      "taxExpense",
    ],
  },
];

function topAccountDrivers(
  deltas: readonly IncomeAccountDelta[],
  groups: readonly IncomeStatementGroup[],
): AuditAffectedAccount[] {
  return deltas
    .filter((delta) => groups.includes(delta.group))
    .map((delta) => ({
      accountId: delta.accountId,
      code: delta.code,
      name: delta.name,
      currentAmount: roundToTwoDecimals(delta.currentAmount),
      priorAmount: roundToTwoDecimals(delta.priorAmount),
      deltaAmount: roundToTwoDecimals(delta.currentAmount - delta.priorAmount),
    }))
    .filter((account) => account.deltaAmount !== 0)
    .toSorted(
      (a, b) =>
        Math.abs(b.deltaAmount) - Math.abs(a.deltaAmount) ||
        compareText(a.code, b.code),
    )
    .slice(0, 5);
}

function relativeChangePercent(current: number, prior: number): number | null {
  return prior === 0
    ? null
    : roundToTwoDecimals(((current - prior) / Math.abs(prior)) * 100);
}

export function detectMarginDeterioration(
  input: RatioDetectorInput,
): AuditFindingCandidate[] {
  const { prior } = input;
  if (!prior) {
    return [];
  }
  const rules = input.profile.margin;
  const results: AuditFindingCandidate[] = [];

  for (const spec of MARGIN_SPECS) {
    const current = spec.read(input.current);
    const previous = spec.read(prior);
    if (current === null || previous === null) {
      continue;
    }
    const dropBps = (previous - current) * 10_000;
    if (dropBps <= rules.dropBps) {
      continue;
    }
    let severity: AuditFindingSeverity = "LOW";
    if (dropBps >= rules.highDropBps) {
      severity = "HIGH";
    } else if (dropBps >= rules.mediumDropBps) {
      severity = "MEDIUM";
    }
    results.push(
      candidate(input, {
        ruleCode: "MARGIN_DETERIORATION",
        severity,
        periodKey: rangeKey(input),
        entityType: "FINANCIAL_RATIO",
        entityId: spec.metric,
        title: "findings.MARGIN_DETERIORATION.title",
        summary: "findings.MARGIN_DETERIORATION.summary",
        evidence: {
          subKinds: [spec.subKind],
          metricName: spec.metric,
          currency: input.currency,
          currentValue: round4(current),
          priorValue: round4(previous),
          deltaBps: Math.round((current - previous) * 10_000),
          deltaPercent: relativeChangePercent(current, previous),
          threshold: rules.dropBps,
          periodFrom: input.periodFrom,
          periodTo: input.periodTo,
          affectedAccounts: topAccountDrivers(input.accountDeltas, spec.groups),
        },
      }),
    );
  }

  return results;
}

export function detectFinancialWeakness(
  input: RatioDetectorInput,
): AuditFindingCandidate[] {
  const rules = input.profile.weakness;
  const { current, prior } = input;
  const results: AuditFindingCandidate[] = [];
  const base = {
    ruleCode: "FINANCIAL_WEAKNESS" as const,
    periodKey: rangeKey(input),
    entityType: "FINANCIAL_RATIO" as const,
    title: "findings.FINANCIAL_WEAKNESS.title" as const,
  };
  const period = { periodFrom: input.periodFrom, periodTo: input.periodTo };

  if (
    current.quickRatio !== null &&
    current.quickRatio < rules.quickRatioMinimum
  ) {
    results.push(
      candidate(input, {
        ...base,
        severity:
          current.quickRatio < rules.quickRatioHighBelow ? "HIGH" : "MEDIUM",
        entityId: "QUICK_RATIO_L2",
        summary: "findings.FINANCIAL_WEAKNESS.summaryQuickRatio",
        evidence: {
          subKinds: ["LOW_QUICK_RATIO_L2"],
          metricName: "QUICK_RATIO_L2",
          currentValue: round4(current.quickRatio),
          priorValue: round4OrNull(prior?.quickRatio),
          threshold: rules.quickRatioMinimum,
          ...period,
        },
      }),
    );
  }

  if (current.totalEquity < 0) {
    results.push(
      candidate(input, {
        ...base,
        severity: "HIGH",
        entityId: "TOTAL_EQUITY",
        summary: "findings.FINANCIAL_WEAKNESS.summaryNegativeEquity",
        evidence: {
          subKinds: ["NEGATIVE_EQUITY"],
          metricName: "TOTAL_EQUITY",
          currency: input.currency,
          currentValue: roundToTwoDecimals(current.totalEquity),
          priorValue: prior ? roundToTwoDecimals(prior.totalEquity) : null,
          threshold: 0,
          ...period,
        },
      }),
    );
  }

  if (
    current.debtRatio !== null &&
    current.debtRatio > rules.debtRatioMaximum
  ) {
    results.push(
      candidate(input, {
        ...base,
        severity:
          current.debtRatio > rules.debtRatioHighAbove ? "HIGH" : "MEDIUM",
        entityId: "DEBT_RATIO",
        summary: "findings.FINANCIAL_WEAKNESS.summaryDebtRatio",
        evidence: {
          subKinds: ["HIGH_DEBT_RATIO"],
          metricName: "DEBT_RATIO",
          currentValue: round4(current.debtRatio),
          priorValue: round4OrNull(prior?.debtRatio),
          threshold: rules.debtRatioMaximum,
          ...period,
        },
      }),
    );
  }

  return results;
}

interface RatioSpec {
  metric: AuditMetric;
  read: (snapshot: RatioSnapshot) => number | null;
}

const RATIO_SPECS: readonly RatioSpec[] = [
  { metric: "CASH_RATIO", read: (snapshot) => snapshot.cashRatio },
  { metric: "CURRENT_RATIO", read: (snapshot) => snapshot.currentRatio },
  { metric: "QUICK_RATIO_L2", read: (snapshot) => snapshot.quickRatio },
  { metric: "DEBT_RATIO", read: (snapshot) => snapshot.debtRatio },
  { metric: "EQUITY_RATIO", read: (snapshot) => snapshot.equityRatio },
  { metric: "ASSET_TURNOVER", read: (snapshot) => snapshot.assetTurnover },
];

export function detectRatioAnomalies(
  input: RatioDetectorInput,
): AuditFindingCandidate[] {
  const { prior } = input;
  if (!prior) {
    return [];
  }
  const rules = input.profile.ratio;
  const results: AuditFindingCandidate[] = [];

  for (const spec of RATIO_SPECS) {
    const current = spec.read(input.current);
    const previous = spec.read(prior);
    if (
      current === null ||
      previous === null ||
      Math.abs(previous) < rules.minAbsPriorValue
    ) {
      continue;
    }
    const change = Math.abs(current - previous) / Math.abs(previous);
    if (change <= rules.jumpFraction) {
      continue;
    }
    results.push(
      candidate(input, {
        ruleCode: "RATIO_ANOMALY",
        severity: change > rules.highJumpFraction ? "HIGH" : "MEDIUM",
        periodKey: rangeKey(input),
        entityType: "FINANCIAL_RATIO",
        entityId: spec.metric,
        title: "findings.RATIO_ANOMALY.title",
        summary: "findings.RATIO_ANOMALY.summary",
        evidence: {
          subKinds: ["PERIOD_RATIO_SPIKE"],
          metricName: spec.metric,
          currentValue: round4(current),
          priorValue: round4(previous),
          deltaPercent: relativeChangePercent(current, previous),
          threshold: roundToTwoDecimals(rules.jumpFraction * 100),
          periodFrom: input.periodFrom,
          periodTo: input.periodTo,
        },
      }),
    );
  }

  return results;
}

export function detectMarginAndRatioAnomalies(
  input: RatioDetectorInput,
): AuditFindingCandidate[] {
  return [
    ...detectMarginDeterioration(input),
    ...detectFinancialWeakness(input),
    ...detectRatioAnomalies(input),
  ];
}
