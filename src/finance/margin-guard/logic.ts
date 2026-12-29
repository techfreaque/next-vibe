/**
 * Provider margin guard: pure evaluation (client+server safe, no I/O).
 *
 * Max 2026-12-06: every provider and every model makes >= 30% net. Two
 * checks over the same closed UTC day, each comparing like with like:
 *  - provider: wallet cash the provider debited in the window (hourly
 *    snapshots) against the cash our charged credits bring in that window.
 *    Window totals only: one wallet hour is never set against one job
 *    (ModelsLab and others debit several jobs, refunds and failed jobs in one
 *    hour; that comparison raised false alarms before).
 *  - model: the provider cost recorded on each job's ledger row plus the
 *    absorbed cost of the model's attempts (billed by the provider, charged
 *    to no user) against the credits charged that day. Media models are
 *    always checked; any other model once it has absorbed attempts.
 *  - paid model usage: matched cost and paid debit for each model and route.
 *  - list price: what a host billed above the price shown for the model. The
 *    person pays the shown price, so a stale list price is our loss.
 * Rows charged at provider cost on purpose (provider-billed media refusals,
 * Max 2026-12-13: "charge the user at cost") carry no markup by design. Both
 * checks leave them out of cost and credits and list them on their own line,
 * so a day of refusals never reads as a missing markup.
 * Every provider also gets a reconcile line: wallet debits = ledger cost +
 * absorbed attempt cost + unexplained rest. Provider lines and reconciles
 * use the actual capture intervals with measured spend. A top-up interval
 * only has a ledger estimate and stays out of both sides.
 * Net cash per paid credit and the target come from provider-margin.ts.
 */

import {
  PAID_NET_CASH_PER_CREDIT_USD,
  TARGET_NET_MARGIN,
} from "@/vibe/agent/models/pricing/provider-margin";

import { reconcileSpend, type SpendEvidence } from "../spend-evidence";

/** Minimum window volume for an operating margin check. */
export const MARGIN_GUARD_MIN_PROVIDER_COST_USD = 2;
export const MARGIN_GUARD_MIN_MODEL_CREDITS = 100;
/** Below a cent a day the difference is rounding, not a wrong list price. */
export const LIST_PRICE_GAP_MIN_USD = 0.01;
/** Wallet hours with spend evidence required out of the 24 in the window. */
export const MARGIN_GUARD_MIN_WALLET_HOURS = 20;

const HOUR_MS = 60 * 60 * 1000;

export interface WalletSpendPeriod {
  from: Date;
  to: Date;
}

/**
 * Wallet buckets label the closing hour. Their debits cover the elapsed time
 * between actual captures, which can run minutes after the hour. Merge
 * adjacent measured intervals without spanning an estimated top-up.
 */
export function walletSpendPeriods(
  buckets: readonly { capturedAt: Date; elapsedHours: number | null }[],
): WalletSpendPeriod[] {
  const periods: WalletSpendPeriod[] = [];
  for (const { capturedAt, elapsedHours } of buckets.toSorted(
    (a, b) => a.capturedAt.getTime() - b.capturedAt.getTime(),
  )) {
    const elapsedMs = Math.round((elapsedHours ?? 1) * HOUR_MS);
    const from = new Date(capturedAt.getTime() - elapsedMs);
    const previous = periods.at(-1);
    if (previous && from <= previous.to) {
      previous.to = capturedAt;
    } else {
      periods.push({ from, to: capturedAt });
    }
  }
  return periods;
}

export interface ProviderWindowTotals {
  /** Finance source label, e.g. "ModelsLab". */
  label: string;
  /** Wallet debits in the window, in the wallet's own USD. */
  walletUsd: number;
  /** Wallet buckets with spend evidence (counter or balance delta). */
  walletHours: number;
  /** Cash per wallet USD (OpenRouter credits cost the card funding fee). */
  walletCashFactor: number;
  /** Ledger provider cost (reported or listed, before markup) in the wallet-covered hours. */
  ledgerCostUsd: number;
  /** Recorded attempts the provider billed that no ledger row charged, same hours. */
  absorbedCostUsd: number;
  /** Included in absorbedCostUsd. Owner-metered settlements do not collect credits. */
  ownerUsageUsd?: number;
  /** Supplier-reported spend from tracked attempts, including the ledgered ones. */
  reportedAttemptCostUsd?: number;
  /** Credits charged in the wallet-covered hours. */
  credits: number;
  /** Ledger cost of rows charged at provider cost by design (inside ledgerCostUsd). */
  atCostUsd?: number;
  /** Credits of those rows (inside credits). */
  atCostCredits?: number;
}

