/**
 * 30 / 60 / 90-Day Cash Flow Forecast — Pure Deterministic Projection Model
 *
 * Uses exact integer cent arithmetic, single-currency isolation, customer
 * historical payment-delay adjustment, active recurring invoice schedules,
 * open AP bills, and estimated net VAT payable.
 */

import { encodeJournalCsv } from "@/chart-of-accounts/reports/journal-export/csv";
import {
  formatCsvAmount,
  type ReportCsvResult,
  slugifyReportCompany,
} from "@/chart-of-accounts/reports/report-csv";
import {
  addUtcDays,
  diffUtcDays,
  formatIsoDate,
  lastDayOfMonth,
  parseIsoDate,
} from "@/tax/calendar/model";

export const CASH_FORECAST_BUCKETS = [
  "overdue",
  "days_0_30",
  "days_31_60",
  "days_61_90",
  "beyond_90",
] as const;

export type CashForecastBucket = (typeof CASH_FORECAST_BUCKETS)[number];

export const CASH_FORECAST_ITEM_KINDS = [
  "AR_INVOICE",
  "RECURRING_INVOICE",
  "AP_BILL",
  "TAX_VAT_ESTIMATE",
] as const;

export type CashForecastItemKind = (typeof CASH_FORECAST_ITEM_KINDS)[number];

export const CASH_FORECAST_CONFIDENCES = [
  "committed",
  "scheduled",
  "estimated",
] as const;

export type CashForecastConfidence = (typeof CASH_FORECAST_CONFIDENCES)[number];

export const CASH_FORECAST_DIRECTIONS = ["inflow", "outflow"] as const;
export type CashForecastDirection = (typeof CASH_FORECAST_DIRECTIONS)[number];

export type RecurringFrequency = "MONTHLY" | "QUARTERLY" | "YEARLY";

export const MAX_CUSTOMER_DELAY_DAYS = 90;
export const FORECAST_HORIZON_DAYS = 90;

const ZERO = BigInt(0);
const HUNDRED = BigInt(100);
const FIFTY = BigInt(50);

/** Converts 1/10,000 ledger units (BigInt) into exact integer cents (half away from zero). */
export function roundLedgerUnitsToCents(units: bigint): number {
  if (units >= ZERO) {
    return Number((units + FIFTY) / HUNDRED);
  }
  return -Number((-units + FIFTY) / HUNDRED);
}

export function centsToMajor(cents: number): number {
  return Math.round(cents) / 100;
}

/**
 * Pure date advancement matching `src/payment/invoice/recurring/shared/engine.ts`.
 * Advances YYYY-MM-DD by 1, 3, or 12 months, clamping to the target month's last day.
 */
export function advanceScheduleDate(
  isoDate: string,
  frequency: RecurringFrequency,
): string {
  const { year, month, day } = parseIsoDate(isoDate);
  const monthsToAdd =
    frequency === "YEARLY" ? 12 : frequency === "QUARTERLY" ? 3 : 1;
  const totalMonths = year * 12 + (month - 1) + monthsToAdd;
  const targetYear = Math.floor(totalMonths / 12);
  const targetMonth = (totalMonths % 12) + 1;
  const clampedDay = Math.min(day, lastDayOfMonth(targetYear, targetMonth));
  return formatIsoDate(targetYear, targetMonth, clampedDay);
}

export function normalizeCustomerKey(params: {
  customerId?: string | null;
  customerName?: string | null;
}): { idKey: string | null; nameKey: string | null } {
  const idTrim = params.customerId?.trim();
  const nameTrim = params.customerName
    ?.trim()
    .replaceAll(/\s+/gu, " ")
    .toLowerCase();
  return {
    idKey: idTrim ? `id:${idTrim}` : null,
    nameKey: nameTrim ? `name:${nameTrim}` : null,
  };
}

export interface PaidInvoiceDelaySample {
  customerId: string | null;
  customerName: string | null;
  dueDate: string;
  paidAt: string;
}

export interface CustomerDelayLookup {
  byKey: ReadonlyMap<string, number>;
}

/**
 * Computes per-customer average days-late (`paidAt - dueDate`),
 * rounded to nearest integer and clamped to `[0, 90]` days.
 */
