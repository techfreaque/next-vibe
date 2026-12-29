/**
 * How many answers a budget of credits buys, counted with what answers really
 * cost members. The figures come from the server (readAnswerAverages) and
 * reach the page through AnswerAveragesContext; nothing here is a price.
 */

import { ChatModelId } from "next-vibe/agent/ai-stream/models";

/**
 * Credits one answer costs on average at today's prices, by model id. A model
 * without enough real answers is missing: it gets no number of answers.
 */
export type AnswerAverages = Readonly<Record<string, number>>;

/** The models a page counts answers with, the most used one first. */
export const ANSWER_MODEL_IDS: readonly ChatModelId[] = [
  ChatModelId.GLM_5_3_UNCENSORED,
  ChatModelId.DEEPSEEK_V4_1_FLASH_1214_UNCENSORED,
  ChatModelId.UNCENSORED_LM_V1_2,
  ChatModelId.KIMI_K3,
  ChatModelId.KIMI_K3_1_PRO_OBLITERATUS,
];

/** Rounded down to a number a person would say; never promises more. */
export function averageUses(budget: number, creditsPerUse: number): number {
  const uses = budget / creditsPerUse;
  const step = uses < 100 ? 5 : uses < 1000 ? 10 : uses < 10_000 ? 100 : 1000;
  return Math.floor(uses / step) * step;
}