export interface ModelWindowTotals {
  modelId: string;
  apiProvider: string;
  jobs: number;
  ledgerCostUsd: number;
  /** Unledgered attempt cost of this model (provider USD, before markup). */
  absorbedCostUsd: number;
  absorbedAttempts: number;
  ownerUsageUsd?: number;
  ownerUsageRecords?: number;
  credits: number;
  /** Paid debit and its share of recorded supplier cost, excluding refusals at cost. */
  paidUsage?: {
    credits: number;
    ledgerCostUsd: number;
    jobs: number;
    shownPriceCarriedUsd?: number;
  };
  /** Cash per recorded cost USD (the provider's funding fee). */
  costCashFactor: number;
  /** Rows charged at provider cost by design, kept out of the fields above. */
  atCostUsd?: number;
  atCostCredits?: number;
  atCostJobs?: number;
}

export interface MarginFinding {
  scope: "provider" | "model";
  paidUsage?: true;
  key: string;
  cashUsd: number;
  ledgerCashUsd: number;
  /** Part of cashUsd from absorbed attempts. */
  absorbedCashUsd: number;
  /** Portion of ledgerCashUsd carried above the shown price. */
  shownPriceCarriedCashUsd?: number;
  /** Excess tracked receipts within the measured wallet debit. */
  unsettledCashUsd?: number;
  revenueUsd: number;
  netMargin: number;
  jobs: number | null;
}

/** Wallet debits split into what our records explain and the rest. */
export interface ProviderReconcile extends SpendEvidence {
  label: string;
  walletUsd: number;
  walletHours: number;
  ledgerCostUsd: number;
  absorbedCostUsd: number;
  /** Observed attempt cost in excess of the ledger and absorbed amounts. */
  additionalAttemptCostUsd: number;
}

export function netMargin(cashUsd: number, credits: number): number {
  const revenue = credits * PAID_NET_CASH_PER_CREDIT_USD;
  return revenue > 0 ? 1 - cashUsd / revenue : Number.NEGATIVE_INFINITY;
}

