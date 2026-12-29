/**
 * Pure integer-cent calculation helpers and AR aging bad-debt allowance suggestion engine.
 *
 * Client-safe: zero server-only or database imports.
 */

import type { ProvisionEventType, ProvisionStatus } from "./enum";

export interface BadDebtAgingTier {
  label: string;
  minDaysOverdue: number;
  maxDaysOverdue: number | null;
  ratePercent: number;
}

export const DEFAULT_BAD_DEBT_AGING_TIERS: readonly BadDebtAgingTier[] = [
  {
    label: "91-180d",
    minDaysOverdue: 91,
    maxDaysOverdue: 180,
    ratePercent: 20,
  },
  {
    label: "181-365d",
    minDaysOverdue: 181,
    maxDaysOverdue: 365,
    ratePercent: 50,
  },
  {
    label: ">365d",
    minDaysOverdue: 366,
    maxDaysOverdue: null,
    ratePercent: 100,
  },
] as const;

export interface OpenReceivableInvoiceInput {
  invoiceId: string;
  invoiceNumber: string | null;
  counterpartyName: string | null;
  dueDate: string | Date | null;
  currency: string;
  openAmountCents: number;
}

export interface BadDebtAgingTierSummary {
  label: string;
  minDaysOverdue: number;
  maxDaysOverdue: number | null;
  ratePercent: number;
  invoiceCount: number;
  overdueAmountCents: number;
  suggestedAllowanceCents: number;
}

export interface BadDebtAgingCurrencySummary {
  currency: string;
  overdueInvoiceCount: number;
  totalOverdueAmountCents: number;
  suggestedAllowanceCents: number;
}

export interface BadDebtAgingInvoiceSuggestion {
  invoiceId: string;
  invoiceNumber: string | null;
  counterpartyName: string | null;
  dueDate: string;
  daysOverdue: number;
  currency: string;
  openAmountCents: number;
  tierLabel: string;
  ratePercent: number;
  suggestedAllowanceCents: number;
}

export interface BadDebtAgingSuggestion {
  asOfDate: string;
  currency: string;
  excludedOtherCurrencyCount: number;
  totalOverdueInvoiceCount: number;
  totalOverdueAmountCents: number;
  totalSuggestedAllowanceCents: number;
  tiers: BadDebtAgingTierSummary[];
  byCurrency: BadDebtAgingCurrencySummary[];
  invoices: BadDebtAgingInvoiceSuggestion[];
}

/**
 * Format integer cents into a 2-decimal major-currency string without float drift.
 */
export function formatCents(cents: number): string {
  const safe = Math.trunc(cents);
  const sign = safe < 0 ? "-" : "";
  const abs = Math.abs(safe);
  const whole = Math.floor(abs / 100);
  const frac = abs % 100;
  return `${sign}${whole}.${frac.toString().padStart(2, "0")}`;
}

/**
 * Convert integer cents into major currency amount (exact to 2 decimal places).
 */
export function centsToMajorAmount(cents: number): number {
  return Number(formatCents(cents));
}

/**
 * Parse a positive decimal major-currency amount (max 2 decimal places) to integer cents.
 */
export function parseAmountToCents(amount: number): number | null {
  if (!Number.isFinite(amount) || amount <= 0) {
    return null;
  }
  const cents = Math.round(amount * 100);
  if (
    !Number.isSafeInteger(cents) ||
    cents <= 0 ||
    Math.abs(cents / 100 - amount) > 1e-9
  ) {
    return null;
  }
  return cents;
}

/**
 * Strictly parse a YYYY-MM-DD calendar date into UTC midnight.
 */
export function parseIsoCalendarDate(value: string): Date | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/u.exec(value);
  if (!match) {
    return null;
  }
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const date = new Date(Date.UTC(year, month - 1, day));
  if (
    !Number.isFinite(date.getTime()) ||
    date.getUTCFullYear() !== year ||
    date.getUTCMonth() !== month - 1 ||
    date.getUTCDate() !== day
  ) {
    return null;
  }
  return date;
}

/**
 * Current UTC date formatted as YYYY-MM-DD.
 */
export function todayIsoDate(): string {
  return new Date().toISOString().slice(0, 10);
}

function toUtcMidnightDate(input: string | Date): Date | null {
  if (input instanceof Date) {
    if (!Number.isFinite(input.getTime())) {
      return null;
    }
    return new Date(
      Date.UTC(input.getUTCFullYear(), input.getUTCMonth(), input.getUTCDate()),
    );
  }
  return parseIsoCalendarDate(input.slice(0, 10));
}

