/**
 * Pure contract rules: notice deadlines, expiry state, renewal dates and the
 * price comparison of document lines against agreed prices. No I/O, so the
 * cron, the endpoints and the audit scan share one truth.
 */

import {
  ContractStatus,
  type ContractStatusValue,
  ExpiryState,
  type ExpiryStateValue,
  PriceDeviation,
  type PriceDeviationValue,
} from "../enum";

const MS_PER_DAY = 86_400_000;

function dayIndex(isoDay: string): number {
  return Math.floor(Date.parse(`${isoDay}T00:00:00.000Z`) / MS_PER_DAY);
}

export function addDays(isoDay: string, days: number): string {
  return new Date((dayIndex(isoDay) + days) * MS_PER_DAY)
    .toISOString()
    .slice(0, 10);
}

export function daysBetween(fromDay: string, toDay: string): number {
  return dayIndex(toDay) - dayIndex(fromDay);
}

/** Same day n months later, clamped to the month end (31 Jan + 1 = 28/29 Feb). */
export function addMonths(isoDay: string, months: number): string {
  const [year, month, day] = isoDay.split("-").map(Number);
  const target = new Date(Date.UTC(year ?? 1970, (month ?? 1) - 1 + months, 1));
  const lastDay = new Date(
    Date.UTC(target.getUTCFullYear(), target.getUTCMonth() + 1, 0),
  ).getUTCDate();
  target.setUTCDate(Math.min(day ?? 1, lastDay));
  return target.toISOString().slice(0, 10);
}

export function isoToday(now: Date = new Date()): string {
  return now.toISOString().slice(0, 10);
}

export interface ExpiryInput {
  status: ContractStatusValue;
  endDate: string | null;
  noticeDays: number;
  reminderDays: number;
}

export interface ExpiryFacts {
  state: ExpiryStateValue;
  /** Last day notice can be given, or null when open-ended. */
  noticeDeadline: string | null;
  /** Day the reminder goes out (noticeDeadline - reminderDays). */
  remindFrom: string | null;
  /** Days until the end date (negative once ended). */
  daysToEnd: number | null;
  /** Days left to give notice (negative once passed). */
  daysToNotice: number | null;
}

export function expiryFacts(contract: ExpiryInput, today: string): ExpiryFacts {
  if (!contract.endDate) {
    return {
      state: ExpiryState.OPEN_ENDED,
      noticeDeadline: null,
      remindFrom: null,
      daysToEnd: null,
      daysToNotice: null,
    };
  }
  const noticeDeadline = addDays(contract.endDate, -contract.noticeDays);
  const remindFrom = addDays(noticeDeadline, -contract.reminderDays);
  const daysToEnd = daysBetween(today, contract.endDate);
  const daysToNotice = daysBetween(today, noticeDeadline);
  let state: ExpiryStateValue = ExpiryState.RUNNING;
  if (
    contract.status === ContractStatus.EXPIRED ||
    contract.status === ContractStatus.TERMINATED ||
    daysToEnd < 0
  ) {
    state = ExpiryState.ENDED;
  } else if (daysToNotice < 0) {
    state = ExpiryState.NOTICE_PASSED;
  } else if (today >= remindFrom) {
    state = ExpiryState.ACT_NOW;
  }
  return { state, noticeDeadline, remindFrom, daysToEnd, daysToNotice };
}

/** What the daily run does with one active contract. */
export type ExpiryStep =
  | { kind: "none" }
  | { kind: "remind"; daysToNotice: number; daysToEnd: number }
  | { kind: "renew"; newEndDate: string }
  | { kind: "expire" };

export interface ExpiryStepInput extends ExpiryInput {
  autoRenew: boolean;
  renewalMonths: number | null;
  reminderSentFor: string | null;
}

export function expiryStep(
  contract: ExpiryStepInput,
  today: string,
): ExpiryStep {
  if (contract.status !== ContractStatus.ACTIVE || !contract.endDate) {
    return { kind: "none" };
  }
  if (today > contract.endDate) {
    if (contract.autoRenew && contract.renewalMonths) {
      // Roll forward as many terms as needed to cover today.
      let newEnd = contract.endDate;
      while (newEnd < today) {
        newEnd = addMonths(newEnd, contract.renewalMonths);
      }
      return { kind: "renew", newEndDate: newEnd };
    }
    return { kind: "expire" };
  }
  const facts = expiryFacts(contract, today);
  if (
    facts.remindFrom !== null &&
    today >= facts.remindFrom &&
    contract.reminderSentFor !== contract.endDate
  ) {
    return {
      kind: "remind",
      daysToNotice: facts.daysToNotice ?? 0,
      daysToEnd: facts.daysToEnd ?? 0,
    };
  }
  return { kind: "none" };
}

export interface AgreedPrice {
  productId: string | null;
  description: string;
  unitPrice: number;
}

export interface BilledLine {
  lineId: string;
  productId: string | null;
  description: string;
  quantity: number;
  unitPrice: number;
}

export interface PriceDifference {
  lineId: string;
  description: string;
  deviation: PriceDeviationValue;
  quantity: number;
  agreedUnitPrice: number | null;
  billedUnitPrice: number;
  /** (billed - agreed) * quantity; 0 for lines not in the contract. */
  impact: number;
  /** Relative difference, e.g. 0.12 = 12 % above. */
  ratio: number | null;
}

export function normalizeDescription(value: string): string {
  return value.trim().toLowerCase().replace(/\s+/g, " ");
}

function money(value: number): number {
  return Math.round(value * 100) / 100;
}

/**
 * Compare billed lines with the agreed prices. A line matches by product
 * when both carry one, else by its description. Differences within the
 * tolerance (percent of the agreed price) pass. A product line on a linked
 * document that the contract does not list is reported as not in contract;
 * free-text lines without a match (shipping, milestone text) are ignored.
 */
export function comparePrices(
  agreed: readonly AgreedPrice[],
  lines: readonly BilledLine[],
  tolerancePercent: number,
): PriceDifference[] {
  const byProduct = new Map<string, AgreedPrice>();
  const byText = new Map<string, AgreedPrice>();
  for (const price of agreed) {
    if (price.productId) {
      byProduct.set(price.productId, price);
    }
    byText.set(normalizeDescription(price.description), price);
  }
  const contractHasProducts = byProduct.size > 0;
  const differences: PriceDifference[] = [];
  for (const line of lines) {
    const match =
      (line.productId ? byProduct.get(line.productId) : undefined) ??
      byText.get(normalizeDescription(line.description));
    if (!match) {
      if (line.productId && contractHasProducts) {
        differences.push({
          lineId: line.lineId,
          description: line.description,
          deviation: PriceDeviation.NOT_IN_CONTRACT,
          quantity: line.quantity,
          agreedUnitPrice: null,
          billedUnitPrice: line.unitPrice,
          impact: 0,
          ratio: null,
        });
      }
      continue;
    }
    const allowed = (match.unitPrice * tolerancePercent) / 100 + 0.00005;
    const delta = line.unitPrice - match.unitPrice;
    if (Math.abs(delta) <= allowed) {
      continue;
    }
    differences.push({
      lineId: line.lineId,
      description: line.description,
      deviation: delta > 0 ? PriceDeviation.ABOVE : PriceDeviation.BELOW,
      quantity: line.quantity,
      agreedUnitPrice: match.unitPrice,
      billedUnitPrice: line.unitPrice,
      impact: money(delta * line.quantity),
      ratio: match.unitPrice > 0 ? delta / match.unitPrice : null,
    });
  }
  return differences;
}
