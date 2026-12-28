/**
 * Pure deterministic integer-cent calculator for AR Credit Control:
 * - Exact decimal <-> BigInt integer-cent parsing & formatting (no float drift)
 * - Customer credit exposure, utilization %, warning/breach/hold status
 * - Cent-exact instalment schedule splitting (remainder on final instalment)
 * - Live overdue instalment evaluation and payment allocation
 * - Half-up BigInt daily late-payment interest, B2B flat recovery compensation,
 *   and contractual percent/fixed penalty calculations.
 *
 * Client-safe: zero server-only or DB imports.
 */

import { z } from "zod";

import {
  type CreditLimitAlertStatus,
  DEFAULT_DAY_COUNT_BASIS,
  DEFAULT_EU_B2B_FLAT_RECOVERY_EUR,
  type InstalmentCadence,
  type InstalmentItemStatus,
  type InstalmentScheduleItem,
  type LateChargeRegime,
} from "./enum";

const MONEY_PATTERN = /^(-)?(\d+)(?:\.(\d{1,2}))?$/u;
const RATE_PATTERN = /^(\d+)(?:\.(\d{1,3}))?$/u;
const ISO_DATE_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/u;
const EMAIL_SCHEMA = z.email();

const ZERO = BigInt(0);
const TWO = BigInt(2);
const HUNDRED = BigInt(100);
const THOUSAND = BigInt(1000);
const TEN_THOUSAND = BigInt(10_000);
const HUNDRED_THOUSAND = BigInt(100_000);

/**
 * Normalizes a customer email to lowercase trimmed format.
 * Returns `null` when missing or syntactically invalid.
 */
export function normalizeCustomerEmail(
  email: string | null | undefined,
): string | null {
  const trimmed = email?.trim().toLowerCase();
  if (!trimmed) {
    return null;
  }
  return EMAIL_SCHEMA.safeParse(trimmed).success ? trimmed : null;
}

/**
 * Parses a decimal string or number (up to 2 decimal places) into exact BigInt cents.
 * Returns `null` when invalid.
 */
export function parseMoneyToCents(value: string | number): bigint | null {
  const raw =
    typeof value === "number"
      ? Number.isFinite(value)
        ? value.toFixed(2)
        : ""
      : value.trim();
  const match = MONEY_PATTERN.exec(raw);
  if (!match) {
    return null;
  }
  const negative = match[1] === "-";
  const wholePart = match[2] ?? "0";
  const fracPart = (match[3] ?? "").padEnd(2, "0");
  const cents = BigInt(wholePart) * HUNDRED + BigInt(fracPart);
  return negative ? -cents : cents;
}

/**
 * Formats exact BigInt cents into a fixed 2-decimal string (e.g. `100000 -> "1000.00"`).
 */
export function formatCentsToMoney(cents: bigint): string {
  const negative = cents < ZERO;
  const abs = negative ? -cents : cents;
  const whole = abs / HUNDRED;
  const frac = (abs % HUNDRED).toString().padStart(2, "0");
  return `${negative ? "-" : ""}${whole.toString()}.${frac}`;
}

/**
 * Parses a non-negative percentage rate with up to 3 decimal places into
 * integer milli-percent (e.g. `"11.15"` -> `11150n`, `"8.125"` -> `8125n`).
 */
export function parseRateToMilliPercent(value: string | number): bigint | null {
  const raw =
    typeof value === "number"
      ? Number.isFinite(value)
        ? value.toFixed(3)
        : ""
      : value.trim();
  const match = RATE_PATTERN.exec(raw);
  if (!match) {
    return null;
  }
  const wholePart = match[1] ?? "0";
  const fracPart = (match[2] ?? "").padEnd(3, "0");
  return BigInt(wholePart) * THOUSAND + BigInt(fracPart);
}

/**
 * Formats milli-percent into a 3-decimal rate string (`11150 -> "11.150"`).
 */
export function formatMilliPercentToRate(milliPercent: bigint): string {
  const whole = milliPercent / THOUSAND;
  const frac = (milliPercent % THOUSAND).toString().padStart(3, "0");
  return `${whole.toString()}.${frac}`;
}

