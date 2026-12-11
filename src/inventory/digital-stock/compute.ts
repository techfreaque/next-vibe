/**
 * Digital stock - pure derivation of provider wallet stock.
 *
 * A prepaid AI provider wallet is stock: credit bought in (top-ups), used up
 * by our inference (usage), counted hourly by the finance monitor
 * (finance_provider_snapshots). Nothing here is stored: every figure is derived
 * on read from the one balance source (the snapshots) plus the documents that
 * explain it (supplier top-up bills, bank lines, the usage ledger).
 *
 * - From the first snapshot on, the hour-to-hour balance changes ARE the
 *   movements. Where the provider counts usage, usage is that count and the
 *   rest of the change is a top-up (a top-up and usage in the same hour both
 *   show); otherwise a rise is a top-up and a fall is usage. Month closings
 *   equal the last reading, so the history ties to the balance exactly.
 * - Before the first snapshot there is no balance reading. Receipts come from
 *   supplier top-up bills (USD, exact) or, before a provider's first bill,
 *   from bank lines naming it; usage comes from the usage ledger. Those months
 *   are marked estimated. The first snapshot is a stocktake: everything bought
 *   before it minus the counted balance was used. The ledger misses part of
 *   that (rows before per-call cost stamping resolve to today's routes, not
 *   the one that served them, and usage charged no credits never lands
 *   there), so the usage it did not log is spread over the estimated months
 *   by their refills: a prepaid wallet is refilled as it is drawn down. Only
 *   a counted balance above everything documented (receipts missing) is left
 *   as a counting adjustment at the first snapshot.
 *
 * Client+server safe. No server imports.
 */

export type WalletStockStatus = "ok" | "low" | "out" | "unknown";
export type WalletMonthBasis = "measured" | "estimated";

export interface WalletSnapshot {
  at: Date;
  /** Balance in the wallet's own unit. */
  balance: number;
  /**
   * Usage since the previous reading as the provider counts it (a usage
   * counter or a reconciled balance delta), in the wallet's unit. Null when
   * only our own estimate exists: then the balance change alone decides.
   */
  spend?: number | null;
}

export interface WalletDatedAmount {
  at: Date;
  /** USD, positive. */
  usd: number;
}

export interface WalletInput {
  /** First day of the reported year, UTC. */
  yearStart: Date;
  /** End of the reported window (now, or the end of a past year). */
  until: Date;
  snapshots: readonly WalletSnapshot[];
  /** USD per wallet unit; null when the unit has no money value (plan credits). */
  unitUsd: number | null;
  /** Top-ups documented by supplier bills, USD. */
  billedTopUps: readonly WalletDatedAmount[];
  /** Top-ups seen only as bank lines, converted to USD. */
  bankTopUps: readonly WalletDatedAmount[];
  /** Usage from our usage ledger, USD, one entry per day. */
  ledgerUsage: readonly WalletDatedAmount[];
  /** Rise between two readings that counts as a top-up, in wallet units. */
  topUpMinUnits: number;
}

export interface WalletMonth {
  /** YYYY-MM */
  month: string;
  opening: number;
  receipts: number;
  issues: number;
  adjustments: number;
  closing: number;
  basis: WalletMonthBasis;
}

const round4 = (value: number): number => Math.round(value * 10_000) / 10_000;

export function monthKey(at: Date): string {
  return at.toISOString().slice(0, 7);
}

/** YYYY-MM keys from the year start through the month of `until`. */
export function monthKeys(yearStart: Date, until: Date): string[] {
  const keys: string[] = [];
  const startYear = yearStart.getUTCFullYear();
  const startMonth = yearStart.getUTCMonth();
  const count =
    (until.getUTCFullYear() - startYear) * 12 +
    (until.getUTCMonth() - startMonth) +
    1;
  for (let i = 0; i < count; i++) {
    keys.push(monthKey(new Date(Date.UTC(startYear, startMonth + i, 1))));
  }
  return keys;
}

