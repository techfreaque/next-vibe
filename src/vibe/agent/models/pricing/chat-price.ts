import {
  calculateCreditCost,
  type CreditCostInput,
  getEstimatedImageOutputTokens,
} from "../models";

/** What one finished turn of a chat used and cost, all its requests together. */
export interface ChargedTurn {
  /** Billed in full: tool steps, cache and reasoning are in it. */
  credits: number;
  uncachedInputTokens: number;
  cachedInputTokens: number;
  outputTokens: number;
  /** Size of the prompt the turn started with. */
  promptTokens: number | undefined;
  /** The route the turn's model is priced on. */
  route: CreditCostInput | undefined;
}

export interface ChatPriceBasis {
  /** The turns before the next message, newest last. */
  turns: readonly ChargedTurn[];
  /** Expected prompt of the next message. */
  promptTokens: number | undefined;
}

export interface ChatPriceEstimate {
  credits: number;
  inputTokens: number;
  outputTokens: number;
}

/**
 * The first message of a chat: instructions and tools are most of the prompt,
 * and tool steps read it again, partly from the cache. Sizes that put the
 * estimate next to the charge for the most used models (production ledger,
 * 890 first turns, 7 days until 2026-12-28: median estimate / charge 1.05; the
 * listed price of a short request, 5,000 + 1,500 tokens, was at 0.68).
 */
const FIRST_TURN = {
  promptTokens: 14_000,
  inputTokens: 20_000,
  cachedInputTokens: 6_000,
  outputTokens: 1_100,
};
/** More turns than this did not come closer to the charge (7,000 turns). */
const TURNS_READ = 3;

function median(values: readonly number[]): number {
  const sorted = values.toSorted((a, b) => a - b);
  return sorted[Math.floor(sorted.length / 2)] ?? 0;
}

function tokenCredits(route: CreditCostInput, turn: ChargedTurn): number {
  return calculateCreditCost(
    route,
    turn.uncachedInputTokens + turn.cachedInputTokens,
    turn.outputTokens,
    turn.cachedInputTokens,
  );
}

/**
 * What the next message of this chat will probably cost on `route`: the middle
 * of its last charges, grown with the prompt and moved to the rates of
 * `route`. Never a guess from the longest possible answer without any cache:
 * that was 1.4 times the charge on one model and half of it on another.
 */
export function estimateChatCredits(
  route: CreditCostInput,
  { turns, promptTokens }: ChatPriceBasis,
): ChatPriceEstimate {
  const read = turns
    .filter(({ credits, outputTokens }) => credits > 0 && outputTokens > 0)
    .slice(-TURNS_READ)
    .map((turn) => {
      const growth =
        promptTokens && turn.promptTokens
          ? promptTokens / turn.promptTokens
          : 1;
      const before = turn.route ? tokenCredits(turn.route, turn) : 0;
      const now = tokenCredits(route, turn);
      return {
        credits: (before > 0 ? turn.credits * (now / before) : now) * growth,
        inputTokens:
          (turn.uncachedInputTokens + turn.cachedInputTokens) * growth,
        outputTokens: turn.outputTokens,
      };
    });
  if (read.length > 0) {
    return {
      credits: median(read.map(({ credits }) => credits)),
      inputTokens: Math.round(median(read.map((turn) => turn.inputTokens))),
      outputTokens: median(read.map((turn) => turn.outputTokens)),
    };
  }
  // A longer prompt than usual (a chat without any charge yet) costs more.
  const growth = Math.max(1, (promptTokens ?? 0) / FIRST_TURN.promptTokens);
  const inputTokens = Math.round(FIRST_TURN.inputTokens * growth);
  const cachedInputTokens = Math.round(FIRST_TURN.cachedInputTokens * growth);
  const imageTokens = getEstimatedImageOutputTokens(route);
  return {
    credits: calculateCreditCost(
      route,
      inputTokens,
      FIRST_TURN.outputTokens + imageTokens,
      cachedInputTokens,
      0,
      imageTokens,
    ),
    inputTokens,
    outputTokens: FIRST_TURN.outputTokens + imageTokens,
  };
}
