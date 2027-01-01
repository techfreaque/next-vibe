/**
 * How many answers a budget of credits buys, counted with what answers really
 * cost members. The figures come from the server (readAnswerAverages) and
 * reach the page through AnswerAveragesContext; nothing here is a price.
 */

/**
 * Credits one answer costs on average at today's prices, by model id. A model
 * without enough real answers is missing: it gets no number of answers.
 */
export type AnswerAverages = Readonly<Record<string, number>>;

/** Rounded down to a number a person would say; never promises more. */
export function averageUses(budget: number, creditsPerUse: number): number {
  const uses = budget / creditsPerUse;
  if (uses < 1) {
    return Math.floor(uses * 10) / 10;
  }
  const step =
    uses < 10
      ? 1
      : uses < 100
        ? 5
        : uses < 1000
          ? 10
          : uses < 10_000
            ? 100
            : 1000;
  return Math.floor(uses / step) * step;
}
