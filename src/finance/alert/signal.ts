import { AlertKind } from "@/messenger/alert-cases/enum";
import type { AlertSignal } from "@/messenger/alert-cases/repository";

import { FINANCE_CONFIG } from "../config";
import {
  AlertSeverity,
  FinanceAlertType,
  FinanceSourceDB,
  type FinanceSourceValue,
} from "../enum";
import {
  type AlertCandidate,
  isCreditsUsedUp,
  providerSpendEvidence,
} from "../logic";
import { hasUnexplainedSpend } from "../spend-evidence";
import type { FinanceAlertFacts, ProviderAlertFacts } from "./facts";

/** What a rise in spending means for our money. */
export type SpendMood = "covered" | "loss" | "unexplained";

/**
 * What the use behind a spending was worth in credits. Free credits are no
 * income: we pay for them.
 */
export function bookedUsd(metadata: AlertCandidate["metadata"]): {
  paid: number;
  free: number;
} {
  const usd = (dollars: string, credits: string): number | undefined => {
    const known = metadata[dollars];
    const counted = metadata[credits];
    return typeof known === "number"
      ? known
      : typeof counted === "number"
        ? counted * FINANCE_CONFIG.creditValueUsd
        : undefined;
  };
  const { billedUsd } = metadata;
  return {
    paid:
      usd("packCreditsUsd", "ledgerPackCredits") ??
      (typeof billedUsd === "number" ? billedUsd : 0),
    free: usd("freeCreditsUsd", "ledgerFreeCredits") ?? 0,
  };
}

export function spendMood({
  metadata,
}: Pick<AlertCandidate, "metadata">): SpendMood {
  if (
    metadata.spendBasis === "provider-api" &&
    metadata.ledgerAboveProvider !== true &&
    hasUnexplainedSpend(providerSpendEvidence(metadata)) &&
    metadata.ledgerExplained !== true &&
    metadata.providerReceiptsMatch !== true
  ) {
    return "unexplained";
  }
  const { spendUsd } = metadata;
  return typeof spendUsd === "number" && bookedUsd(metadata).paid < spendUsd
    ? "loss"
    : "covered";
}

const SPEND_RANK: Record<SpendMood, number> = {
  covered: 1,
  loss: 2,
  unexplained: 3,
};

function providerSignal(
  provider: typeof FinanceSourceValue,
  item: AlertCandidate,
): AlertSignal {
  const { type, severity, subject, dedupKey, metadata } = item;
  const base = {
    kind: AlertKind.PROVIDER,
    facts: {
      provider,
      item: { type, severity, subject, dedupKey, metadata },
    } satisfies ProviderAlertFacts,
  };
  if (type !== FinanceAlertType.LOW_BALANCE) {
    const mood = spendMood(item);
    return {
      ...base,
      key: `spend:${provider}`,
      severity: SPEND_RANK[mood],
      causes: [mood, ...(type === FinanceAlertType.SPEND_SPIKE ? ["cap"] : [])],
    };
  }
  if (dedupKey.startsWith("stale-reading:")) {
    return {
      ...base,
      key: `reading:${provider}`,
      severity: 1,
      causes: ["unreadable"],
    };
  }
  if (typeof metadata.emptyHosts === "string") {
    return {
      ...base,
      key: `hosts:${provider}`,
      severity: 1,
      causes: metadata.emptyHosts.split(", "),
    };
  }
  return {
    ...base,
    key: `balance:${provider}`,
    severity: isCreditsUsedUp(item)
      ? 3
      : severity === AlertSeverity.CRITICAL
        ? 2
        : 1,
    causes: ["low"],
  };
}

/** The case key and its cause for everything that is not about one provider. */
function findingCase({ type, subject, dedupKey, metadata }: AlertCandidate): {
  key: string;
  cause: string;
} {
  if (type === FinanceAlertType.SUPPLIER_BANK_GAP) {
    return { key: dedupKey, cause: "gap" };
  }
  if (type === FinanceAlertType.CHECKOUT_STALL) {
    return { key: `${type}:${subject}`, cause: "stall" };
  }
  const { model } = metadata;
  const provider = FinanceSourceDB.find(
    (source) => source === metadata.provider || source === subject,
  );
  return {
    key: `${type}:${provider ?? "day"}`,
    cause: typeof model === "string" ? model : subject,
  };
}

/** One signal per case. Findings of the same case share it. */
export function financeSignals(
  candidates: readonly AlertCandidate[],
): { signal: AlertSignal; candidates: AlertCandidate[] }[] {
  const signals = new Map<
    string,
    { signal: AlertSignal; candidates: AlertCandidate[] }
  >();
  for (const candidate of candidates) {
    const { type } = candidate;
    const provider =
      type === FinanceAlertType.LOW_BALANCE ||
      type === FinanceAlertType.SPEND_SPIKE ||
      type === FinanceAlertType.BALANCE_DRAIN
        ? FinanceSourceDB.find((source) => source === candidate.subject)
        : undefined;
    const signal = provider
      ? providerSignal(provider, candidate)
      : ((): AlertSignal => {
          const { key, cause } = findingCase(candidate);
          const { severity, subject, dedupKey, metadata } = candidate;
          return {
            kind: AlertKind.FINANCE,
            key,
            severity: severity === AlertSeverity.CRITICAL ? 2 : 1,
            causes: [cause],
            facts: {
              about: "findings",
              items: [{ type, severity, subject, dedupKey, metadata }],
            } satisfies FinanceAlertFacts,
          };
        })();
    const id = `${signal.kind}:${signal.key}`;
    const known = signals.get(id);
    if (!known) {
      signals.set(id, { signal, candidates: [candidate] });
      continue;
    }
    known.candidates.push(candidate);
    const all = known.signal.facts;
    known.signal = {
      ...(signal.severity > known.signal.severity ? signal : known.signal),
      causes: [...new Set([...known.signal.causes, ...signal.causes])],
      facts:
        Array.isArray(all.items) && Array.isArray(signal.facts.items)
          ? { ...all, items: [...all.items, ...signal.facts.items] }
          : signal.severity > known.signal.severity
            ? signal.facts
            : all,
    };
  }
  return [...signals.values()];
}