export function computeCustomerPaymentDelays(
  samples: readonly PaidInvoiceDelaySample[],
): CustomerDelayLookup {
  const stats = new Map<string, { sum: number; count: number }>();

  const record = (key: string | null, daysLate: number): void => {
    if (!key) {
      return;
    }
    const existing = stats.get(key) ?? { sum: 0, count: 0 };
    existing.sum += daysLate;
    existing.count += 1;
    stats.set(key, existing);
  };

  for (const sample of samples) {
    const daysLate = diffUtcDays(sample.dueDate, sample.paidAt);
    const { idKey, nameKey } = normalizeCustomerKey(sample);
    record(idKey, daysLate);
    record(nameKey, daysLate);
  }

  const byKey = new Map<string, number>();
  for (const [key, { sum, count }] of stats.entries()) {
    const avg = Math.round(sum / count);
    const clamped = Math.max(0, Math.min(MAX_CUSTOMER_DELAY_DAYS, avg));
    byKey.set(key, clamped);
  }

  return { byKey };
}

export function lookupCustomerDelay(
  lookup: CustomerDelayLookup,
  customer: { customerId?: string | null; customerName?: string | null },
): number {
  const { idKey, nameKey } = normalizeCustomerKey(customer);
  if (idKey && lookup.byKey.has(idKey)) {
    return lookup.byKey.get(idKey) ?? 0;
  }
  if (nameKey && lookup.byKey.has(nameKey)) {
    return lookup.byKey.get(nameKey) ?? 0;
  }
  return 0;
}

export function classifyForecastBucket(
  asOfDate: string,
  expectedDate: string,
): CashForecastBucket {
  const delta = diffUtcDays(asOfDate, expectedDate);
  if (delta < 0) {
    return "overdue";
  }
  if (delta <= 30) {
    return "days_0_30";
  }
  if (delta <= 60) {
    return "days_31_60";
  }
  if (delta <= 90) {
    return "days_61_90";
  }
  return "beyond_90";
}

export interface OpenInvoiceForecastInput {
  id: string;
  reference: string;
  customerId: string | null;
  customerName: string;
  dueDate: string | null;
  openCents: number;
}

export interface RecurringScheduleLineTemplate {
  description: string;
  quantity: number;
  unitPrice: number;
  taxRate: number;
}

export interface RecurringScheduleForecastInput {
  id: string;
  title: string;
  customerId: string | null;
  customerName: string;
  frequency: RecurringFrequency;
  nextRunDate: string;
  endDate: string | null;
  dueDays: number;
  lineTemplates: readonly RecurringScheduleLineTemplate[];
}

export interface OpenBillForecastInput {
  id: string;
  reference: string;
  supplierName: string;
  dueDate: string;
  openCents: number;
  isApproved: boolean;
}

export interface ExcludedCurrencySummary {
  currency: string;
  openInvoicesCount: number;
  openBillsCount: number;
  recurringSchedulesCount: number;
  glLinesCount: number;
}

export interface CashForecastItem {
  id: string;
  kind: CashForecastItemKind;
  direction: CashForecastDirection;
  sourceId: string;
  reference: string;
  counterparty: string;
  dueDate: string;
  expectedDate: string;
  appliedDelayDays: number;
  amount: number;
  bucket: CashForecastBucket;
  confidence: CashForecastConfidence;
}

export interface CashForecastBucketSummary {
  bucket: CashForecastBucket;
  inflows: number;
  outflows: number;
  netFlow: number;
  itemCount: number;
}

export interface CashForecastHorizonSummary {
  horizonDays: 30 | 60 | 90;
  endDate: string;
  openingCash: number;
  expectedInflows: number;
  expectedOutflows: number;
  netFlow: number;
  projectedClosingCash: number;
  minimumProjectedCash: number;
  lowCashWarning: boolean;
}

export interface CashForecastComputation {
  asOfDate: string;
  usePaymentDelayAdjustment: boolean;
  startingCash: number;
  estimatedNetVatPayable: number;
  nextVatDueDate: string | null;
  customerDelaysAppliedCount: number;
  horizon30: CashForecastHorizonSummary;
  horizon60: CashForecastHorizonSummary;
  horizon90: CashForecastHorizonSummary;
  buckets: CashForecastBucketSummary[];
  excludedOtherCurrencies: ExcludedCurrencySummary[];
  items: CashForecastItem[];
}

