/**
 * Prompt size of a request that was cut off before its provider reported
 * usage, when no receipt can be read for it.
 *
 * Two numbers come out, on purpose: what the person pays for and what we book
 * as our own cost. The person never pays more than the finished request would
 * have cost, so uncertainty goes to our side; the books keep the likeliest
 * amount.
 */

import type { ChatMessage } from "../../../chat/db";
import { ChatMessageRole } from "../../../chat/enum";
import type { ChatModelId } from "../../models";

/** What the provider counted for an earlier request of the same chat. */
export interface MeasuredPrompt {
  inputTokens: number;
  cachedInputTokens: number;
  /** Our own estimate of that same request. */
  estimate: number;
}

interface PromptTokens {
  inputTokens: number;
  cachedInputTokens: number;
}

export interface CutOffPrompt {
  /** Billed to the person. */
  charge: PromptTokens;
  /** Booked as our provider cost. */
  cost: PromptTokens;
}

/**
 * Provider count per estimated token, finished prod requests 2026-12-22..27:
 * the lowest 1-5% sit at 0.52-0.75 depending on the provider, the median at
 * 0.76-0.84.
 */
const LOW_COUNT_PER_ESTIMATE = 0.6;
const TYPICAL_COUNT_PER_ESTIMATE = 0.8;

export function cutOffPrompt(
  estimate: number,
  measured?: MeasuredPrompt | null,
): CutOffPrompt {
  if (!measured || measured.inputTokens <= 0 || measured.estimate <= 0) {
    return {
      charge: {
        inputTokens: Math.floor(estimate * LOW_COUNT_PER_ESTIMATE),
        cachedInputTokens: 0,
      },
      cost: {
        inputTokens: Math.ceil(estimate * TYPICAL_COUNT_PER_ESTIMATE),
        cachedInputTokens: 0,
      },
    };
  }
  // The earlier request calibrates our estimate for this very chat, so what
  // was added since (or removed by a compaction) scales with it.
  const inputTokens = Math.round(
    (estimate * measured.inputTokens) / measured.estimate,
  );
  return {
    charge: {
      inputTokens,
      // Everything the provider has already seen may come from its cache.
      cachedInputTokens: Math.min(measured.inputTokens, inputTokens),
    },
    cost: {
      inputTokens,
      cachedInputTokens: Math.min(measured.cachedInputTokens, inputTokens),
    },
  };
}

/**
 * The previous answer's measured prompt, for a stop in a turn's first step.
 * Only a turn of one step pairs its estimate with its count. A cut answer
 * carries no prompt estimate and is skipped, so an estimate never feeds the
 * next one.
 */
export function measuredPromptOfHistory(
  messages: readonly Pick<ChatMessage, "role" | "model" | "metadata">[],
  model: ChatModelId,
): MeasuredPrompt | null {
  const previous = messages.findLast(
    (message) => message.role === ChatMessageRole.ASSISTANT,
  );
  const metadata = previous?.metadata;
  const estimate = metadata?.turnTiming?.promptEstimate?.tokens ?? 0;
  const inputTokens = metadata?.promptTokens ?? 0;
  if (
    previous?.model !== model ||
    metadata?.turnTiming?.steps.length !== 1 ||
    estimate <= 0 ||
    inputTokens <= 0
  ) {
    return null;
  }
  return {
    inputTokens,
    cachedInputTokens: metadata.cachedInputTokens ?? 0,
    estimate,
  };
}
