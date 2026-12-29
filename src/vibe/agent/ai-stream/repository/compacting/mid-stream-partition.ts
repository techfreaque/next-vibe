/**
 * Split accumulated step messages for mid-stream compacting into
 * system / head (kept verbatim) / middle (summarized) / recent (kept verbatim).
 *
 * Pure so the cut rules are unit-testable: every tool call kept verbatim must
 * keep its tool result, or the next step dies with AI_MissingToolResultsError.
 */

import type { ModelMessage } from "ai";

import { findUnansweredToolCalls } from "../tools/tool-pairing";

/** How many recent non-system messages to preserve verbatim (not summarized). */
export const RECENT_TURNS_TO_KEEP = 8;

/**
 * Prefix of the system message a mid-stream compacting puts in place of the
 * turns it summarized. The next compacting finds it by this prefix and folds
 * it into the new summary instead of keeping it as a fixed system message.
 */
export const MID_STREAM_SUMMARY_PREFIX = "Previous conversation summary:\n\n";

/**
 * Appended to every mid-stream summary in the prompt. The summary replaces
 * replies the user already read in this turn; without this the model
 * re-acknowledged the request after each compacting ("Logged! ..." then
 * "Gold version locked in." for the same user message, T-122 2026-12-17).
 */
export const MID_STREAM_SUMMARY_NOTE =
  "\n\n[The user already read every reply summarized above. Continue the current task from where it stopped. Do not repeat, restate or re-acknowledge those replies.]";

export interface MidStreamPartition {
  systemMessages: ModelMessage[];
  /** Conversation before the current request (earlier turns, a stored
   *  summary). Summarized, never kept verbatim ahead of the request. */
  earlierHistory: ModelMessage[];
  /** The current request (the newest user message), or when the turn has no
   *  user message the first message plus the tool results its calls need. */
  head: ModelMessage[];
  /** Summaries of earlier mid-stream compactings in this turn. They are
   *  summarized again with the middle turns and replaced by ONE new summary. */
  priorSummaries: ModelMessage[];
  middleTurns: ModelMessage[];
  recentTurns: ModelMessage[];
}

export interface MidStreamPartitionOptions {
  /**
   * Upper bound for the verbatim recent tail, in estimated tokens. Older
   * recent messages move into the summarized middle (on clean tool-call
   * boundaries) until the tail fits, but never past the newest
   * `minRecentToolSteps` tool steps.
   */
  recentTokenBudget?: number;
  /**
   * Tool steps (an assistant with tool calls plus its results) the tail keeps
   * verbatim even over `recentTokenBudget`: the reads the model is working
   * with right now. Summarizing them away made the model fetch the same files
   * again right after each compacting (T-137, prod 2026-12-18: 71 of 72
   * repeated cortex reads followed a compacting). Default 1.
   */
  minRecentToolSteps?: number;
  /**
   * Hard ceiling for the tail. Above it the protected steps go too, down to
   * the newest step, which always stays.
   */
  maxRecentTokens?: number;
  estimateTokens?: (message: ModelMessage) => number;
}

export function buildMidStreamSummaryMessages(
  partition: MidStreamPartition,
  instructions: string,
): ModelMessage[] {
  // The parent receives its system messages again after compaction. The
  // summarizer needs the task, previous summaries, and turns being replaced.
  return [
    ...partition.earlierHistory,
    ...partition.head,
    ...partition.priorSummaries,
    ...partition.middleTurns,
    { role: "user", content: instructions },
  ];
}

/** The summary of a compacted history, stored or made in the running turn. */
export function isPriorSummary(
  message: Pick<ModelMessage, "role" | "content">,
): boolean {
  return (
    message.role === "system" &&
    typeof message.content === "string" &&
    message.content.startsWith(MID_STREAM_SUMMARY_PREFIX)
  );
}

function hasToolCalls(message: ModelMessage | undefined): boolean {
  return (
    message?.role === "assistant" &&
    Array.isArray(message.content) &&
    message.content.some((part) => part.type === "tool-call")
  );
}

