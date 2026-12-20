import { chatModelOptionsIndex } from "../ai-stream/models";
import { calculateCreditCost } from "../models/models";
import type { Pair } from "./aggregate";
import { ESTIMATE_SPEND_FACTOR, JUDGE_MODEL_ID } from "./constants";
import { estimateGenerationCredits } from "./question-gen";

/** Estimated credits for one pair (answer + judge) used by dry runs. */
const ESTIMATED_PAIR_TOKENS = {
  answerInput: 400,
  answerOutput: 350,
  judgeInput: 700,
  judgeOutput: 60,
} as const;

/**
 * Estimated credits of one answer. Token-priced models are scaled by the
 * observed real-spend factor (reasoning tokens, long answers); fixed-price
 * models (one price per message) are exact.
 */
function answerCredits(modelId: string): number {
  const option = chatModelOptionsIndex[modelId];
  if (!option) {
    return 0;
  }
  const credits = calculateCreditCost(
    option,
    ESTIMATED_PAIR_TOKENS.answerInput,
    ESTIMATED_PAIR_TOKENS.answerOutput,
  );
  return typeof option.creditCost === "number"
    ? credits
    : credits * ESTIMATE_SPEND_FACTOR;
}

function judgeCredits(): number {
  const option = chatModelOptionsIndex[JUDGE_MODEL_ID];
  return option
    ? calculateCreditCost(
        option,
        ESTIMATED_PAIR_TOKENS.judgeInput,
        ESTIMATED_PAIR_TOKENS.judgeOutput,
      ) * ESTIMATE_SPEND_FACTOR
    : 0;
}

export function estimatePairCredits(modelId: string): number {
  return answerCredits(modelId) + judgeCredits();
}

/**
 * Estimated credits (answer + judge, 2 decimals) for the pending pairs plus
 * `newQuestions` generated questions asked to every model in scope.
 */
export function estimateCredits(
  pairs: readonly Pair[],
  newQuestions: number,
  modelIds: readonly string[],
): number {
  let total = 0;
  for (const pair of pairs) {
    total += estimatePairCredits(pair.modelId);
  }
  if (newQuestions > 0) {
    let perQuestion = 0;
    for (const modelId of modelIds) {
      perQuestion += estimatePairCredits(modelId);
    }
    total +=
      perQuestion * newQuestions +
      estimateGenerationCredits(newQuestions) * ESTIMATE_SPEND_FACTOR;
  }
  return Math.round(total * 100) / 100;
}

/** Fill the existing backlog first. Reserve the cost of generating and
 * evaluating new questions only when there is room after that backlog. */
export function planBudgetedRun<TPair extends Pair>(
  pairs: readonly TPair[],
  newQuestions: number,
  modelIds: readonly string[],
  availableCredits: number | null,
): { pairs: readonly TPair[]; newQuestions: number; estimatedCredits: number } {
  if (availableCredits === null) {
    return {
      pairs,
      newQuestions,
      estimatedCredits: estimateCredits(pairs, newQuestions, modelIds),
    };
  }

  const admitted: TPair[] = [];
  let pairCredits = 0;
  for (const pair of pairs) {
    const cost = estimatePairCredits(pair.modelId);
    if (pairCredits + cost <= availableCredits) {
      admitted.push(pair);
      pairCredits += cost;
    }
  }
  let questions = newQuestions;
  while (
    questions > 0 &&
    pairCredits + estimateCredits([], questions, modelIds) > availableCredits
  ) {
    questions -= 1;
  }
  return {
    pairs: admitted,
    newQuestions: questions,
    estimatedCredits: estimateCredits(admitted, questions, modelIds),
  };
}