/**
 * Compute remaining active balance in integer cents.
 * Clamped at 0 if inputs are out of bounds.
 */
export function computeRemainingProvisionCents(
  originalAmountCents: number,
  releasedAmountCents: number,
  utilizedAmountCents: number,
): number {
  const remaining =
    Math.trunc(originalAmountCents) -
    Math.trunc(releasedAmountCents) -
    Math.trunc(utilizedAmountCents);
  return remaining > 0 ? remaining : 0;
}

/** What the books still hold for a provision. A draft is not in the books yet. */
export function setAsideCents(provision: {
  status: ProvisionStatus;
  originalAmountCents: number;
  releasedAmountCents: number;
  utilizedAmountCents: number;
}): number {
  return provision.status === "DRAFT"
    ? 0
    : computeRemainingProvisionCents(
        provision.originalAmountCents,
        provision.releasedAmountCents,
        provision.utilizedAmountCents,
      );
}

/**
 * Derive provision lifecycle status from cent balances and posting flag.
 * Optional `lastEventType` breaks ties when both utilization and release
 * bring the remaining balance to exactly 0.
 */
export function deriveProvisionStatus(
  originalAmountCents: number,
  releasedAmountCents: number,
  utilizedAmountCents: number,
  hasBeenPosted: boolean,
  lastEventType?: ProvisionEventType,
): ProvisionStatus {
  if (!hasBeenPosted) {
    return "DRAFT";
  }

  const released = Math.max(0, Math.trunc(releasedAmountCents));
  const utilized = Math.max(0, Math.trunc(utilizedAmountCents));
  const remaining = computeRemainingProvisionCents(
    originalAmountCents,
    released,
    utilized,
  );

  if (remaining === 0) {
    if (lastEventType === "UTILIZE") {
      return "UTILIZED";
    }
    if (lastEventType === "RELEASE") {
      return "RELEASED";
    }
    if (utilized > 0 && released === 0) {
      return "UTILIZED";
    }
    if (released > 0 && utilized === 0) {
      return "RELEASED";
    }
    return utilized >= released ? "UTILIZED" : "RELEASED";
  }

  if (released === 0 && utilized === 0) {
    return "POSTED";
  }

  return "PARTIALLY_RELEASED";
}

function clampRatePercent(value: number | undefined, fallback: number): number {
  if (value === undefined || !Number.isFinite(value)) {
    return fallback;
  }
  return Math.min(100, Math.max(0, value));
}

/**
 * Build customizable AR bad-debt aging tiers from optional rate overrides.
 */
export function buildBadDebtAgingTiers(overrides?: {
  tier91To180RatePercent?: number;
  tier181To365RatePercent?: number;
  tierOver365RatePercent?: number;
}): BadDebtAgingTier[] {
  return [
    {
      label: "91-180d",
      minDaysOverdue: 91,
      maxDaysOverdue: 180,
      ratePercent: clampRatePercent(overrides?.tier91To180RatePercent, 20),
    },
    {
      label: "181-365d",
      minDaysOverdue: 181,
      maxDaysOverdue: 365,
      ratePercent: clampRatePercent(overrides?.tier181To365RatePercent, 50),
    },
    {
      label: ">365d",
      minDaysOverdue: 366,
      maxDaysOverdue: null,
      ratePercent: clampRatePercent(overrides?.tierOver365RatePercent, 100),
    },
  ];
}

/**
 * Compute draft bad-debt allowance suggestions from open overdue receivable invoices.
 * Scoped strictly to a single currency so cross-currency amounts are never summed.
 * All monetary amounts are strictly integer cents.
 */
