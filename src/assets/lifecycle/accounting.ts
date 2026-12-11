/**
 * Pure integer-cent GL line builder for fixed asset lifecycle events.
 * Guarantees exact cent balance (sum(DR) === sum(CR)) for every event type.
 */

import type { PostableAssetLifecycleEventType } from "./enum";

export interface LifecycleAccountSelection {
  assetAccountId: string;
  clearingAccountId?: string;
  accumulatedDepAccountId?: string;
  receivableOrClearingAccountId?: string;
  disposalGainAccountId?: string;
  disposalLossAccountId?: string;
}

export interface LifecyclePostingPlanInput {
  eventType: PostableAssetLifecycleEventType;
  amountCents: number;
  accumulatedDepreciationCents: number;
  proceedsCents: number;
  accounts: LifecycleAccountSelection;
}

export interface LifecyclePlannedLine {
  side: "DEBIT" | "CREDIT";
  accountId: string;
  amountCents: number;
  role:
    | "ASSET"
    | "CLEARING"
    | "ACCUMULATED_DEPRECIATION"
    | "RECEIVABLE_OR_CLEARING"
    | "DISPOSAL_GAIN"
    | "DISPOSAL_LOSS";
}

export interface LifecyclePostingPlan {
  amountCents: number;
  accumulatedDepreciationCents: number;
  proceedsCents: number;
  netBookValueCents: number;
  gainOrLossCents: number;
  totalDebitCents: number;
  totalCreditCents: number;
  lines: LifecyclePlannedLine[];
  requiredAccountIds: string[];
}

export type LifecyclePlanValidationError =
  | "INVALID_AMOUNT"
  | "INVALID_ACCUMULATED_DEP"
  | "INVALID_PROCEEDS"
  | "MISSING_CLEARING_ACCOUNT"
  | "MISSING_ACCUMULATED_DEP_ACCOUNT"
  | "MISSING_RECEIVABLE_ACCOUNT"
  | "MISSING_DISPOSAL_GAIN_ACCOUNT"
  | "MISSING_DISPOSAL_LOSS_ACCOUNT"
  | "UNBALANCED_LINES";

export type LifecyclePlanResult =
  | { valid: true; plan: LifecyclePostingPlan }
  | { valid: false; error: LifecyclePlanValidationError };

export function centsToMajorAmount(cents: number): number {
  return cents / 100;
}

