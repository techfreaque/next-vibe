/**
 * Client-safe cent-exact loan & lease amortization schedule engine.
 *
 * Guarantees exact integer-cent conservation across ANNUITY, LINEAR_PRINCIPAL,
 * and INTEREST_ONLY schedules with 30/360, ACT/365, and ACT/360 day-count bases:
 *   - sum(principalPaymentCents) === principalCents - residualCents
 *   - instalment[i].closingBalanceCents === instalment[i].openingBalanceCents - instalment[i].principalPaymentCents
 *   - instalment[i + 1].openingBalanceCents === instalment[i].closingBalanceCents
 *   - instalment[n - 1].closingBalanceCents === residualCents
 */

import {
  type DebtAmortizationMethod,
  type DebtDayCountBasis,
  type DebtFacilityType,
  isLeaseFacilityType,
  ISO_DATE_REGEX,
} from "./enum";

export interface PlannedDebtInstalment {
  instalmentNumber: number;
  dueDate: string;
  openingBalanceCents: number;
  principalPaymentCents: number;
  interestPaymentCents: number;
  totalPaymentCents: number;
  closingBalanceCents: number;
  openingBalance: string;
  principalPayment: string;
  interestPayment: string;
  totalPayment: string;
  closingBalance: string;
}

export interface LeaseAccountingSummary {
  isDraftPolicyReview: boolean;
  presentValueCents: number;
  presentValue: string;
  initialRouAssetCents: number;
  initialRouAsset: string;
  monthlyRouAmortizationCents: number;
  monthlyRouAmortization: string;
  finalMonthRouAmortizationCents: number;
  finalMonthRouAmortization: string;
  totalLeasePaymentsCents: number;
  totalLeasePayments: string;
  totalInterestUnwindingCents: number;
  totalInterestUnwinding: string;
  impliedMonthlyPaymentCents: number;
  impliedMonthlyPayment: string;
}

export interface GeneratedAmortizationSchedule {
  principalCents: number;
  residualCents: number;
  totalPrincipalCents: number;
  totalInterestCents: number;
  totalPaymentsCents: number;
  principalAmount: string;
  residualValue: string;
  totalPrincipal: string;
  totalInterest: string;
  totalPayments: string;
  instalments: PlannedDebtInstalment[];
  leaseSummary: LeaseAccountingSummary | null;
}

const MS_PER_DAY = 86_400_000;

/**
 * Parse a positive monetary amount (max 2 decimal places) to exact integer cents.
 */