export function computeBadDebtAgingSuggestion(
  openInvoices: readonly OpenReceivableInvoiceInput[],
  asOfDate: string | Date,
  tiers: readonly BadDebtAgingTier[] = DEFAULT_BAD_DEBT_AGING_TIERS,
  currency?: string,
): BadDebtAgingSuggestion {
  const asOfUtc =
    toUtcMidnightDate(asOfDate) ?? toUtcMidnightDate(todayIsoDate());
  const normalizedAsOf = asOfUtc
    ? asOfUtc.toISOString().slice(0, 10)
    : todayIsoDate();
  const asOfMs = asOfUtc ? asOfUtc.getTime() : Date.now();

  const explicitCurrency =
    currency && currency.trim().length > 0
      ? currency.trim().toUpperCase()
      : null;
  const fallbackInvoiceCurrency = openInvoices.find(
    (inv) =>
      Math.trunc(inv.openAmountCents) > 0 && inv.currency.trim().length > 0,
  )?.currency;
  const scopedCurrency =
    explicitCurrency ??
    (fallbackInvoiceCurrency
      ? fallbackInvoiceCurrency.trim().toUpperCase()
      : "EUR");

  const tierSummaries: BadDebtAgingTierSummary[] = tiers.map((tier) => ({
    label: tier.label,
    minDaysOverdue: tier.minDaysOverdue,
    maxDaysOverdue: tier.maxDaysOverdue,
    ratePercent: tier.ratePercent,
    invoiceCount: 0,
    overdueAmountCents: 0,
    suggestedAllowanceCents: 0,
  }));

  const byCurrencyMap = new Map<string, BadDebtAgingCurrencySummary>();
  const matchedInvoices: BadDebtAgingInvoiceSuggestion[] = [];

  let excludedOtherCurrencyCount = 0;
  let totalOverdueInvoiceCount = 0;
  let totalOverdueAmountCents = 0;
  let totalSuggestedAllowanceCents = 0;

  for (const invoice of openInvoices) {
    const openCents = Math.trunc(invoice.openAmountCents);
    if (openCents <= 0 || !invoice.dueDate) {
      continue;
    }

    const dueUtc = toUtcMidnightDate(invoice.dueDate);
    if (!dueUtc) {
      continue;
    }

    const daysOverdue = Math.floor((asOfMs - dueUtc.getTime()) / 86_400_000);
    if (daysOverdue <= 0) {
      continue;
    }

    const matchedTierIndex = tierSummaries.findIndex(
      (tier) =>
        daysOverdue >= tier.minDaysOverdue &&
        (tier.maxDaysOverdue === null || daysOverdue <= tier.maxDaysOverdue),
    );
    if (matchedTierIndex === -1) {
      continue;
    }

    const invoiceCurrency = invoice.currency.trim().toUpperCase();
    if (invoiceCurrency !== scopedCurrency) {
      excludedOtherCurrencyCount += 1;
      continue;
    }

    const tier = tierSummaries[matchedTierIndex];
    if (!tier) {
      continue;
    }

    const suggestedCents = Math.round((openCents * tier.ratePercent) / 100);

    tier.invoiceCount += 1;
    tier.overdueAmountCents += openCents;
    tier.suggestedAllowanceCents += suggestedCents;

    const currencyEntry = byCurrencyMap.get(invoiceCurrency) ?? {
      currency: invoiceCurrency,
      overdueInvoiceCount: 0,
      totalOverdueAmountCents: 0,
      suggestedAllowanceCents: 0,
    };
    currencyEntry.overdueInvoiceCount += 1;
    currencyEntry.totalOverdueAmountCents += openCents;
    currencyEntry.suggestedAllowanceCents += suggestedCents;
    byCurrencyMap.set(invoiceCurrency, currencyEntry);

    totalOverdueInvoiceCount += 1;
    totalOverdueAmountCents += openCents;
    totalSuggestedAllowanceCents += suggestedCents;

    matchedInvoices.push({
      invoiceId: invoice.invoiceId,
      invoiceNumber: invoice.invoiceNumber,
      counterpartyName: invoice.counterpartyName,
      dueDate: dueUtc.toISOString().slice(0, 10),
      daysOverdue,
      currency: invoiceCurrency,
      openAmountCents: openCents,
      tierLabel: tier.label,
      ratePercent: tier.ratePercent,
      suggestedAllowanceCents: suggestedCents,
    });
  }

  const sortedInvoices = matchedInvoices.toSorted(
    (a, b) => b.daysOverdue - a.daysOverdue,
  );

  return {
    asOfDate: normalizedAsOf,
    currency: scopedCurrency,
    excludedOtherCurrencyCount,
    totalOverdueInvoiceCount,
    totalOverdueAmountCents,
    totalSuggestedAllowanceCents,
    tiers: tierSummaries,
    byCurrency: [...byCurrencyMap.values()].toSorted((a, b) =>
      a.currency.localeCompare(b.currency),
    ),
    invoices: sortedInvoices,
  };
}
