/**
 * Pure Deterministic FIFO Cost-Layer Allocation, Expiry & Ageing Math
 *
 * Zero database or framework side-effects. Uses 4-decimal scaled integer
 * quantities (QTY_SCALE = 10_000) to match numeric(12, 4) without float drift,
 * and integer cents for exact monetary valuation.
 */

import type { AgeingBucket, ExpiryStatus, LotStatus } from "./enum";

export const QTY_SCALE = 10_000;
const MS_PER_DAY = 86_400_000;

export interface FifoLotInput {
  id: string;
  lotNumber: string;
  serialNumber: string | null;
  receivedAt: Date;
  createdAt: Date;
  expiresAt: string | null;
  remainingQty: number;
  unitCostCents: number;
  currency: string;
  status: LotStatus;
}

export interface FifoAllocationSlice {
  lotId: string;
  lotNumber: string;
  serialNumber: string | null;
  quantityIssued: number;
  remainingAfter: number;
  newStatus: LotStatus;
  unitCostCents: number;
  totalCostCents: number;
  currency: string;
}

export type FifoAllocationResult =
  | {
      ok: true;
      slices: FifoAllocationSlice[];
      totalQuantityIssued: number;
      totalCostCents: number;
      weightedUnitCostCents: number;
      currency: string;
    }
  | {
      ok: false;
      reason: "invalidQuantity" | "insufficientQuantity" | "mixedCurrency";
      requestedQty: number;
      availableQty: number;
    };

export function toQtyUnits(value: number): number | null {
  if (!Number.isFinite(value)) {
    return null;
  }
  const scaled = Math.round(value * QTY_SCALE);
  if (!Number.isSafeInteger(scaled)) {
    return null;
  }
  if (Math.abs(scaled / QTY_SCALE - value) > 1e-9) {
    return null;
  }
  return scaled;
}

export function fromQtyUnits(units: number): number {
  return units / QTY_SCALE;
}