/** Month-by-month stock movements of one wallet for the year. */
export function walletMonths(input: WalletInput): WalletMonth[] {
  const keys = monthKeys(input.yearStart, input.until);
  const months = new Map<string, WalletMonth>(
    keys.map((month) => [
      month,
      {
        month,
        opening: 0,
        receipts: 0,
        issues: 0,
        adjustments: 0,
        closing: 0,
        basis: "measured",
      },
    ]),
  );
  const snapshots = input.snapshots
    .filter((s) => s.at >= input.yearStart && s.at <= input.until)
    .toSorted((a, b) => a.at.getTime() - b.at.getTime());
  const firstSnapshot = snapshots[0];
  const measuredFrom = firstSnapshot?.at ?? input.until;
  const toUnits = (usd: number): number | null =>
    input.unitUsd && input.unitUsd > 0 ? usd / input.unitUsd : null;

  // Estimated era: documents and the usage ledger.
  let running = 0;
  const firstBill = input.billedTopUps.reduce<Date | null>(
    (min, b) => (!min || b.at < min ? b.at : min),
    null,
  );
  const add = (
    at: Date,
    field: "receipts" | "issues" | "adjustments",
    units: number,
  ): void => {
    const month = months.get(monthKey(at));
    if (!month) {
      return;
    }
    month[field] += units;
  };
  const inEstimatedEra = (at: Date): boolean =>
    at >= input.yearStart && at < measuredFrom;
  // Receipts per month before the first snapshot: the refill pattern that
  // spreads usage the ledger did not log.
  const estimatedReceipts = new Map<string, number>();
  let estimatedReceiptsTotal = 0;
  const receive = (at: Date, units: number): void => {
    add(at, "receipts", units);
    running += units;
    const key = monthKey(at);
    estimatedReceipts.set(key, (estimatedReceipts.get(key) ?? 0) + units);
    estimatedReceiptsTotal += units;
  };
  for (const bill of input.billedTopUps) {
    const units = toUnits(bill.usd);
    if (units !== null && inEstimatedEra(bill.at)) {
      receive(bill.at, units);
    }
  }
  for (const line of input.bankTopUps) {
    const units = toUnits(line.usd);
    if (
      units !== null &&
      inEstimatedEra(line.at) &&
      (!firstBill || line.at < firstBill)
    ) {
      receive(line.at, units);
    }
  }
  for (const usage of input.ledgerUsage) {
    const units = toUnits(usage.usd);
    if (units !== null && inEstimatedEra(usage.at)) {
      add(usage.at, "issues", -units);
      running -= units;
    }
  }

  // Measured era: the counted balance, hour to hour.
  if (firstSnapshot) {
    const unlogged = running - firstSnapshot.balance;
    if (unlogged > 0 && estimatedReceiptsTotal > 0) {
      for (const [key, units] of estimatedReceipts) {
        const month = months.get(key);
        if (month) {
          month.issues -= (unlogged * units) / estimatedReceiptsTotal;
        }
      }
      running = firstSnapshot.balance;
    }
    add(firstSnapshot.at, "adjustments", firstSnapshot.balance - running);
    for (let i = 1; i < snapshots.length; i++) {
      const previous = snapshots[i - 1];
      const current = snapshots[i];
      if (!previous || !current) {
        continue;
      }
      const delta = current.balance - previous.balance;
      const spend = current.spend ?? null;
      const topUp = spend !== null && spend >= 0 ? delta + spend : delta;
      if (topUp >= input.topUpMinUnits) {
        add(current.at, "receipts", topUp);
        add(current.at, "issues", delta - topUp);
      } else {
        add(current.at, "issues", delta);
      }
    }
  }

  // Roll the months: closing = opening + movements.
  let opening = 0;
  const measuredMonth = firstSnapshot ? monthKey(firstSnapshot.at) : null;
  const result: WalletMonth[] = [];
  for (const key of keys) {
    const month = months.get(key);
    if (!month) {
      continue;
    }
    month.opening = round4(opening);
    month.receipts = round4(month.receipts);
    month.issues = round4(month.issues);
    month.adjustments = round4(month.adjustments);
    month.closing = round4(
      opening + month.receipts + month.issues + month.adjustments,
    );
    month.basis =
      measuredMonth !== null && key >= measuredMonth ? "measured" : "estimated";
    opening = month.closing;
    result.push(month);
  }
  const last = snapshots.at(-1);
  const lastMonth = result.at(-1);
  if (last && lastMonth && monthKey(last.at) === lastMonth.month) {
    // Float drift never moves the closing away from the counted balance.
    lastMonth.closing = round4(last.balance);
  }
  return result;
}

/** Stock status of a wallet against its reorder point. */
export function walletStatus(
  balance: number | null,
  reorderPoint: number | null,
): WalletStockStatus {
  if (balance === null) {
    return "unknown";
  }
  if (balance <= 0) {
    return "out";
  }
  if (reorderPoint !== null && balance <= reorderPoint) {
    return "low";
  }
  return "ok";
}

/**
 * Bank line descriptions that name a provider's top-up. Bank texts carry the
 * card merchant ("OPENROUTER, INC", "UNCENSORED AI"), so these match on the
 * merchant, never on our own booking notes.
 */
export const PROVIDER_BANK_PATTERNS: Readonly<Record<string, RegExp>> = {
  openrouter: /openrouter/i,
  nanoGpt: /nano-?gpt/i,
  venice: /venice/i,
  uncensoredAi: /(?<!open)uncensored[ .]?ai/i,
  modelsLab: /models ?lab/i,
  edenAi: /eden ?ai/i,
  openUncensored: /open ?uncensored/i,
  kagi: /kagi/i,
  brave: /brave/i,
  mojeek: /mojeek/i,
  yep: /\byep\b/i,
};

/** Key of PROVIDER_BANK_PATTERNS for an enum value like "enums.source.nanoGpt". */
export function providerPatternKey(source: string): string {
  return source.slice(source.lastIndexOf(".") + 1);
}