export function evaluateMargins(input: {
  providers: readonly ProviderWindowTotals[];
  models: readonly ModelWindowTotals[];
}): { checked: MarginFinding[]; below: MarginFinding[] } {
  const checked: MarginFinding[] = [];
  for (const provider of input.providers) {
    if (
      provider.walletHours < MARGIN_GUARD_MIN_WALLET_HOURS ||
      Math.max(provider.walletUsd, provider.ledgerCostUsd) <
        MARGIN_GUARD_MIN_PROVIDER_COST_USD
    ) {
      continue;
    }
    // At-cost rows debit the wallet by their ledger cost and earn no markup
    // by design: both sides of the margin leave them out.
    const cashUsd =
      Math.max(0, provider.walletUsd - (provider.atCostUsd ?? 0)) *
      provider.walletCashFactor;
    const credits = Math.max(
      0,
      provider.credits - (provider.atCostCredits ?? 0),
    );
    checked.push({
      scope: "provider",
      key: provider.label,
      cashUsd,
      ledgerCashUsd:
        Math.max(0, provider.ledgerCostUsd - (provider.atCostUsd ?? 0)) *
        provider.walletCashFactor,
      // Already inside the wallet debits; shown so the line explains itself.
      absorbedCashUsd: Math.min(
        provider.absorbedCostUsd * provider.walletCashFactor,
        cashUsd,
      ),
      unsettledCashUsd:
        reconcileProvider(provider).timingUsd * provider.walletCashFactor,
      revenueUsd: credits * PAID_NET_CASH_PER_CREDIT_USD,
      netMargin: netMargin(cashUsd, credits),
      jobs: null,
    });
  }
  for (const model of input.models) {
    const key = `${model.modelId} (${model.apiProvider})`;
    const paid = model.paidUsage;
    if (paid && paid.credits > 0 && paid.ledgerCostUsd > 0) {
      const cashUsd = paid.ledgerCostUsd * model.costCashFactor;
      checked.push({
        scope: "model",
        paidUsage: true,
        shownPriceCarriedCashUsd:
          (paid.shownPriceCarriedUsd ?? 0) * model.costCashFactor,
        key,
        cashUsd,
        ledgerCashUsd: cashUsd,
        absorbedCashUsd: 0,
        revenueUsd: paid.credits * PAID_NET_CASH_PER_CREDIT_USD,
        netMargin: netMargin(cashUsd, paid.credits),
        jobs: paid.jobs,
      });
    }
    const absorbedCashUsd = model.absorbedCostUsd * model.costCashFactor;
    const cashUsd =
      model.ledgerCostUsd * model.costCashFactor + absorbedCashUsd;
    // A thin model is still judged once its absorbed cost alone is material:
    // that is money lost on calls nobody paid for.
    if (
      (model.credits < MARGIN_GUARD_MIN_MODEL_CREDITS &&
        absorbedCashUsd < MARGIN_GUARD_MIN_PROVIDER_COST_USD) ||
      !(cashUsd > 0)
    ) {
      continue;
    }
    checked.push({
      scope: "model",
      key,
      cashUsd,
      ledgerCashUsd: model.ledgerCostUsd * model.costCashFactor,
      absorbedCashUsd,
      revenueUsd: model.credits * PAID_NET_CASH_PER_CREDIT_USD,
      netMargin: netMargin(cashUsd, model.credits),
      jobs: model.jobs,
    });
  }
  return {
    checked,
    below: checked.filter((finding) => finding.netMargin < TARGET_NET_MARGIN),
  };
}

/** Identify where the recorded costs first exhausted the margin headroom. */
export function marginBreachCause(
  finding: MarginFinding,
):
  | "paidPrice"
  | "shownPrice"
  | "ledgerMargin"
  | "absorbed"
  | "unsettled"
  | "unexplained" {
  const ceiling = finding.revenueUsd * (1 - TARGET_NET_MARGIN);
  if (finding.ledgerCashUsd > ceiling) {
    if (!finding.paidUsage) {
      return "ledgerMargin";
    }
    const carried = finding.shownPriceCarriedCashUsd ?? 0;
    return carried > 0 && finding.ledgerCashUsd - carried <= ceiling
      ? "shownPrice"
      : "paidPrice";
  }
  const withAbsorbed = finding.ledgerCashUsd + finding.absorbedCashUsd;
  if (withAbsorbed > ceiling) {
    return "absorbed";
  }
  if (withAbsorbed + (finding.unsettledCashUsd ?? 0) > ceiling) {
    return "unsettled";
  }
  return "unexplained";
}

/** One plain-text line per finding, for the alert mail and the response. */
export function formatFinding(finding: MarginFinding): string {
  const jobs = finding.jobs === null ? "" : `, ${finding.jobs} jobs`;
  const absorbed =
    finding.absorbedCashUsd > 0
      ? ` incl. absorbed $${finding.absorbedCashUsd.toFixed(2)}`
      : "";
  const carried = finding.shownPriceCarriedCashUsd ?? 0;
  const shownPrice =
    carried > 0 ? `, $${carried.toFixed(2)} carried above shown price` : "";
  const label = finding.scope === "provider" ? "Provider" : "Model";
  const basis = finding.paidUsage ? " (paid usage)" : "";
  return `${label} ${finding.key}${basis}: ${(finding.netMargin * 100).toFixed(1)}% net (cash $${finding.cashUsd.toFixed(2)}${absorbed} vs net revenue $${finding.revenueUsd.toFixed(2)}${jobs}${shownPrice})`;
}

/**
 * One line per model with rows charged at provider cost by design (cash
 * includes the funding fee, so cash equals net revenue up to rounding).
 */
