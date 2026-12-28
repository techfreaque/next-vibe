/**
 * How much of what is new one request of a nightly memory run may read.
 *
 * A run used to be one long chat: each step sent everything again and the
 * credit limit cut it off in the middle (2026-12-28: 198 credits for two runs,
 * one without a summary). A piece is one request that is only started when its
 * whole input and its whole answer fit what is left, at the dearest price the
 * route may charge.
 */
import type { ChatModelOption } from "../../ai-stream/models";
import { worstCaseInputCredits } from "../../ai-stream/repository/core/input-cost-gate";
import { worstCaseOutputCredits } from "../../ai-stream/repository/core/output-cost-cap";

export interface PieceBudget {
  model: ChatModelOption;
  /** Listed credits per request of a flat-priced model, 0 for a free one. */
  modelCost: number;
  /** What the run, the wallet and the day still allow, the smallest of them. */
  credits: number;
  /** Instructions and files every piece carries. */
  fixedTokens: number;
}

/**
 * Room for the answer and what the model thinks before it. It grows with what
 * there is to read: a night with one new message does not write much.
 */
export function answerTokens(itemTokens: number): number {
  return 4_000 + Math.ceil(itemTokens / 5);
}

/** The most a request of this size can cost. */
export function pieceCredits(
  { model, modelCost, fixedTokens }: PieceBudget,
  itemTokens: number,
): number {
  if (modelCost === 0) {
    return 0;
  }
  if (typeof model.creditCost === "number") {
    return modelCost;
  }
  const inputTokens = fixedTokens + itemTokens;
  return (
    worstCaseInputCredits(model, inputTokens) +
    worstCaseOutputCredits(model, answerTokens(itemTokens), inputTokens)
  );
}

function fits(budget: PieceBudget, itemTokens: number): boolean {
  return (
    budget.fixedTokens + itemTokens + answerTokens(itemTokens) <=
      budget.model.contextWindow &&
    pieceCredits(budget, itemTokens) <= budget.credits
  );
}

/**
 * How many of the items, oldest first, go into the next piece. The rest waits
 * for the next piece or the next night; none is skipped. 0 = not even the
 * first one fits.
 */
export function fitPiece(
  budget: PieceBudget,
  itemTokens: readonly number[],
  /** The most one piece reads, whatever the budget. One item always goes. */
  maxTokens = Number.POSITIVE_INFINITY,
): number {
  let tokens = 0;
  let count = 0;
  for (const size of itemTokens) {
    if (
      (count > 0 && tokens + size > maxTokens) ||
      !fits(budget, tokens + size)
    ) {
      break;
    }
    tokens += size;
    count += 1;
  }
  return count;
}