/**
 * Exact BigInt half-up division for non-negative `numerator` and positive `denominator`.
 */
export function divideRoundHalfUp(
  numerator: bigint,
  denominator: bigint,
): bigint {
  if (denominator <= ZERO || numerator <= ZERO) {
    return ZERO;
  }
  return (numerator * TWO + denominator) / (TWO * denominator);
}

/**
 * Computes exact UTC day difference: `asOfDateIso - dueDateIso`.
 * Positive means overdue by N days; 0 means due today; negative means not yet due.
 */
export function diffDaysUtc(asOfDateIso: string, dueDateIso: string): number {
  const aMatch = ISO_DATE_PATTERN.exec(asOfDateIso);
  const dMatch = ISO_DATE_PATTERN.exec(dueDateIso);
  if (!aMatch || !dMatch) {
    return 0;
  }
  const asOfMs = Date.UTC(
    Number(aMatch[1]),
    Number(aMatch[2]) - 1,
    Number(aMatch[3]),
  );
  const dueMs = Date.UTC(
    Number(dMatch[1]),
    Number(dMatch[2]) - 1,
    Number(dMatch[3]),
  );
  return Math.round((asOfMs - dueMs) / 86_400_000);
}

/**
 * Adds N calendar days in UTC to an ISO date string (`YYYY-MM-DD`).
 */
export function addDaysUtc(isoDate: string, days: number): string {
  const match = ISO_DATE_PATTERN.exec(isoDate);
  if (!match) {
    return isoDate;
  }
  const ms =
    Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3])) +
    days * 86_400_000;
  return new Date(ms).toISOString().slice(0, 10);
}

/**
 * Adds N calendar months in UTC, clamping day-of-month to the target month's last day
 * (e.g., 2026-01-31 + 1 month -> 2026-02-28).
 */
export function addMonthsUtc(isoDate: string, months: number): string {
  const match = ISO_DATE_PATTERN.exec(isoDate);
  if (!match) {
    return isoDate;
  }
  const year = Number(match[1]);
  const monthIdx = Number(match[2]) - 1 + months;
  const day = Number(match[3]);
  const targetYear = year + Math.floor(monthIdx / 12);
  const targetMonth = ((monthIdx % 12) + 12) % 12;
  const lastDayOfTargetMonth = new Date(
    Date.UTC(targetYear, targetMonth + 1, 0),
  ).getUTCDate();
  const clampedDay = Math.min(day, lastDayOfTargetMonth);
  return new Date(Date.UTC(targetYear, targetMonth, clampedDay))
    .toISOString()
    .slice(0, 10);
}

export interface CreditExposureEvaluation {
  creditLimit: string;
  openExposure: string;
  availableCredit: string;
  excessAmount: string;
  utilizationPercent: number;
  isWarning: boolean;
  isBreached: boolean;
  alertStatus: CreditLimitAlertStatus;
}

/**
 * Evaluates a customer's credit utilization and alert state in a single currency.
 */
export function evaluateCreditExposure(params: {
  creditLimitCents: bigint;
  openExposureCents: bigint;
  warningThresholdPercent: number;
  creditHold: boolean;
}): CreditExposureEvaluation {
  const limit = params.creditLimitCents < ZERO ? ZERO : params.creditLimitCents;
  const open =
    params.openExposureCents < ZERO ? ZERO : params.openExposureCents;
  const threshold = Math.min(100, Math.max(1, params.warningThresholdPercent));

  const isBreached = open > limit;
  const isWarning =
    !isBreached && limit > ZERO && open * HUNDRED >= limit * BigInt(threshold);
  const availableCents = limit > open ? limit - open : ZERO;
  const excessCents = open > limit ? open - limit : ZERO;

  let utilizationPercent = 0;
  if (limit === ZERO) {
    utilizationPercent = open > ZERO ? 100 : 0;
  } else {
    const pctBasisPoints = divideRoundHalfUp(open * TEN_THOUSAND, limit);
    utilizationPercent = Number(pctBasisPoints) / 100;
  }

  const alertStatus: CreditLimitAlertStatus = params.creditHold
    ? "HOLD"
    : isBreached
      ? "BREACHED"
      : isWarning
        ? "WARNING"
        : "OK";

  return {
    creditLimit: formatCentsToMoney(limit),
    openExposure: formatCentsToMoney(open),
    availableCredit: formatCentsToMoney(availableCents),
    excessAmount: formatCentsToMoney(excessCents),
    utilizationPercent,
    isWarning,
    isBreached,
    alertStatus,
  };
}