/** Computes total gross cents for a recurring invoice schedule's line templates. */
export function computeRecurringScheduleTotalCents(
  lineTemplates: readonly RecurringScheduleLineTemplate[],
): number {
  let totalCents = 0;
  for (const line of lineTemplates) {
    const net = Math.round(line.quantity * line.unitPrice * 100) / 100;
    const tax = Math.round(net * line.taxRate * 100) / 100;
    const grossCents = Math.round((net + tax) * 100);
    totalCents += grossCents;
  }
  return Math.max(0, totalCents);
}

interface InternalForecastEvent {
  item: CashForecastItem;
  amountCents: number;
}

function computeHorizon(params: {
  asOfDate: string;
  horizonDays: 30 | 60 | 90;
  startingCashCents: number;
  events: readonly InternalForecastEvent[];
}): CashForecastHorizonSummary {
  const endDate = addUtcDays(params.asOfDate, params.horizonDays);
  let inflowCents = 0;
  let outflowCents = 0;

  // Group net cash flows by effective settlement date (overdue items placed on asOfDate).
  const dailyNetCents = new Map<string, number>();

  for (const event of params.events) {
    if (event.item.expectedDate > endDate) {
      continue;
    }
    const signedCents =
      event.item.direction === "inflow"
        ? event.amountCents
        : -event.amountCents;

    if (event.item.direction === "inflow") {
      inflowCents += event.amountCents;
    } else {
      outflowCents += event.amountCents;
    }

    const effectiveDay =
      event.item.expectedDate < params.asOfDate
        ? params.asOfDate
        : event.item.expectedDate;
    dailyNetCents.set(
      effectiveDay,
      (dailyNetCents.get(effectiveDay) ?? 0) + signedCents,
    );
  }

  let runningCents = params.startingCashCents;
  let minCents = runningCents;
  const sortedDays = [...dailyNetCents.keys()].toSorted((a, b) =>
    a.localeCompare(b),
  );
  for (const day of sortedDays) {
    runningCents += dailyNetCents.get(day) ?? 0;
    if (runningCents < minCents) {
      minCents = runningCents;
    }
  }

  const netCents = inflowCents - outflowCents;
  const closingCents = params.startingCashCents + netCents;

  return {
    horizonDays: params.horizonDays,
    endDate,
    openingCash: centsToMajor(params.startingCashCents),
    expectedInflows: centsToMajor(inflowCents),
    expectedOutflows: centsToMajor(outflowCents),
    netFlow: centsToMajor(netCents),
    projectedClosingCash: centsToMajor(closingCents),
    minimumProjectedCash: centsToMajor(minCents),
    lowCashWarning: minCents < 0 || closingCents < 0,
  };
}