export function formatAtCost(model: ModelWindowTotals): string | null {
  const usd = model.atCostUsd ?? 0;
  if (!(usd > 0)) {
    return null;
  }
  const credits = model.atCostCredits ?? 0;
  return `At cost by design (provider-billed refusals, Max 2026-12-13) ${model.modelId} (${model.apiProvider}): cash $${(usd * model.costCashFactor).toFixed(2)} vs net revenue $${(credits * PAID_NET_CASH_PER_CREDIT_USD).toFixed(2)}, ${model.atCostJobs ?? 0} jobs`;
}

/** Answers one host billed above the price shown for the model. */
export interface ListPriceGap {
  modelId: string;
  apiProvider: string;
  /** Host behind the provider, null when the provider names none. */
  host: string | null;
  answers: number;
  /** Provider USD billed for these answers. */
  billedUsd: number;
  /** Part of billedUsd above the shown price, paid by us. */
  carriedUsd: number;
}

/** Provider USD the same answers cost at the shown price. */
export function listedUsd(gap: ListPriceGap): number {
  return gap.billedUsd - gap.carriedUsd;
}

/** One line per model and host whose bill was above the shown price. */
export function formatListPriceGap(gap: ListPriceGap): string {
  const host = gap.host ? `, host ${gap.host}` : "";
  return `Above list price ${gap.modelId} (${gap.apiProvider}${host}): billed $${gap.billedUsd.toFixed(4)} vs listed $${listedUsd(gap).toFixed(4)}, carried $${gap.carriedUsd.toFixed(4)} across ${gap.answers} answers`;
}

export interface CutOffCarriedTotals {
  apiProvider: string;
  answers: number;
  carriedUsd: number;
  /** Rows priced by the provider's own receipt; the rest are our estimates. */
  receiptAnswers: number;
  receiptCarriedUsd: number;
}

/** One line per provider: cost of stopped answers people were not charged for. */
export function formatCutOffCarried(totals: CutOffCarriedTotals): string {
  return `Stopped answers ${totals.apiProvider}: carried $${totals.carriedUsd.toFixed(4)} across ${totals.answers} answers (provider receipts: $${totals.receiptCarriedUsd.toFixed(4)} across ${totals.receiptAnswers})`;
}

/** Use tracked costs as additional evidence when they exceed ledger plus absorbed. */
export function reconcileProvider(
  provider: ProviderWindowTotals,
): ProviderReconcile {
  const recorded = provider.ledgerCostUsd + provider.absorbedCostUsd;
  const additionalAttemptCostUsd = Math.max(
    0,
    (provider.reportedAttemptCostUsd ?? 0) - recorded,
  );
  return {
    ...reconcileSpend({
      debitUsd: provider.walletUsd,
      settledUsd: recorded,
      receiptUsd: provider.reportedAttemptCostUsd,
      fractionDigits: 4,
    }),
    label: provider.label,
    walletUsd: provider.walletUsd,
    walletHours: provider.walletHours,
    ledgerCostUsd: provider.ledgerCostUsd,
    absorbedCostUsd: provider.absorbedCostUsd,
    additionalAttemptCostUsd,
  };
}

/** One plain-text reconcile line (provider USD, before the funding fee). */
export function formatReconcile(reconcile: ProviderReconcile): string {
  const attemptVariance =
    reconcile.additionalAttemptCostUsd >= 0.005
      ? ` + tracked attempts above ledger $${reconcile.additionalAttemptCostUsd.toFixed(2)}`
      : "";
  const share =
    reconcile.walletUsd > 0
      ? ` (${((reconcile.unexplainedUsd / reconcile.walletUsd) * 100).toFixed(1)}% of wallet)`
      : "";
  return `Reconcile ${reconcile.label} (${reconcile.walletHours} wallet hours): wallet $${reconcile.walletUsd.toFixed(2)}, ledger $${reconcile.ledgerCostUsd.toFixed(2)} + absorbed $${reconcile.absorbedCostUsd.toFixed(2)}${attemptVariance}, unexplained $${reconcile.unexplainedUsd.toFixed(2)}${share}`;
}
