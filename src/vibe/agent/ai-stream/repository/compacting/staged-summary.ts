/**
 * Plan for a summary whose history is larger than the summarizer's window.
 *
 * The thread's own model writes its summary (summarizer-model.ts), and a
 * thread may outgrow that window: a user switches a long Kimi K3.1 thread
 * (262K) to UncensoredLM (64K). Prod 2026-12-19 EZmFj9tEvwmChH6l: 131
 * messages could not fit, every new message failed with "context limit
 * reached" and the thread was stuck on that model.
 *
 * The oldest history is summarized first, in stages that each fit the
 * window; every stage carries the previous stage's summary forward. The
 * final summary then runs over the last summary, the newest history and the
 * request as usual. Same model throughout: nothing is substituted.
 *
 * Pure so the cut rules are unit-testable: a tool call and its results always
 * stay in the same stage.
 */

import type { ModelMessage } from "ai";

/** Most stages one compaction runs before it refuses (each is billed). */
export const MAX_COMPACTING_STAGES = 12;

/** Prefix of the carried summary inside a staged summarizer input. */
export const STAGED_SUMMARY_PREFIX =
  "Summary of the earlier part of this conversation:\n\n";

export function stagedSummaryMessage(summary: string): ModelMessage {
  return { role: "system", content: `${STAGED_SUMMARY_PREFIX}${summary}` };
}

export interface CompactingStagePlan {
  /** History chunks summarized in order, oldest first. */
  stages: ModelMessage[][];
  /** History after the last stage, kept for the final summary. */
  rest: ModelMessage[];
  /** The request: trailing system context and the instruction message. */
  tail: ModelMessage[];
}

/**
 * Split the summarizer input into stages, or null when no plan fits (one
 * message larger than a stage, or more than `maxStages` stages). Nothing is
 * dispatched before the whole plan fits, so a refused plan costs nothing.
 *
 * `fits(tokens, outputTokens)` answers whether an input of that estimated
 * size leaves room for that output in the window.
 */
export function planCompactingStages(params: {
  messages: ModelMessage[];
  estimate: (messages: ModelMessage[]) => number;
  fits: (inputTokens: number, outputTokens: number) => boolean;
  /** Output (and so the carried size) of one stage summary. */
  stageSummaryTokens: number;
  /** Smallest output the final summary needs. */
  finalSummaryTokens: number;
  stageInstruction: ModelMessage;
  maxStages?: number;
}): CompactingStagePlan | null {
  const { messages, estimate, fits, stageSummaryTokens } = params;
  const maxStages = params.maxStages ?? MAX_COMPACTING_STAGES;
  if (messages.length === 0) {
    return null;
  }
  // The request: the instruction message and the system context before it.
  let tailStart = messages.length - 1;
  while (tailStart > 0 && messages[tailStart - 1]?.role === "system") {
    tailStart--;
  }
  const tail = messages.slice(tailStart);
  const units = historyUnits(messages.slice(0, tailStart));

  const stages: ModelMessage[][] = [];
  let next = 0;
  const finalFits = (): boolean =>
    fits(
      stageSummaryTokens + estimate([...units.slice(next).flat(), ...tail]),
      params.finalSummaryTokens,
    );
  while (next < units.length && !finalFits()) {
    if (stages.length >= maxStages) {
      return null;
    }
    const carried = stages.length > 0 ? stageSummaryTokens : 0;
    const chunk: ModelMessage[] = [];
    while (next < units.length) {
      const unit = units[next] ?? [];
      const input =
        carried + estimate([...chunk, ...unit, params.stageInstruction]);
      if (!fits(input, stageSummaryTokens)) {
        break;
      }
      chunk.push(...unit);
      next++;
    }
    if (chunk.length === 0) {
      return null;
    }
    stages.push(chunk);
  }
  if (stages.length === 0 || !finalFits()) {
    return null;
  }
  return { stages, rest: units.slice(next).flat(), tail };
}

/**
 * History in units that are never split: an assistant message with the tool
 * messages answering it, every other message alone.
 */
function historyUnits(history: ModelMessage[]): ModelMessage[][] {
  const units: ModelMessage[][] = [];
  for (const message of history) {
    const last = units.at(-1);
    if (message.role === "tool" && last) {
      last.push(message);
    } else {
      units.push([message]);
    }
  }
  return units;
}