/**
 * Splits `totalCents` into `count` exact integer-cent parts with any remainder
 * placed on the final instalment so `sum(parts) === totalCents` is guaranteed.
 * Returns `null` if `count < 1`, `totalCents <= 0n`, or `totalCents < BigInt(count)`.
 */
export function splitCentsIntoInstalments(
  totalCents: bigint,
  count: number,
): bigint[] | null {
  if (!Number.isInteger(count) || count < 1 || count > 60) {
    return null;
  }
  const countBig = BigInt(count);
  if (totalCents <= ZERO || totalCents < countBig) {
    return null;
  }
  const base = totalCents / countBig;
  const remainder = totalCents % countBig;
  const result: bigint[] = [];
  for (let i = 0; i < count; i += 1) {
    result.push(i === count - 1 ? base + remainder : base);
  }
  return result;
}

/**
 * Builds a complete cent-exact instalment schedule starting at `firstDueDate`.
 */
export function buildInstalmentSchedule(params: {
  totalCents: bigint;
  instalmentCount: number;
  firstDueDate: string;
  cadence: InstalmentCadence;
  intervalDays?: number;
  startIndex?: number;
}): InstalmentScheduleItem[] | null {
  if (!ISO_DATE_PATTERN.test(params.firstDueDate)) {
    return null;
  }
  const parts = splitCentsIntoInstalments(
    params.totalCents,
    params.instalmentCount,
  );
  if (!parts) {
    return null;
  }
  const intervalDays =
    params.intervalDays && params.intervalDays >= 1 ? params.intervalDays : 30;
  const startIndex = params.startIndex ?? 1;

  return parts.map((cents, offset) => {
    let dueDate = params.firstDueDate;
    if (offset > 0) {
      switch (params.cadence) {
        case "MONTHLY":
          dueDate = addMonthsUtc(params.firstDueDate, offset);
          break;
        case "BIWEEKLY":
          dueDate = addDaysUtc(params.firstDueDate, offset * 14);
          break;
        case "WEEKLY":
          dueDate = addDaysUtc(params.firstDueDate, offset * 7);
          break;
        case "CUSTOM_DAYS":
          dueDate = addDaysUtc(params.firstDueDate, offset * intervalDays);
          break;
      }
    }
    return {
      index: startIndex + offset,
      dueDate,
      amount: formatCentsToMoney(cents),
      status: "PENDING",
      paidAmount: "0.00",
    };
  });
}

/**
 * Evaluates current status and the payable balance, including closed schedules.
 */
export function evaluateInstalmentStatuses(
  instalments: InstalmentScheduleItem[],
  asOfDateIso: string,
  closed = false,
): {
  items: InstalmentScheduleItem[];
  totalAgreedCents: bigint;
  totalPaidCents: bigint;
  totalRemainingCents: bigint;
  paidCount: number;
  overdueCount: number;
  allPaid: boolean;
} {
  let totalAgreedCents = ZERO;
  let totalPaidCents = ZERO;
  let paidCount = 0;
  let overdueCount = 0;

  const items: InstalmentScheduleItem[] = instalments.map((item) => {
    const amountCents = parseMoneyToCents(item.amount) ?? ZERO;
    const paidCents = parseMoneyToCents(item.paidAmount) ?? ZERO;
    totalAgreedCents += amountCents;
    totalPaidCents += paidCents;

    let status: InstalmentItemStatus;
    if (paidCents >= amountCents && amountCents > ZERO) {
      status = "PAID";
      paidCount += 1;
    } else if (closed) {
      status = "CANCELLED";
    } else if (diffDaysUtc(asOfDateIso, item.dueDate) > 0) {
      status = "OVERDUE";
      overdueCount += 1;
    } else {
      status = "PENDING";
    }

    return {
      ...item,
      status,
    };
  });

  const totalRemainingCents =
    !closed && totalAgreedCents > totalPaidCents
      ? totalAgreedCents - totalPaidCents
      : ZERO;

  return {
    items,
    totalAgreedCents,
    totalPaidCents,
    totalRemainingCents,
    paidCount,
    overdueCount,
    allPaid: items.length > 0 && paidCount === items.length,
  };
}