export function computeCashForecast(params: {
  asOfDate: string;
  usePaymentDelayAdjustment: boolean;
  startingCashCents: number;
  openInvoices: readonly OpenInvoiceForecastInput[];
  paidInvoicesForDelay: readonly PaidInvoiceDelaySample[];
  recurringSchedules: readonly RecurringScheduleForecastInput[];
  openBills: readonly OpenBillForecastInput[];
  netVatPayableCents: number;
  nextVatDueDate: string | null;
  vatAuthorityLabel: string;
  excludedOtherCurrencies: readonly ExcludedCurrencySummary[];
}): CashForecastComputation {
  const delayLookup = params.usePaymentDelayAdjustment
    ? computeCustomerPaymentDelays(params.paidInvoicesForDelay)
    : { byKey: new Map<string, number>() };

  const events: InternalForecastEvent[] = [];
  let customerDelaysAppliedCount = 0;

  // 1. Open AR Invoices
  for (const inv of params.openInvoices) {
    if (inv.openCents <= 0) {
      continue;
    }
    const dueDate = inv.dueDate ?? params.asOfDate;
    const appliedDelayDays = params.usePaymentDelayAdjustment
      ? lookupCustomerDelay(delayLookup, {
          customerId: inv.customerId,
          customerName: inv.customerName,
        })
      : 0;
    if (appliedDelayDays > 0) {
      customerDelaysAppliedCount += 1;
    }
    const expectedDate =
      appliedDelayDays > 0 ? addUtcDays(dueDate, appliedDelayDays) : dueDate;
    const bucket = classifyForecastBucket(params.asOfDate, expectedDate);
    events.push({
      amountCents: inv.openCents,
      item: {
        id: `ar:${inv.id}`,
        kind: "AR_INVOICE",
        direction: "inflow",
        sourceId: inv.id,
        reference: inv.reference,
        counterparty: inv.customerName,
        dueDate,
        expectedDate,
        appliedDelayDays,
        amount: centsToMajor(inv.openCents),
        bucket,
        confidence: "committed",
      },
    });
  }

  // 2. Active Recurring Invoice Schedules within 90 days
  const horizon90End = addUtcDays(params.asOfDate, FORECAST_HORIZON_DAYS);
  for (const sched of params.recurringSchedules) {
    const grossCents = computeRecurringScheduleTotalCents(sched.lineTemplates);
    if (grossCents <= 0) {
      continue;
    }
    let runDate = sched.nextRunDate;
    let safety = 0;
    while (runDate < params.asOfDate && safety < 120) {
      runDate = advanceScheduleDate(runDate, sched.frequency);
      safety += 1;
    }
    let occurrenceIndex = 0;
    while (
      runDate <= horizon90End &&
      (!sched.endDate || runDate <= sched.endDate) &&
      occurrenceIndex < 12
    ) {
      const dueDate = addUtcDays(runDate, Math.max(0, sched.dueDays));
      const appliedDelayDays = params.usePaymentDelayAdjustment
        ? lookupCustomerDelay(delayLookup, {
            customerId: sched.customerId,
            customerName: sched.customerName,
          })
        : 0;
      if (appliedDelayDays > 0) {
        customerDelaysAppliedCount += 1;
      }
      const expectedDate =
        appliedDelayDays > 0 ? addUtcDays(dueDate, appliedDelayDays) : dueDate;
      const bucket = classifyForecastBucket(params.asOfDate, expectedDate);

      events.push({
        amountCents: grossCents,
        item: {
          id: `rec:${sched.id}:${runDate}`,
          kind: "RECURRING_INVOICE",
          direction: "inflow",
          sourceId: sched.id,
          reference: `${sched.title} (${runDate})`,
          counterparty: sched.customerName,
          dueDate,
          expectedDate,
          appliedDelayDays,
          amount: centsToMajor(grossCents),
          bucket,
          confidence: "scheduled",
        },
      });

      runDate = advanceScheduleDate(runDate, sched.frequency);
      occurrenceIndex += 1;
    }
  }

  // 3. Open AP Supplier Bills
  for (const bill of params.openBills) {
    if (bill.openCents <= 0) {
      continue;
    }
    const bucket = classifyForecastBucket(params.asOfDate, bill.dueDate);
    events.push({
      amountCents: bill.openCents,
      item: {
        id: `ap:${bill.id}`,
        kind: "AP_BILL",
        direction: "outflow",
        sourceId: bill.id,
        reference: bill.reference,
        counterparty: bill.supplierName,
        dueDate: bill.dueDate,
        expectedDate: bill.dueDate,
        appliedDelayDays: 0,
        amount: centsToMajor(bill.openCents),
        bucket,
        confidence: bill.isApproved ? "committed" : "estimated",
      },
    });
  }

  // 4. Estimated Net VAT Payable (positive VAT_PAYABLE - VAT_RECEIVABLE)
  const positiveVatCents = Math.max(0, params.netVatPayableCents);
  if (positiveVatCents > 0 && params.nextVatDueDate) {
    const bucket = classifyForecastBucket(
      params.asOfDate,
      params.nextVatDueDate,
    );
    events.push({
      amountCents: positiveVatCents,
      item: {
        id: `vat:${params.nextVatDueDate}`,
        kind: "TAX_VAT_ESTIMATE",
        direction: "outflow",
        sourceId: "vat-net-payable",
        reference: `VAT (${params.nextVatDueDate})`,
        counterparty: params.vatAuthorityLabel,
        dueDate: params.nextVatDueDate,
        expectedDate: params.nextVatDueDate,
        appliedDelayDays: 0,
        amount: centsToMajor(positiveVatCents),
        bucket,
        confidence: "estimated",
      },
    });
  }

  // Build 5 bucket summaries
  const bucketTotals = new Map<
    CashForecastBucket,
    { inflowCents: number; outflowCents: number; itemCount: number }
  >();
  for (const b of CASH_FORECAST_BUCKETS) {
    bucketTotals.set(b, { inflowCents: 0, outflowCents: 0, itemCount: 0 });
  }
  for (const event of events) {
    const acc = bucketTotals.get(event.item.bucket);
    if (!acc) {
      continue;
    }
    if (event.item.direction === "inflow") {
      acc.inflowCents += event.amountCents;
    } else {
      acc.outflowCents += event.amountCents;
    }
    acc.itemCount += 1;
  }

  const buckets: CashForecastBucketSummary[] = CASH_FORECAST_BUCKETS.map(
    (bucket) => {
      const acc = bucketTotals.get(bucket) ?? {
        inflowCents: 0,
        outflowCents: 0,
        itemCount: 0,
      };
      return {
        bucket,
        inflows: centsToMajor(acc.inflowCents),
        outflows: centsToMajor(acc.outflowCents),
        netFlow: centsToMajor(acc.inflowCents - acc.outflowCents),
        itemCount: acc.itemCount,
      };
    },
  );

  // Build 30 / 60 / 90-day horizons
  const horizon30 = computeHorizon({
    asOfDate: params.asOfDate,
    horizonDays: 30,
    startingCashCents: params.startingCashCents,
    events,
  });
  const horizon60 = computeHorizon({
    asOfDate: params.asOfDate,
    horizonDays: 60,
    startingCashCents: params.startingCashCents,
    events,
  });
  const horizon90 = computeHorizon({
    asOfDate: params.asOfDate,
    horizonDays: 90,
    startingCashCents: params.startingCashCents,
    events,
  });

  // Sort items deterministically
  const items = events
    .map((e) => e.item)
    .toSorted(
      (a, b) =>
        a.expectedDate.localeCompare(b.expectedDate) ||
        a.direction.localeCompare(b.direction) ||
        b.amount - a.amount ||
        a.reference.localeCompare(b.reference),
    );

  const excludedOtherCurrencies = [...params.excludedOtherCurrencies].toSorted(
    (a, b) => a.currency.localeCompare(b.currency),
  );

  return {
    asOfDate: params.asOfDate,
    usePaymentDelayAdjustment: params.usePaymentDelayAdjustment,
    startingCash: centsToMajor(params.startingCashCents),
    estimatedNetVatPayable: centsToMajor(positiveVatCents),
    nextVatDueDate: params.nextVatDueDate,
    customerDelaysAppliedCount,
    horizon30,
    horizon60,
    horizon90,
    buckets,
    excludedOtherCurrencies,
    items,
  };
}

