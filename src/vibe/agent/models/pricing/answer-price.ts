/**
 * What one answer of a chat model costs: the one source for every price a
 * person compares models by. Measured on real answers where a model has enough
 * of them (credits/answer-averages-repository.ts), otherwise estimated with
 * the tokens real answers take and moved by what the measured models show.
 *
 * The price is the most a typical person pays: it covers 80 % of the answers,
 * each person counting once. Not the middle, which half of all charges exceed,
 * and not the mean, which a few very long chats triple. How far a price
 * spreads is in the kinds: it depends on the chat, not on the model.
 */

import {
  calculateCreditCost,
  type CreditCostInput,
  estimateTurnCredits,
  getModelPrice,
} from "../models";
import type { PaidTokenPrices } from "./token-prices";

/** Any answer, a short question, one in a long chat, one with tool steps. */
export const ANSWER_KINDS = ["usual", "short", "long", "tools"] as const;
export type AnswerKind = (typeof ANSWER_KINDS)[number];

/** Credits that cover a typical person's answers; a kind without enough answers is missing. */
export type MeasuredAnswer = { usual: number } & Partial<
  Record<Exclude<AnswerKind, "usual">, number>
>;

export interface MeasuredAnswers {
  models: Readonly<Record<string, MeasuredAnswer>>;
  /** Measured / estimated price of the measured models, the middle one. */
  scale: Readonly<Partial<Record<AnswerKind, number>>>;
  /** Only models whose listed token price is not what people pay. */
  tokenPrices?: Readonly<Record<string, PaidTokenPrices>>;
}

interface AnswerTokens {
  inputTokens: number;
  /** Part of the input that was read before. */
  cachedInputTokens: number;
  outputTokens: number;
  /** Requests to the model: what a fixed price is charged for. */
  requests: number;
}

/**
 * Tokens of all steps of one answer, instructions included, shaped so that the
 * listed price of 40 models meets what the ledger says (production, 7 days
 * until 2027-01-02: middle measured / listed price 1.0 for every kind). An
 * installation with data corrects them by itself.
 */
export const ANSWER_TOKENS: Readonly<Record<AnswerKind, AnswerTokens>> = {
  usual: {
    inputTokens: 26_500,
    cachedInputTokens: 10_000,
    outputTokens: 1_350,
    requests: 1,
  },
  short: {
    inputTokens: 13_500,
    cachedInputTokens: 0,
    outputTokens: 950,
    requests: 1,
  },
  long: {
    inputTokens: 115_000,
    cachedInputTokens: 50_000,
    outputTokens: 2_500,
    requests: 1,
  },
  tools: {
    inputTokens: 65_000,
    cachedInputTokens: 26_000,
    outputTokens: 1_900,
    requests: 2,
  },
};

/** Prompts up to here are a short chat, from `LONG` on a long one. */
export const SHORT_PROMPT_TOKENS = 25_000;
export const LONG_PROMPT_TOKENS = 40_000;

declare global {
  var __vibeMeasuredAnswers: { current: MeasuredAnswers | null } | undefined;
}

// Next.js evaluates this module once per bundle graph.
const measured = (globalThis.__vibeMeasuredAnswers ??= { current: null });

/** The server sets what it measured, a page what the server handed it. */
export function setMeasuredAnswers(answers: MeasuredAnswers | null): void {
  measured.current = answers;
}

export function getMeasuredAnswers(): MeasuredAnswers | null {
  return measured.current;
}

/** True where every answer costs the same, however long it is. */
export function hasFixedAnswerPrice(route: CreditCostInput): boolean {
  return typeof route.creditCost === "number";
}

/** An answer of this kind at the listed rates of `route`, not corrected. */
export function listedAnswerPrice(
  route: CreditCostInput,
  kind: AnswerKind = "usual",
  /** How much longer than usual the prompt is. */
  growth = 1,
): number {
  const { inputTokens, cachedInputTokens, outputTokens, requests } =
    ANSWER_TOKENS[kind];
  if (hasFixedAnswerPrice(route)) {
    return requests * calculateCreditCost(route, 0, 0);
  }
  return estimateTurnCredits(
    route,
    Math.round(inputTokens * growth),
    outputTokens,
    Math.round(cachedInputTokens * growth),
  );
}

/** Credits an answer on `route` costs; 0 for a free model. */
export function answerPrice(
  route: CreditCostInput & { id?: string },
  kind: AnswerKind = "usual",
): number {
  const listed = listedAnswerPrice(route, kind);
  // A fixed price is exact: nothing to measure.
  if (listed === 0 || hasFixedAnswerPrice(route)) {
    return listed;
  }
  const model =
    route.id === undefined ? undefined : measured.current?.models[route.id];
  const own = model?.[kind];
  if (own !== undefined) {
    return own;
  }
  const scale = (of: AnswerKind): number => measured.current?.scale[of] ?? 1;
  const estimate = listed * scale(kind);
  return model === undefined
    ? estimate
    : // The kind follows what this model showed for its usual answer.
      (estimate * model.usual) / (listedAnswerPrice(route) * scale("usual"));
}

/** The number beside a model of any kind: an answer, a picture, a clip. */
export function shownModelPrice(
  model: CreditCostInput & { id?: string },
): number {
  return typeof model.creditCost === "function"
    ? answerPrice(model)
    : getModelPrice(model);
}