export function partitionForMidStreamCompacting(
  stepMessages: readonly ModelMessage[],
  options: MidStreamPartitionOptions = {},
): MidStreamPartition {
  // Earlier summaries of THIS turn are not fixed system context: kept as
  // system messages they stacked up, one per compacting, and every later
  // step and summarizer call paid for all of them (prod 2026-12-04: 22
  // compactings in one turn, the prompt grew ~3k tokens per step).
  const priorSummaries = stepMessages.filter(isPriorSummary);
  const systemMessages = stepMessages.filter(
    (m) => m.role === "system" && !isPriorSummary(m),
  );
  const nonSystemMessages = stepMessages.filter((m) => m.role !== "system");

  // Keep the CURRENT request verbatim: the newest user message. Step
  // messages carry the whole thread history before it, so the first
  // non-system message is the thread's first question or a stored summary.
  // Keeping that one instead summarized the actual request away, and the
  // model answered the thread's first question again or re-acknowledged the
  // request after every compacting (T-122, prod 2026-12-17). Everything
  // before the request is summarized with the middle turns.
  const requestIndex = nonSystemMessages.findLastIndex(
    (message) => message.role === "user",
  );
  const headStart = Math.max(requestIndex, 0);
  const earlierHistory = nonSystemMessages.slice(0, headStart);
  // A turn without a user message (continuation) keeps its first message.
  // After an earlier compacting that is the stored summary (an assistant
  // text) and the next turn's tool calls get merged into it by
  // toAiSdkMessages - so it can carry tool calls whose results are the
  // following `tool` messages. Keep those results with it, never summarize
  // them away (prod 2026-11-25: a kept head call without its result killed
  // the turn with AI_MissingToolResultsError).
  let headEnd = Math.min(headStart + 1, nonSystemMessages.length);
  while (nonSystemMessages[headEnd]?.role === "tool") {
    headEnd++;
  }
  const head = nonSystemMessages.slice(headStart, headEnd);
  const afterHead = nonSystemMessages.slice(headEnd);

  // Take the last RECENT_TURNS_TO_KEEP messages as the "recent" tail. The cut
  // must land on a clean boundary:
  // 1. Never start `recentTurns` on a `tool` result - it needs its preceding
  //    `assistant` tool-call message (AI_MissingToolResultsError otherwise).
  // 2. Never END `middleTurns` on an `assistant` with tool-call parts - it
  //    needs the following `tool` results (AI_InvalidPromptError otherwise).
  let cutIndex = Math.max(0, afterHead.length - RECENT_TURNS_TO_KEEP);
  while (cutIndex > 0 && afterHead[cutIndex]?.role === "tool") {
    cutIndex--;
  }
  while (cutIndex > 0 && hasToolCalls(afterHead[cutIndex - 1])) {
    cutIndex--;
    while (cutIndex > 0 && afterHead[cutIndex]?.role === "tool") {
      cutIndex--;
    }
  }

  // A few huge messages (a long tool argument, a large tool result) can make
  // the verbatim tail alone exceed the trigger, so every step compacts again
  // without freeing anything. Move the cut forward on clean boundaries until
  // the tail fits its budget.
  const { recentTokenBudget, estimateTokens } = options;
  if (recentTokenBudget !== undefined && estimateTokens) {
    const tokensFrom = (index: number): number =>
      afterHead
        .slice(index)
        .reduce((sum, message) => sum + estimateTokens(message), 0);
    const toolStepsFrom = (index: number): number =>
      afterHead.slice(index).filter(hasToolCalls).length;
    const minToolSteps = options.minRecentToolSteps ?? 1;
    const maxTokens = options.maxRecentTokens ?? recentTokenBudget;
    let candidate = cutIndex;
    while (tokensFrom(candidate) > recentTokenBudget) {
      let next = candidate + 1;
      while (
        next < afterHead.length &&
        (afterHead[next]?.role === "tool" || hasToolCalls(afterHead[next - 1]))
      ) {
        next++;
      }
      if (next >= afterHead.length) {
        break;
      }
      // The newest tool steps stay unless the tail is over its hard ceiling.
      if (
        toolStepsFrom(next) < minToolSteps &&
        tokensFrom(candidate) <= maxTokens
      ) {
        break;
      }
      candidate = next;
    }
    cutIndex = candidate;
  }

  return {
    systemMessages,
    earlierHistory,
    head,
    priorSummaries,
    middleTurns: afterHead.slice(0, cutIndex),
    recentTurns: afterHead.slice(cutIndex),
  };
}

/** The prompt the next step will see after compacting with this summary. */
export function buildMidStreamCompactedMessages(
  partition: MidStreamPartition,
  compactedSummary: string,
): ModelMessage[] {
  return [
    ...partition.systemMessages,
    ...partition.head,
    {
      role: "system" as const,
      content: `${MID_STREAM_SUMMARY_PREFIX}${compactedSummary}${MID_STREAM_SUMMARY_NOTE}`,
    },
    ...partition.recentTurns,
  ];
}

/** Tool calls the compacted prompt would leave without a result (empty = safe). */
export function unansweredAfterCompacting(
  partition: MidStreamPartition,
): ReturnType<typeof findUnansweredToolCalls> {
  return findUnansweredToolCalls(
    buildMidStreamCompactedMessages(partition, ""),
  );
}