export function buildLifecyclePostingPlan(
  input: LifecyclePostingPlanInput,
): LifecyclePlanResult {
  const {
    eventType,
    amountCents,
    accumulatedDepreciationCents,
    proceedsCents,
    accounts,
  } = input;

  if (!Number.isSafeInteger(amountCents) || amountCents <= 0) {
    return { valid: false, error: "INVALID_AMOUNT" };
  }
  if (
    !Number.isSafeInteger(accumulatedDepreciationCents) ||
    accumulatedDepreciationCents < 0
  ) {
    return { valid: false, error: "INVALID_ACCUMULATED_DEP" };
  }
  if (!Number.isSafeInteger(proceedsCents) || proceedsCents < 0) {
    return { valid: false, error: "INVALID_PROCEEDS" };
  }

  const lines: LifecyclePlannedLine[] = [];
  const requiredAccountIds: string[] = [accounts.assetAccountId];

  if (
    eventType === "ACQUISITION_POST" ||
    eventType === "TECHNICAL_IMPROVEMENT"
  ) {
    if (!accounts.clearingAccountId) {
      return { valid: false, error: "MISSING_CLEARING_ACCOUNT" };
    }
    requiredAccountIds.push(accounts.clearingAccountId);
    lines.push(
      {
        side: "DEBIT",
        accountId: accounts.assetAccountId,
        amountCents,
        role: "ASSET",
      },
      {
        side: "CREDIT",
        accountId: accounts.clearingAccountId,
        amountCents,
        role: "CLEARING",
      },
    );
    return finalizePlan(
      amountCents,
      0,
      0,
      amountCents,
      0,
      lines,
      requiredAccountIds,
    );
  }

  if (accumulatedDepreciationCents > amountCents) {
    return { valid: false, error: "INVALID_ACCUMULATED_DEP" };
  }

  const netBookValueCents = amountCents - accumulatedDepreciationCents;

  if (eventType === "DISPOSAL_SCRAP") {
    if (!accounts.accumulatedDepAccountId) {
      return { valid: false, error: "MISSING_ACCUMULATED_DEP_ACCOUNT" };
    }
    if (!accounts.disposalLossAccountId) {
      return { valid: false, error: "MISSING_DISPOSAL_LOSS_ACCOUNT" };
    }
    requiredAccountIds.push(
      accounts.accumulatedDepAccountId,
      accounts.disposalLossAccountId,
    );

    if (accumulatedDepreciationCents > 0) {
      lines.push({
        side: "DEBIT",
        accountId: accounts.accumulatedDepAccountId,
        amountCents: accumulatedDepreciationCents,
        role: "ACCUMULATED_DEPRECIATION",
      });
    }
    if (netBookValueCents > 0) {
      lines.push({
        side: "DEBIT",
        accountId: accounts.disposalLossAccountId,
        amountCents: netBookValueCents,
        role: "DISPOSAL_LOSS",
      });
    }
    lines.push({
      side: "CREDIT",
      accountId: accounts.assetAccountId,
      amountCents,
      role: "ASSET",
    });

    return finalizePlan(
      amountCents,
      accumulatedDepreciationCents,
      0,
      netBookValueCents,
      -netBookValueCents,
      lines,
      requiredAccountIds,
    );
  }

  // DISPOSAL_SALE
  if (!accounts.accumulatedDepAccountId) {
    return { valid: false, error: "MISSING_ACCUMULATED_DEP_ACCOUNT" };
  }
  if (!accounts.receivableOrClearingAccountId) {
    return { valid: false, error: "MISSING_RECEIVABLE_ACCOUNT" };
  }
  if (!accounts.disposalGainAccountId) {
    return { valid: false, error: "MISSING_DISPOSAL_GAIN_ACCOUNT" };
  }
  if (!accounts.disposalLossAccountId) {
    return { valid: false, error: "MISSING_DISPOSAL_LOSS_ACCOUNT" };
  }

  requiredAccountIds.push(
    accounts.accumulatedDepAccountId,
    accounts.receivableOrClearingAccountId,
    accounts.disposalGainAccountId,
    accounts.disposalLossAccountId,
  );

  const gainOrLossCents = proceedsCents - netBookValueCents;

  if (proceedsCents > 0) {
    lines.push({
      side: "DEBIT",
      accountId: accounts.receivableOrClearingAccountId,
      amountCents: proceedsCents,
      role: "RECEIVABLE_OR_CLEARING",
    });
  }
  if (accumulatedDepreciationCents > 0) {
    lines.push({
      side: "DEBIT",
      accountId: accounts.accumulatedDepAccountId,
      amountCents: accumulatedDepreciationCents,
      role: "ACCUMULATED_DEPRECIATION",
    });
  }
  if (gainOrLossCents < 0) {
    lines.push({
      side: "DEBIT",
      accountId: accounts.disposalLossAccountId,
      amountCents: -gainOrLossCents,
      role: "DISPOSAL_LOSS",
    });
  }

  lines.push({
    side: "CREDIT",
    accountId: accounts.assetAccountId,
    amountCents,
    role: "ASSET",
  });

  if (gainOrLossCents > 0) {
    lines.push({
      side: "CREDIT",
      accountId: accounts.disposalGainAccountId,
      amountCents: gainOrLossCents,
      role: "DISPOSAL_GAIN",
    });
  }

  return finalizePlan(
    amountCents,
    accumulatedDepreciationCents,
    proceedsCents,
    netBookValueCents,
    gainOrLossCents,
    lines,
    requiredAccountIds,
  );
}

function finalizePlan(
  amountCents: number,
  accumulatedDepreciationCents: number,
  proceedsCents: number,
  netBookValueCents: number,
  gainOrLossCents: number,
  lines: LifecyclePlannedLine[],
  requiredAccountIds: string[],
): LifecyclePlanResult {
  let totalDebitCents = 0;
  let totalCreditCents = 0;
  for (const line of lines) {
    if (line.side === "DEBIT") {
      totalDebitCents += line.amountCents;
    } else {
      totalCreditCents += line.amountCents;
    }
  }
  if (lines.length < 2 || totalDebitCents !== totalCreditCents) {
    return { valid: false, error: "UNBALANCED_LINES" };
  }
  return {
    valid: true,
    plan: {
      amountCents,
      accumulatedDepreciationCents,
      proceedsCents,
      netBookValueCents,
      gainOrLossCents,
      totalDebitCents,
      totalCreditCents,
      lines,
      requiredAccountIds: [...new Set(requiredAccountIds)],
    },
  };
}