export function buildCashForecastCsv(params: {
  companyName?: string | null;
  currency: string;
  asOfDate: string;
  headers: {
    company: string;
    currency: string;
    kind: string;
    direction: string;
    reference: string;
    counterparty: string;
    dueDate: string;
    expectedDate: string;
    delayDays: string;
    bucket: string;
    confidence: string;
    amount: string;
  };
  kindLabels: Record<CashForecastItemKind, string>;
  directionLabels: Record<CashForecastDirection, string>;
  bucketLabels: Record<CashForecastBucket, string>;
  confidenceLabels: Record<CashForecastConfidence, string>;
  items: readonly CashForecastItem[];
}): ReportCsvResult | null {
  const company = params.companyName ?? "";
  const rows = params.items.map((item) => [
    { value: company },
    { value: params.currency },
    { value: params.kindLabels[item.kind] },
    { value: params.directionLabels[item.direction] },
    { value: item.reference },
    { value: item.counterparty },
    { value: item.dueDate },
    { value: item.expectedDate },
    { value: String(item.appliedDelayDays), numeric: true },
    { value: params.bucketLabels[item.bucket] },
    { value: params.confidenceLabels[item.confidence] },
    {
      value: formatCsvAmount(
        item.direction === "inflow" ? item.amount : -item.amount,
      ),
      numeric: true,
    },
  ]);

  const content = encodeJournalCsv(
    [
      params.headers.company,
      params.headers.currency,
      params.headers.kind,
      params.headers.direction,
      params.headers.reference,
      params.headers.counterparty,
      params.headers.dueDate,
      params.headers.expectedDate,
      params.headers.delayDays,
      params.headers.bucket,
      params.headers.confidence,
      params.headers.amount,
    ],
    rows,
  );
  if (!content) {
    return null;
  }
  const currencySlug =
    params.currency
      .trim()
      .toLowerCase()
      .replaceAll(/[^a-z0-9]+/gu, "") || "cur";
  return {
    filename: `cash-forecast-${slugifyReportCompany(params.companyName)}-${currencySlug}-${params.asOfDate}.csv`,
    content,
  };
}