/** Share of the trigger the verbatim recent tail may use. */
export const MID_STREAM_RECENT_BUDGET_SHARE = 0.4;
/** Hard ceiling of the tail; up to it the newest tool steps stay verbatim. */
export const MID_STREAM_MAX_RECENT_SHARE = 0.6;
/** Newest tool steps (calls + results) kept verbatim within that ceiling. */
export const MID_STREAM_KEEP_TOOL_STEPS = 3;

/** Share of the trigger the summarized part must always reach. */
export const MID_STREAM_MIN_MIDDLE_SHARE = 0.25;
/** Expected size of a first summary; later ones are expected as long as the
 *  last one was (planMidStreamCompacting). */
export const MID_STREAM_SUMMARY_SHARE = 0.1;

export interface MidStreamCompactingPlanInput {
  /** Full prompt of the next step: system prompt, tools and messages. */
  promptTokens: number;
  /** The part a compacting replaces: earlier history, prior summaries of
   *  this turn and the middle turns (estimated). */
  summarizableTokens: number;
  /** Real size of the summary already in the prompt, part of the above. */
  priorSummaryTokens: number;
  /** The compacting trigger (tokens). */
  threshold: number;
  /** Where the prompt stops fitting the window (getMustFitTokens). */
  hardCapTokens: number;
  /** The route's speed cap (getSlowRouteCap), if it has one. */
  slowRouteCapTokens?: number;
}

export type MidStreamCompactingPlan =
  | { compact: true; projectedTokens: number; freedTokens: number }
  | {
      compact: false;
      reason: "below-trigger" | "frees-too-little";
      projectedTokens: number;
      freedTokens: number;
      /** Prompt size at which this turn compacts next (raised trigger). */
      nextTriggerTokens: number;
    };

/**
 * Decide whether a mid-stream compacting is worth its summarizer call.
 *
 * The prompt after compacting is the irreducible part (system prompt, tools,
 * the current request, the verbatim tail) plus the summary. When that part
 * alone is near or above the trigger, every step crossed the trigger again
 * and paid for a summary that freed a few thousand tokens and dropped the
 * reads the model still needed (T-137, prod 2026-12-18: 12 compactings in 23
 * steps at ~60k input tokens per step against a 32k trigger).
 *
 * A compacting therefore has to at least halve the prompt (free as much as
 * stays), capped at one full trigger: with a small irreducible part it runs
 * at the trigger as before, with a large one the trigger rises to the
 * irreducible part plus one trigger, so the turn compacts once per trigger's
 * worth of new tokens. A smaller one still runs in two cases: the prompt is
 * about to outgrow the context window, or it is over a slow route's cap and
 * the summary brings it back under. When the fixed part alone fills that cap
 * no summary can, so the rule above decides; the prompt then grows to at most
 * the fixed part, the summary and one more trigger.
 */
export function planMidStreamCompacting(
  input: MidStreamCompactingPlanInput,
): MidStreamCompactingPlan {
  const {
    promptTokens,
    summarizableTokens,
    priorSummaryTokens,
    threshold,
    hardCapTokens,
    slowRouteCapTokens,
  } = input;
  // A chat's summaries keep their length: models follow the word target only
  // loosely. After summaries of 12-16k tokens at a 32k trigger the next one
  // ran 5 tool calls later, because each was counted as shrinking to 3.2k.
  const summaryTokens = Math.max(
    Math.floor(threshold * MID_STREAM_SUMMARY_SHARE),
    priorSummaryTokens,
  );
  const minMiddleTokens = Math.floor(threshold * MID_STREAM_MIN_MIDDLE_SHARE);
  const irreducibleTokens = Math.max(0, promptTokens - summarizableTokens);
  const projectedTokens = irreducibleTokens + summaryTokens;
  const freedTokens = Math.max(0, promptTokens - projectedTokens);
  const minFreed = Math.max(
    minMiddleTokens,
    Math.min(threshold, projectedTokens),
  );
  const nextTriggerTokens = Math.max(threshold, projectedTokens + minFreed);
  const skip = (
    reason: "below-trigger" | "frees-too-little",
  ): MidStreamCompactingPlan => ({
    compact: false,
    reason,
    projectedTokens,
    freedTokens,
    nextTriggerTokens,
  });
  if (promptTokens < threshold) {
    return skip("below-trigger");
  }
  if (freedTokens >= minFreed) {
    return { compact: true, projectedTokens, freedTokens };
  }
  const mustFit = promptTokens >= Math.max(hardCapTokens, threshold);
  const backUnderRouteCap =
    slowRouteCapTokens !== undefined &&
    promptTokens >= slowRouteCapTokens &&
    projectedTokens < slowRouteCapTokens;
  if (
    (mustFit || backUnderRouteCap) &&
    summarizableTokens >= minMiddleTokens &&
    freedTokens > 0
  ) {
    return { compact: true, projectedTokens, freedTokens };
  }
  return skip("frees-too-little");
}