/**
 * Allocates a payment (in exact cents) to a specific instalment or sequentially
 * across unpaid instalments. Rejects overpayment above remaining plan balance.
 */
export function applyInstalmentPayment(params: {
  instalments: InstalmentScheduleItem[];
  paymentCents: bigint;
  paidAtIso: string;
  asOfDateIso: string;
  instalmentIndex?: number;
}):
  | {
      ok: true;
      instalments: InstalmentScheduleItem[];
      allPaid: boolean;
    }
  | {
      ok: false;
      reason: "INVALID_AMOUNT" | "INSTALMENT_NOT_FOUND" | "OVERPAYMENT";
    } {
  if (params.paymentCents <= ZERO) {
    return { ok: false, reason: "INVALID_AMOUNT" };
  }

  const next = params.instalments.map((item) => ({ ...item }));

  if (params.instalmentIndex !== undefined) {
    const target = next.find((item) => item.index === params.instalmentIndex);
    if (!target) {
      return { ok: false, reason: "INSTALMENT_NOT_FOUND" };
    }
    const amountCents = parseMoneyToCents(target.amount) ?? ZERO;
    const alreadyPaidCents = parseMoneyToCents(target.paidAmount) ?? ZERO;
    const remainingCents =
      amountCents > alreadyPaidCents ? amountCents - alreadyPaidCents : ZERO;
    if (params.paymentCents > remainingCents) {
      return { ok: false, reason: "OVERPAYMENT" };
    }
    const updatedPaid = alreadyPaidCents + params.paymentCents;
    target.paidAmount = formatCentsToMoney(updatedPaid);
    if (updatedPaid >= amountCents) {
      target.status = "PAID";
      target.paidAt = params.paidAtIso;
    }
  } else {
    let totalRemaining = ZERO;
    for (const item of next) {
      const amountCents = parseMoneyToCents(item.amount) ?? ZERO;
      const paidCents = parseMoneyToCents(item.paidAmount) ?? ZERO;
      if (amountCents > paidCents) {
        totalRemaining += amountCents - paidCents;
      }
    }
    if (params.paymentCents > totalRemaining) {
      return { ok: false, reason: "OVERPAYMENT" };
    }
    let toAllocate = params.paymentCents;
    for (const item of next) {
      if (toAllocate <= ZERO) {
        break;
      }
      const amountCents = parseMoneyToCents(item.amount) ?? ZERO;
      const paidCents = parseMoneyToCents(item.paidAmount) ?? ZERO;
      const remaining =
        amountCents > paidCents ? amountCents - paidCents : ZERO;
      if (remaining <= ZERO) {
        continue;
      }
      const applied = toAllocate < remaining ? toAllocate : remaining;
      const updatedPaid = paidCents + applied;
      item.paidAmount = formatCentsToMoney(updatedPaid);
      if (updatedPaid >= amountCents) {
        item.status = "PAID";
        item.paidAt = params.paidAtIso;
      }
      toAllocate -= applied;
    }
  }

  const evaluated = evaluateInstalmentStatuses(next, params.asOfDateIso);
  return {
    ok: true,
    instalments: evaluated.items,
    allPaid: evaluated.allPaid,
  };
}

export interface LateChargeCalculationInput {
  principalCents: bigint;
  currency: string;
  daysOverdue: number;
  regime: LateChargeRegime;
  annualInterestRatePercent: string | number;
  dayCountBasis?: number;
  flatRecoveryAmount?: string | number | null;
  contractualPenaltyPercent?: string | number | null;
  contractualPenaltyFixed?: string | number | null;
}

