import { describe, expect, it } from "vitest";

import { chatModelOptions } from "../ai-stream/models";
import {
  MID_STREAM_SUMMARY_SHARE,
  planMidStreamCompacting,
} from "../ai-stream/repository/compacting/mid-stream-partition";
import {
  CODING_COMPACT_TRIGGER,
  COMPACT_TRIGGER,
  COMPACT_TRIGGER_MIN,
  getModelCompactTriggerCap,
  getMustFitTokens,
} from "../ai-stream/repository/run-state/constants";
import {
  DEFAULT_MEMORY_LIMIT,
  describeMemoryBudget,
  getMemoryBudget,
  getMemoryCharBudget,
  MEMORY_LIMIT_MAX,
  MEMORY_LIMIT_MIN,
} from "./memory-budget";

const model = (
  contextWindow: number,
  supportsTools = true,
): { contextWindow: number; supportsTools: boolean } => ({
  contextWindow,
  supportsTools,
});
const large = model(1_048_576);
/** Instructions and tools of a chat, as measured (see memory-budget.ts). */
const FIXED = 20_000;

describe("memory budget", () => {
  it("gives today's amount to everybody who chose nothing", () => {
    expect(getMemoryCharBudget()).toEqual({
      memories: 30_000,
      fullText: 0,
      documents: 20_000,
      memoriesAndDocuments: 45_000,
    });
    expect(
      getMemoryBudget({
        memoryLimit: null,
        conversationLength: COMPACT_TRIGGER,
        model: large,
      }).usedTokens,
    ).toBe(DEFAULT_MEMORY_LIMIT);
  });

  it("leaves room for messages and the answer on every model we offer", () => {
    for (const option of chatModelOptions) {
      const cap = getModelCompactTriggerCap(option);
      for (const conversationLength of [
        COMPACT_TRIGGER_MIN,
        COMPACT_TRIGGER,
        CODING_COMPACT_TRIGGER,
        cap,
      ]) {
        for (const memoryLimit of [null, MEMORY_LIMIT_MIN, MEMORY_LIMIT_MAX]) {
          const { usedTokens, maxTokens } = getMemoryBudget({
            memoryLimit,
            conversationLength,
            model: option,
          });
          const limit = Math.min(conversationLength, cap);
          expect(usedTokens, option.id).toBeLessThanOrEqual(maxTokens);
          expect(usedTokens, option.id).toBeLessThanOrEqual(
            Math.max(MEMORY_LIMIT_MIN, limit / 4),
          );
          expect(usedTokens, option.id).toBeLessThan(limit);
        }
      }
    }
  });

  it("falls to the minimum at the shortest conversation length", () => {
    expect(
      getMemoryBudget({
        memoryLimit: MEMORY_LIMIT_MAX,
        conversationLength: COMPACT_TRIGGER_MIN,
        model: large,
      }).usedTokens,
    ).toBe(MEMORY_LIMIT_MIN);
  });

  it("keeps the choice through a smaller model and back", () => {
    const on = (contextWindow: number): ReturnType<typeof getMemoryBudget> =>
      getMemoryBudget({
        memoryLimit: 40_000,
        conversationLength: CODING_COMPACT_TRIGGER,
        model: model(contextWindow),
      });
    expect(on(1_048_576).usedTokens).toBe(40_000);
    expect(on(65_536)).toMatchObject({ chosenTokens: 40_000, usedTokens: 6_400 });
    expect(on(1_048_576).usedTokens).toBe(40_000);
  });

  it("holds values that never saw the editor", () => {
    for (const memoryLimit of [-5, 0, 9_000_000]) {
      const { usedTokens, maxTokens } = getMemoryBudget({
        memoryLimit,
        conversationLength: COMPACT_TRIGGER,
        model: large,
      });
      expect(usedTokens).toBeGreaterThanOrEqual(MEMORY_LIMIT_MIN);
      expect(usedTokens).toBeLessThanOrEqual(maxTokens);
    }
  });

  it("does not summarise again right after a summary in a long chat with full memory", () => {
    for (const [conversationLength, contextWindow] of [
      [COMPACT_TRIGGER, 1_048_576],
      [CODING_COMPACT_TRIGGER, 1_048_576],
      [COMPACT_TRIGGER, 65_536],
    ] as const) {
      const threshold = Math.min(
        conversationLength,
        getModelCompactTriggerCap({ contextWindow }),
      );
      const { usedTokens } = getMemoryBudget({
        memoryLimit: MEMORY_LIMIT_MAX,
        conversationLength,
        model: model(contextWindow),
      });
      const summary = Math.floor(threshold * MID_STREAM_SUMMARY_SHARE);
      const afterSummary = FIXED + usedTokens + summary;
      // The largest tenth of turns adds 10,400 tokens.
      const nextTurn = afterSummary + 10_400;
      expect(nextTurn).toBeLessThan(threshold);
      expect(
        planMidStreamCompacting({
          promptTokens: nextTurn,
          summarizableTokens: summary + 10_400,
          priorSummaryTokens: summary,
          threshold,
          hardCapTokens: getMustFitTokens(contextWindow),
        }),
      ).toMatchObject({ compact: false, reason: "below-trigger" });
    }
    // At the default length a full memory still lets a summary do its work.
    const { usedTokens } = getMemoryBudget({
      memoryLimit: MEMORY_LIMIT_MAX,
      conversationLength: COMPACT_TRIGGER,
      model: large,
    });
    expect(
      planMidStreamCompacting({
        promptTokens: COMPACT_TRIGGER + 3_000,
        summarizableTokens: COMPACT_TRIGGER + 3_000 - FIXED - usedTokens,
        priorSummaryTokens: 0,
        threshold: COMPACT_TRIGGER,
        hardCapTokens: getMustFitTokens(large.contextWindow),
      }).compact,
    ).toBe(true);
  });

  it("describes a budget with words that change with it", () => {
    expect(describeMemoryBudget(500)).toEqual({ notes: 4, fullWords: 0 });
    expect(describeMemoryBudget(DEFAULT_MEMORY_LIMIT)).toEqual({
      notes: 70,
      fullWords: 0,
    });
    expect(describeMemoryBudget(17_500).fullWords).toBe(6_700);
  });
});
