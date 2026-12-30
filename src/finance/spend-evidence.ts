import { z } from "zod";

import type { FinanceT } from "./i18n";

export const spendEvidenceSchema = z.object({
  explainedUsd: z.number(),
  unexplainedUsd: z.number(),
  timingUsd: z.number(),
  ledgerAvailable: z.boolean(),
  sharedKey: z.boolean().optional(),
  keyCounter: z.boolean().optional(),
  dailyModelBilling: z.boolean().optional(),
  debitWindow: z.string().optional(),
});

export type SpendEvidence = z.output<typeof spendEvidenceSchema>;

const USD_FRACTION_DIGITS = 2;
// The debit and its supporting total are independently rounded. Each can
// differ from its unrounded value by half a cent, so allow one cent in the copy.
const RECEIPT_ROUNDING_USD = 10 ** -USD_FRACTION_DIGITS;

/** Compare amounts in USD. Receipts and holds may refer to the same jobs. */
export function reconcileSpend(input: {
  debitUsd: number;
  settledUsd: number | null;
  pendingUsd?: number;
  receiptUsd?: number;
  fractionDigits?: number;
}): SpendEvidence {
  const scale = 10 ** (input.fractionDigits ?? USD_FRACTION_DIGITS);
  const units = (usd: number): number => Math.max(0, Math.round(usd * scale));
  const debit = units(input.debitUsd);
  const settled = units(input.settledUsd ?? 0);
  const explained = Math.min(debit, settled);
  const timing = Math.min(
    debit - explained,
    Math.max(
      units(input.pendingUsd ?? 0),
      units(input.receiptUsd ?? 0) - settled,
    ),
  );
  return {
    explainedUsd: explained / scale,
    unexplainedUsd: (debit - explained - timing) / scale,
    timingUsd: timing / scale,
    ledgerAvailable: input.settledUsd !== null,
  };
}

export function hasUnexplainedSpend(evidence: SpendEvidence): boolean {
  return (
    evidence.unexplainedUsd > 0 &&
    (!evidence.ledgerAvailable ||
      evidence.explainedUsd + evidence.timingUsd <= 0 ||
      evidence.unexplainedUsd > RECEIPT_ROUNDING_USD)
  );
}

export function spendEvidenceCopy(
  evidence: SpendEvidence,
  money: (usd: number) => string,
  t: FinanceT,
): { title: string; lead: string; detail: string } {
  const { explainedUsd, unexplainedUsd, timingUsd, ledgerAvailable } = evidence;
  const needsReview = hasUnexplainedSpend(evidence);
  const title = t(
    needsReview
      ? ledgerAvailable
        ? "spendAlert.titleUnexplained"
        : "spendAlert.titleUnverified"
      : timingUsd > 0
        ? "spendAlert.titleTiming"
        : "spendAlert.titleExplained",
  );
  const review = t(
    evidence.keyCounter || evidence.sharedKey
      ? "spendAlert.checkKeyActivity"
      : "spendAlert.checkWalletActivity",
  );
  const lead = needsReview
    ? `${t(
        ledgerAvailable
          ? "spendAlert.remaining"
          : "spendAlert.ledgerUnavailable",
        { amount: money(unexplainedUsd) },
      )} ${review}`
    : unexplainedUsd > 0
      ? t(
          timingUsd > 0
            ? "spendAlert.timingWithinRounding"
            : "spendAlert.coveredWithinRounding",
        )
      : t(timingUsd > 0 ? "spendAlert.timingOnly" : "spendAlert.ourUsage");
  const detail = [
    t("spendAlert.breakdown", {
      explained: money(explainedUsd),
      unexplained: money(unexplainedUsd),
      timing: money(timingUsd),
    }),
    evidence.debitWindow
      ? t("spendAlert.debitWindow", { window: evidence.debitWindow })
      : "",
    evidence.dailyModelBilling ? t("spendAlert.modelDayBilling") : "",
    t(
      evidence.sharedKey
        ? "spendAlert.sharedKey"
        : evidence.keyCounter
          ? "spendAlert.keyScope"
          : "spendAlert.walletScope",
    ),
  ]
    .filter(Boolean)
    .join(" ");
  return { title, lead, detail };
}