export interface LateChargeCalculationResult {
  principalAmount: string;
  currency: string;
  daysOverdue: number;
  regime: LateChargeRegime;
  annualInterestRatePercent: string;
  dayCountBasis: number;
  interestAmount: string;
  flatRecoveryAmount: string;
  contractualPenaltyAmount: string;
  totalChargeAmount: string;
}

/**
 * Deterministic exact BigInt late-payment interest, B2B flat recovery compensation,
 * and contractual penalty calculator.
 *
 * Daily interest: `principalCents * rateMilliPercent * daysOverdue / (100_000 * dayCountBasis)`
 * rounded half-up to exact cents.
 */
export function calculateDraftLateCharge(
  input: LateChargeCalculationInput,
): LateChargeCalculationResult | null {
  if (input.principalCents <= ZERO || input.daysOverdue <= 0) {
    return null;
  }
  const basis = input.dayCountBasis ?? DEFAULT_DAY_COUNT_BASIS;
  if (basis !== 360 && basis !== 365 && basis !== 366) {
    return null;
  }
  const rateMilli = parseRateToMilliPercent(input.annualInterestRatePercent);
  if (rateMilli === null || rateMilli < ZERO) {
    return null;
  }

  // Daily interest rounded half-up to exact cents
  const interestNumerator =
    input.principalCents * rateMilli * BigInt(input.daysOverdue);
  const interestDenominator = HUNDRED_THOUSAND * BigInt(basis);
  const interestCents = divideRoundHalfUp(
    interestNumerator,
    interestDenominator,
  );

  // Configurable B2B flat recovery compensation (defaults to EUR 40 in STATUTORY_B2B_DRAFT when currency is EUR)
  let flatRecoveryCents = ZERO;
  if (
    input.flatRecoveryAmount !== undefined &&
    input.flatRecoveryAmount !== null &&
    String(input.flatRecoveryAmount).trim() !== ""
  ) {
    const parsed = parseMoneyToCents(input.flatRecoveryAmount);
    if (parsed === null || parsed < ZERO) {
      return null;
    }
    flatRecoveryCents = parsed;
  } else if (
    input.regime === "STATUTORY_B2B_DRAFT" &&
    input.currency.toUpperCase() === "EUR"
  ) {
    flatRecoveryCents =
      parseMoneyToCents(DEFAULT_EU_B2B_FLAT_RECOVERY_EUR) ?? BigInt(4000);
  }

  // Contractual penalty depending on regime
  let contractualPenaltyCents = ZERO;
  if (input.regime === "CONTRACTUAL_PERCENT") {
    const penaltyRateRaw = input.contractualPenaltyPercent ?? "0";
    const penaltyMilli = parseRateToMilliPercent(penaltyRateRaw);
    if (penaltyMilli === null || penaltyMilli < ZERO) {
      return null;
    }
    contractualPenaltyCents = divideRoundHalfUp(
      input.principalCents * penaltyMilli,
      HUNDRED_THOUSAND,
    );
  } else if (input.regime === "CONTRACTUAL_FIXED") {
    const penaltyFixedRaw = input.contractualPenaltyFixed ?? "0.00";
    const parsedFixed = parseMoneyToCents(penaltyFixedRaw);
    if (parsedFixed === null || parsedFixed < ZERO) {
      return null;
    }
    contractualPenaltyCents = parsedFixed;
  }

  const totalChargeCents =
    interestCents + flatRecoveryCents + contractualPenaltyCents;

  return {
    principalAmount: formatCentsToMoney(input.principalCents),
    currency: input.currency.toUpperCase(),
    daysOverdue: input.daysOverdue,
    regime: input.regime,
    annualInterestRatePercent: formatMilliPercentToRate(rateMilli),
    dayCountBasis: basis,
    interestAmount: formatCentsToMoney(interestCents),
    flatRecoveryAmount: formatCentsToMoney(flatRecoveryCents),
    contractualPenaltyAmount: formatCentsToMoney(contractualPenaltyCents),
    totalChargeAmount: formatCentsToMoney(totalChargeCents),
  };
}
