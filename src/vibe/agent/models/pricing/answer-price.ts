/**
 * What one answer of a chat model costs: the one source for every price a
 * person compares models by. Measured on real answers where a model has enough
 * of them (credits/answer-averages-repository.ts), otherwise estimated with
 * the tokens real answers take and moved by what the measured models show.
 *
 * The middle answer, not the mean: a few very long chats triple the mean, and
 * half of all people would never see such a charge. How far a price spreads is
 * in the kinds: it depends on the chat, not on the model.
 */

import { DEFAULT_INPUT_TOKENS, DEFAULT_OUTPUT_TOKENS } from "../constants";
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

/** Credits of the middle answer; a kind without enough answers is missing. */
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
 * Tokens of all steps of one answer, instructions included. Shapes that hit
 * the charge of 40 models (production ledger, 14 days until 2026-12-31: middle
 * estimate / charge 1.0). An installation with data corrects them by itself.
 */
export const ANSWER_TOKENS: Readonly<Record<AnswerKind, AnswerTokens>> = {
  usual: {
    inputTokens: DEFAULT_INPUT_TOKENS,
    cachedInputTokens: 6_000,
    outputTokens: 800,
    requests: 1,
  },
  short: {
    inputTokens: 9_000,
    cachedInputTokens: 0,
    outputTokens: 600,
    requests: 1,
  },
  long: {
    inputTokens: 54_000,
    cachedInputTokens: 26_500,
    outputTokens: DEFAULT_OUTPUT_TOKENS,
    requests: 1,
  },
  tools: {
    inputTokens: 35_000,
    cachedInputTokens: 14_000,
    outputTokens: DEFAULT_OUTPUT_TOKENS,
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

/** From here on whole credits are shown. */
export const WHOLE_CREDITS_FROM = 9.95;

/** The price as people read it: 0.31, 2.4, 26. */
export function roundAnswerPrice(credits: number): number {
  return credits < WHOLE_CREDITS_FROM
    ? Number(credits.toPrecision(2))
    : Math.round(credits);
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