export function parsePositiveAmountToCents(amount: number): number | null {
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
 * Parse a non-negative monetary amount (max 2 decimal places) to exact integer cents.
 */
export function parseNonNegativeAmountToCents(amount: number): number | null {
  if (!Number.isFinite(amount) || amount < 0) {
    return null;
  }
  const cents = Math.round(amount * 100);
  if (
    !Number.isSafeInteger(cents) ||
    cents < 0 ||
    Math.abs(cents / 100 - amount) > 1e-9
  ) {
    return null;
  }
  return cents;
}

/** Parse a DB numeric string (e.g. "1234.56") into integer cents. */
export function parseDecimalStringToCents(value: string): number {
  const trimmed = value.trim();
  const match = /^(-)?(\d+)(?:\.(\d{1,2}))?$/u.exec(trimmed);
  if (match) {
    const sign = match[1] ? -1 : 1;
    const whole = Number(match[2]);
    const frac = Number((match[3] ?? "").padEnd(2, "0"));
    return sign * (whole * 100 + frac);
  }
  const parsed = Number(trimmed);
  if (!Number.isFinite(parsed)) {
    return 0;
  }
  return Math.round(parsed * 100);
}

/** Format integer cents into a fixed 2-decimal string (e.g. "1250.00"). */
export function formatCents(cents: number): string {
  const safe = Math.round(cents);
  const sign = safe < 0 ? "-" : "";
  const abs = Math.abs(safe);
  const whole = Math.floor(abs / 100);
  const frac = (abs % 100).toString().padStart(2, "0");
  return `${sign}${whole}.${frac}`;
}

/** Format an annual interest rate percent to 3 decimal places (e.g. "4.750"). */
export function formatRatePercent(ratePercent: number): string {
  const safe = Number.isFinite(ratePercent) ? ratePercent : 0;
  return safe.toFixed(3);
}

/** Parse a strict YYYY-MM-DD calendar date into a UTC midnight Date, or null if invalid. */
export function parseIsoCalendarDate(value: string): Date | null {
  if (!ISO_DATE_REGEX.test(value)) {
    return null;
  }
  const year = Number(value.slice(0, 4));
  const month = Number(value.slice(5, 7));
  const day = Number(value.slice(8, 10));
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

/** Add `monthsToAdd` calendar months to an ISO YYYY-MM-DD date, clamping day-of-month to month end. */
export function addCalendarMonths(
  startDate: string,
  monthsToAdd: number,
): string | null {
  const parsed = parseIsoCalendarDate(startDate);
  if (!parsed || !Number.isSafeInteger(monthsToAdd)) {
    return null;
  }
  const startYear = parsed.getUTCFullYear();
  const startMonthIndex = parsed.getUTCMonth();
  const startDay = parsed.getUTCDate();

  const targetTotalMonths = startYear * 12 + startMonthIndex + monthsToAdd;
  if (targetTotalMonths < 0) {
    return null;
  }
  const targetYear = Math.floor(targetTotalMonths / 12);
  const targetMonthIndex = targetTotalMonths % 12;
  const daysInTargetMonth = new Date(
    Date.UTC(targetYear, targetMonthIndex + 1, 0),
  ).getUTCDate();
  const clampedDay = Math.min(startDay, daysInTargetMonth);

  return `${String(targetYear).padStart(4, "0")}-${String(targetMonthIndex + 1).padStart(2, "0")}-${String(clampedDay).padStart(2, "0")}`;
}

/** Exact UTC calendar day count between two YYYY-MM-DD dates. */
export function daysBetweenIsoDates(fromDate: string, toDate: string): number {
  const start = parseIsoCalendarDate(fromDate);
  const end = parseIsoCalendarDate(toDate);
  if (!start || !end) {
    return 30;
  }
  const diff = Math.round((end.getTime() - start.getTime()) / MS_PER_DAY);
  return diff > 0 ? diff : 0;
}

/** Year fraction for a single monthly period according to the day-count basis. */
export function periodInterestFraction(
  prevDate: string,
  dueDate: string,
  dayCountBasis: DebtDayCountBasis,
): number {
  if (dayCountBasis === "30_360") {
    return 30 / 360;
  }
  const actualDays = daysBetweenIsoDates(prevDate, dueDate);
  if (dayCountBasis === "ACT_365") {
    return actualDays / 365;
  }
  return actualDays / 360;
}

/** Compute rounded integer-cent interest for one period. */
export function computePeriodInterestCents(
  openingBalanceCents: number,
  annualInterestRatePercent: number,
  prevDate: string,
  dueDate: string,
  dayCountBasis: DebtDayCountBasis,
): number {
  if (openingBalanceCents <= 0 || annualInterestRatePercent <= 0) {
    return 0;
  }
  const fraction = periodInterestFraction(prevDate, dueDate, dayCountBasis);
  return Math.round(
    openingBalanceCents * (annualInterestRatePercent / 100) * fraction,
  );
}

/**
 * Compute present value (in integer cents) of ordinary monthly lease payments
 * discounted at the annual incremental borrowing rate.
 */
export function computeLeasePresentValue(
  monthlyPaymentCents: number,
  termMonths: number,
  annualRatePercent: number,
): number {
  if (
    !Number.isFinite(monthlyPaymentCents) ||
    monthlyPaymentCents < 0 ||
    !Number.isSafeInteger(termMonths) ||
    termMonths < 1 ||
    termMonths > 360 ||
    !Number.isFinite(annualRatePercent) ||
    annualRatePercent < 0
  ) {
    return 0;
  }
  if (annualRatePercent === 0) {
    return Math.round(monthlyPaymentCents * termMonths);
  }
  const monthlyRate = annualRatePercent / 100 / 12;
  const discountFactor = (1 - (1 + monthlyRate) ** -termMonths) / monthlyRate;
  return Math.round(monthlyPaymentCents * discountFactor);
}

/**
 * Compute a draft Finance / Operating Lease liability & ROU asset amortization summary.
 * Clearly flagged as a draft accounting schedule pending accountant policy review.
 */
export function buildLeaseAccountingSummary(params: {
  facilityType: DebtFacilityType;
  principalCents: number;
  residualCents: number;
  termMonths: number;
  annualInterestRatePercent: number;
  totalInterestCents: number;
  totalPaymentsCents: number;
}): LeaseAccountingSummary | null {
  if (!isLeaseFacilityType(params.facilityType)) {
    return null;
  }
  const monthlyRate = params.annualInterestRatePercent / 100 / 12;
  let impliedMonthlyPaymentCents: number;
  if (params.annualInterestRatePercent === 0) {
    impliedMonthlyPaymentCents = Math.round(
      (params.principalCents - params.residualCents) / params.termMonths,
    );
  } else {
    const discountPow = (1 + monthlyRate) ** -params.termMonths;
    const pvAmortizable =
      params.principalCents - params.residualCents * discountPow;
    impliedMonthlyPaymentCents = Math.round(
      (pvAmortizable * monthlyRate) / (1 - discountPow),
    );
  }

  const pvPayments = computeLeasePresentValue(
    impliedMonthlyPaymentCents,
    params.termMonths,
    params.annualInterestRatePercent,
  );
  const pvResidual =
    params.residualCents > 0
      ? Math.round(
          params.residualCents *
            (params.annualInterestRatePercent === 0
              ? 1
              : (1 + monthlyRate) ** -params.termMonths),
        )
      : 0;
  const presentValueCents =
    params.residualCents > 0 ? pvPayments + pvResidual : pvPayments;

  const initialRouAssetCents = params.principalCents;
  const monthlyRouAmortizationCents = Math.floor(
    initialRouAssetCents / params.termMonths,
  );
  const finalMonthRouAmortizationCents =
    initialRouAssetCents -
    monthlyRouAmortizationCents * (params.termMonths - 1);

  return {
    isDraftPolicyReview: true,
    presentValueCents,
    presentValue: formatCents(presentValueCents),
    initialRouAssetCents,
    initialRouAsset: formatCents(initialRouAssetCents),
    monthlyRouAmortizationCents,
    monthlyRouAmortization: formatCents(monthlyRouAmortizationCents),
    finalMonthRouAmortizationCents,
    finalMonthRouAmortization: formatCents(finalMonthRouAmortizationCents),
    totalLeasePaymentsCents: params.totalPaymentsCents,
    totalLeasePayments: formatCents(params.totalPaymentsCents),
    totalInterestUnwindingCents: params.totalInterestCents,
    totalInterestUnwinding: formatCents(params.totalInterestCents),
    impliedMonthlyPaymentCents,
    impliedMonthlyPayment: formatCents(impliedMonthlyPaymentCents),
  };
}

/**
 * Generate a deterministic cent-exact loan or lease amortization schedule.
 * Returns null if any numeric or calendar input is invalid.
 */
export function generateAmortizationSchedule(params: {
  facilityType?: DebtFacilityType;
  amortizationMethod: DebtAmortizationMethod;
  dayCountBasis: DebtDayCountBasis;
  principalAmount: number;
  annualInterestRatePercent: number;
  startDate: string;
  termMonths: number;
  residualValue?: number;
}): GeneratedAmortizationSchedule | null {
  const principalCents = parsePositiveAmountToCents(params.principalAmount);
  const residualCents = parseNonNegativeAmountToCents(
    params.residualValue ?? 0,
  );
  if (
    principalCents === null ||
    residualCents === null ||
    !Number.isFinite(params.annualInterestRatePercent) ||
    params.annualInterestRatePercent < 0 ||
    params.annualInterestRatePercent > 100 ||
    !Number.isSafeInteger(params.termMonths) ||
    params.termMonths < 1 ||
    params.termMonths > 360 ||
    !parseIsoCalendarDate(params.startDate)
  ) {
    return null;
  }

  if (residualCents > principalCents) {
    return null;
  }
  if (
    residualCents === principalCents &&
    params.amortizationMethod !== "INTEREST_ONLY"
  ) {
    return null;
  }

  const amortizableCents = principalCents - residualCents;
  const termMonths = params.termMonths;
  const monthlyRate = params.annualInterestRatePercent / 100 / 12;

  let targetAnnuityPaymentCents = 0;
  if (params.amortizationMethod === "ANNUITY") {
    if (params.annualInterestRatePercent === 0) {
      targetAnnuityPaymentCents = Math.floor(amortizableCents / termMonths);
    } else {
      const discountPow = (1 + monthlyRate) ** -termMonths;
      const pvAmortizable = principalCents - residualCents * discountPow;
      targetAnnuityPaymentCents = Math.round(
        (pvAmortizable * monthlyRate) / (1 - discountPow),
      );
    }
  }

  const baseLinearPrincipalCents = Math.floor(amortizableCents / termMonths);

  const instalments: PlannedDebtInstalment[] = [];
  let openingBalanceCents = principalCents;
  let prevDate = params.startDate;
  let totalPrincipalCents = 0;
  let totalInterestCents = 0;
  let totalPaymentsCents = 0;

  for (let i = 0; i < termMonths; i += 1) {
    const dueDate = addCalendarMonths(params.startDate, i + 1);
    if (!dueDate) {
      return null;
    }

    const interestPaymentCents = computePeriodInterestCents(
      openingBalanceCents,
      params.annualInterestRatePercent,
      prevDate,
      dueDate,
      params.dayCountBasis,
    );

    const remainingAmortizable = openingBalanceCents - residualCents;
    const isFinal = i === termMonths - 1;

    let principalPaymentCents: number;
    if (isFinal) {
      principalPaymentCents = remainingAmortizable;
    } else if (params.amortizationMethod === "LINEAR_PRINCIPAL") {
      principalPaymentCents = Math.min(
        baseLinearPrincipalCents,
        remainingAmortizable,
      );
    } else if (params.amortizationMethod === "INTEREST_ONLY") {
      principalPaymentCents = 0;
    } else {
      const candidate = targetAnnuityPaymentCents - interestPaymentCents;
      if (candidate <= 0) {
        principalPaymentCents = 0;
      } else if (candidate > remainingAmortizable) {
        principalPaymentCents = remainingAmortizable;
      } else {
        principalPaymentCents = candidate;
      }
    }

    const closingBalanceCents = openingBalanceCents - principalPaymentCents;
    const totalPaymentCents = principalPaymentCents + interestPaymentCents;

    instalments.push({
      instalmentNumber: i + 1,
      dueDate,
      openingBalanceCents,
      principalPaymentCents,
      interestPaymentCents,
      totalPaymentCents,
      closingBalanceCents,
      openingBalance: formatCents(openingBalanceCents),
      principalPayment: formatCents(principalPaymentCents),
      interestPayment: formatCents(interestPaymentCents),
      totalPayment: formatCents(totalPaymentCents),
      closingBalance: formatCents(closingBalanceCents),
    });

    totalPrincipalCents += principalPaymentCents;
    totalInterestCents += interestPaymentCents;
    totalPaymentsCents += totalPaymentCents;
    openingBalanceCents = closingBalanceCents;
    prevDate = dueDate;
  }

  const leaseSummary = params.facilityType
    ? buildLeaseAccountingSummary({
        facilityType: params.facilityType,
        principalCents,
        residualCents,
        termMonths,
        annualInterestRatePercent: params.annualInterestRatePercent,
        totalInterestCents,
        totalPaymentsCents,
      })
    : null;

  return {
    principalCents,
    residualCents,
    totalPrincipalCents,
    totalInterestCents,
    totalPaymentsCents,
    principalAmount: formatCents(principalCents),
    residualValue: formatCents(residualCents),
    totalPrincipal: formatCents(totalPrincipalCents),
    totalInterest: formatCents(totalInterestCents),
    totalPayments: formatCents(totalPaymentsCents),
    instalments,
    leaseSummary,
  };
}