export function parseIsoDateUtc(value: string): Date | null {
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

export function toIsoDateUtc(date: Date): string {
  return date.toISOString().slice(0, 10);
}

/**
 * Computes whole elapsed UTC calendar days between receivedAt and asOfDate.
 * Clamped to >= 0 when a lot was received later on the same or future date.
 */
export function computeAgeDays(receivedAt: Date, asOfDateIso: string): number {
  const asOfUtc = parseIsoDateUtc(asOfDateIso);
  if (!asOfUtc) {
    return 0;
  }
  const receivedUtcDay = Date.UTC(
    receivedAt.getUTCFullYear(),
    receivedAt.getUTCMonth(),
    receivedAt.getUTCDate(),
  );
  const diffDays = Math.floor(
    (asOfUtc.getTime() - receivedUtcDay) / MS_PER_DAY,
  );
  return diffDays < 0 ? 0 : diffDays;
}

export function classifyAgeingBucket(ageDays: number): AgeingBucket {
  if (ageDays <= 30) {
    return "0-30";
  }
  if (ageDays <= 60) {
    return "31-60";
  }
  if (ageDays <= 90) {
    return "61-90";
  }
  if (ageDays <= 180) {
    return "91-180";
  }
  return "180+";
}

export function computeDaysUntilExpiry(
  expiresAtIso: string | null,
  asOfDateIso: string,
): number | null {
  if (!expiresAtIso) {
    return null;
  }
  const expiresUtc = parseIsoDateUtc(expiresAtIso);
  const asOfUtc = parseIsoDateUtc(asOfDateIso);
  if (!expiresUtc || !asOfUtc) {
    return null;
  }
  return Math.floor((expiresUtc.getTime() - asOfUtc.getTime()) / MS_PER_DAY);
}

export function classifyExpiryStatus(
  expiresAtIso: string | null,
  asOfDateIso: string,
  expiringWithinDays: number,
  lotStatus: LotStatus,
): { expiryStatus: ExpiryStatus; daysUntilExpiry: number | null } {
  const daysUntilExpiry = computeDaysUntilExpiry(expiresAtIso, asOfDateIso);
  if (lotStatus === "EXPIRED") {
    return { expiryStatus: "EXPIRED", daysUntilExpiry };
  }
  if (daysUntilExpiry === null) {
    return { expiryStatus: "NONE", daysUntilExpiry: null };
  }
  if (daysUntilExpiry < 0) {
    return { expiryStatus: "EXPIRED", daysUntilExpiry };
  }
  if (daysUntilExpiry <= expiringWithinDays) {
    return { expiryStatus: "EXPIRING_SOON", daysUntilExpiry };
  }
  return { expiryStatus: "OK", daysUntilExpiry };
}

export function compareFifoOrder(a: FifoLotInput, b: FifoLotInput): number {
  const receivedDiff = a.receivedAt.getTime() - b.receivedAt.getTime();
  if (receivedDiff !== 0) {
    return receivedDiff;
  }
  const createdDiff = a.createdAt.getTime() - b.createdAt.getTime();
  if (createdDiff !== 0) {
    return createdDiff;
  }
  if (a.id < b.id) {
    return -1;
  }
  if (a.id > b.id) {
    return 1;
  }
  return 0;
}

export function isLotEligibleForFifo(
  lot: FifoLotInput,
  asOfDateIso: string,
  includeExpired: boolean,
): boolean {
  if (lot.status !== "OPEN") {
    return false;
  }
  const remUnits = toQtyUnits(lot.remainingQty);
  if (remUnits === null || remUnits <= 0) {
    return false;
  }
  if (!includeExpired && lot.expiresAt !== null) {
    const daysLeft = computeDaysUntilExpiry(lot.expiresAt, asOfDateIso);
    if (daysLeft !== null && daysLeft < 0) {
      return false;
    }
  }
  return true;
}

/**
 * Deterministically allocates requestedQty across eligible OPEN FIFO layers.
 * Sorted strictly by (receivedAt ASC, createdAt ASC, id ASC).
 */
export function allocateFifoLayers(opts: {
  lots: readonly FifoLotInput[];
  requestedQty: number;
  asOfDate?: string;
  includeExpired?: boolean;
}): FifoAllocationResult {
  const requestedUnits = toQtyUnits(opts.requestedQty);
  if (requestedUnits === null || requestedUnits <= 0) {
    return {
      ok: false,
      reason: "invalidQuantity",
      requestedQty: opts.requestedQty,
      availableQty: 0,
    };
  }

  const asOfDateIso = opts.asOfDate ?? toIsoDateUtc(new Date());
  const includeExpired = opts.includeExpired ?? false;

  const eligible = opts.lots
    .filter((lot) => isLotEligibleForFifo(lot, asOfDateIso, includeExpired))
    .toSorted(compareFifoOrder);

  let availableUnits = 0;
  for (const lot of eligible) {
    const units = toQtyUnits(lot.remainingQty);
    if (units && units > 0) {
      availableUnits += units;
    }
  }

  if (availableUnits < requestedUnits) {
    return {
      ok: false,
      reason: "insufficientQuantity",
      requestedQty: fromQtyUnits(requestedUnits),
      availableQty: fromQtyUnits(availableUnits),
    };
  }

  let remainingNeeded = requestedUnits;
  let totalCostCents = 0;
  const slices: FifoAllocationSlice[] = [];
  let currency: string | null = null;

  for (const lot of eligible) {
    if (remainingNeeded <= 0) {
      break;
    }
    const lotUnits = toQtyUnits(lot.remainingQty) ?? 0;
    if (lotUnits <= 0) {
      continue;
    }
    if (currency === null) {
      currency = lot.currency.toUpperCase();
    } else if (lot.currency.toUpperCase() !== currency) {
      return {
        ok: false,
        reason: "mixedCurrency",
        requestedQty: fromQtyUnits(requestedUnits),
        availableQty: fromQtyUnits(availableUnits),
      };
    }

    const takeUnits = Math.min(lotUnits, remainingNeeded);
    const remainingAfterUnits = lotUnits - takeUnits;
    const quantityIssued = fromQtyUnits(takeUnits);
    const remainingAfter = fromQtyUnits(remainingAfterUnits);
    const sliceCostCents = Math.round(quantityIssued * lot.unitCostCents);

    slices.push({
      lotId: lot.id,
      lotNumber: lot.lotNumber,
      serialNumber: lot.serialNumber,
      quantityIssued,
      remainingAfter,
      newStatus: remainingAfterUnits === 0 ? "DEPLETED" : "OPEN",
      unitCostCents: lot.unitCostCents,
      totalCostCents: sliceCostCents,
      currency,
    });

    totalCostCents += sliceCostCents;
    remainingNeeded -= takeUnits;
  }

  const totalQuantityIssued = fromQtyUnits(requestedUnits);
  const weightedUnitCostCents = Math.round(
    totalCostCents / totalQuantityIssued,
  );

  return {
    ok: true,
    slices,
    totalQuantityIssued,
    totalCostCents,
    weightedUnitCostCents,
    currency: currency ?? "EUR",
  };
}
