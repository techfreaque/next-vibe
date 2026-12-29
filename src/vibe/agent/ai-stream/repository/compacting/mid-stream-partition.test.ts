import { describe, expect, it } from "bun:test";
import type { ModelMessage } from "ai";

import { findUnansweredToolCalls } from "../tools/tool-pairing";
import { getMustFitTokens } from "../run-state/constants";
import { estimateModelMessageTokens } from "../billing/token-estimator";
import {
  buildMidStreamCompactedMessages,
  buildMidStreamSummaryMessages,
  MID_STREAM_SUMMARY_NOTE,
  MID_STREAM_SUMMARY_PREFIX,
  MID_STREAM_KEEP_TOOL_STEPS,
  MID_STREAM_MAX_RECENT_SHARE,
  MID_STREAM_MIN_MIDDLE_SHARE,
  MID_STREAM_RECENT_BUDGET_SHARE,
  type MidStreamPartition,
  partitionForMidStreamCompacting,
  MID_STREAM_SUMMARY_SHARE,
  planMidStreamCompacting,
  unansweredAfterCompacting,
} from "./mid-stream-partition";

function call(id: string): ModelMessage {
  return {
    role: "assistant",
    content: [
      { type: "tool-call", toolCallId: id, toolName: "execute-tool", input: {} },
    ],
  };
}

function result(id: string): ModelMessage {
  return {
    role: "tool",
    content: [
      {
        type: "tool-result",
        toolCallId: id,
        toolName: "execute-tool",
        output: { type: "text", value: "ok" },
      },
    ],
  };
}

/** A tool step: one assistant with N calls, then one tool message per result. */
function step(prefix: string, count: number): ModelMessage[] {
  const ids = Array.from({ length: count }, (_, i) => `${prefix}-${i}`);
  return [
    {
      role: "assistant",
      content: ids.map((id) => ({
        type: "tool-call" as const,
        toolCallId: id,
        toolName: "execute-tool",
        input: {},
      })),
    },
    ...ids.map(result),
  ];
}

describe("partitionForMidStreamCompacting", () => {
  // Prod 2026-11-25 (thread 5fa0b649): the history started at an earlier
  // compacting summary, and the next turn's first tool call was merged into
  // that summary assistant message. Mid-stream compacting kept that message
  // verbatim as the "task prompt" but summarized its tool result away ->
  // AI_MissingToolResultsError for chatcmpl-tool-bf3782eb1e6ff3b2.
  const history: ModelMessage[] = [
    { role: "system", content: "[Context: ...]" },
    {
      role: "assistant",
      content: [
        { type: "text", text: "Previous summary" },
        {
          type: "tool-call",
          toolCallId: "chatcmpl-tool-bf3782eb1e6ff3b2",
          toolName: "execute-tool",
          input: {},
        },
      ],
    },
    result("chatcmpl-tool-bf3782eb1e6ff3b2"),
    call("a34c"),
    result("a34c"),
    { role: "assistant", content: "earlier answer" },
    { role: "user", content: "next question" },
    ...step("s0", 10),
    ...step("s1", 8),
    ...step("s2", 7),
  ];

  it("keeps the current request verbatim and summarizes the history before it", () => {
    // T-122 (prod 2026-12-17): the head was the thread's first message, so
    // the current request was summarized away and the model answered the
    // first question again or re-acknowledged the request after every
    // compacting.
    const partition = partitionForMidStreamCompacting(history);
    expect(partition.head).toEqual([
      { role: "user", content: "next question" },
    ]);
    expect(partition.earlierHistory).toEqual(history.slice(1, 6));
    expect(unansweredAfterCompacting(partition)).toEqual([]);
    const compacted = buildMidStreamCompactedMessages(partition, "summary");
    expect(compacted.slice(0, 3)).toEqual([
      history[0],
      { role: "user", content: "next question" },
      {
        role: "system",
        content: `${MID_STREAM_SUMMARY_PREFIX}summary${MID_STREAM_SUMMARY_NOTE}`,
      },
    ]);
    expect(
      compacted.some(
        (message) =>
          typeof message.content !== "string" &&
          message.content.some(
            (part) => part.type === "text" && part.text === "Previous summary",
          ),
      ),
    ).toBe(false);
    expect(findUnansweredToolCalls(compacted)).toEqual([]);
    expect(buildMidStreamSummaryMessages(partition, "Summarize")).toEqual([
      ...history.slice(1, 6),
      { role: "user", content: "next question" },
      ...partition.middleTurns,
      { role: "user", content: "Summarize" },
    ]);
  });

  it("keeps the tool results of a head message that carries tool calls", () => {
    // A continuation turn has no user message: the first message stays.
    const partition = partitionForMidStreamCompacting(
      history.filter((message) => message.role !== "user"),
    );
    expect(partition.earlierHistory).toEqual([]);
    expect(partition.head).toHaveLength(2);
    expect(partition.head[1]?.role).toBe("tool");
    expect(partition.middleTurns.length).toBeGreaterThan(0);
    expect(unansweredAfterCompacting(partition)).toEqual([]);
    const compacted = buildMidStreamCompactedMessages(partition, "summary");
    expect(findUnansweredToolCalls(compacted)).toEqual([]);
  });

  it("keeps a plain user task prompt as the only head message", () => {
    const partition = partitionForMidStreamCompacting([
      { role: "user", content: "task" },
      ...step("a", 2),
      ...step("b", 2),
      ...step("c", 2),
      ...step("d", 2),
    ]);
    expect(partition.head).toEqual([{ role: "user", content: "task" }]);
    expect(partition.recentTurns[0]?.role).toBe("assistant");
    expect(unansweredAfterCompacting(partition)).toEqual([]);
  });
});

// Prod 2026-12-04 (glm-5.3-uncensored, 32 steps): every step crossed the
// trigger, compacted, and still grew ~3k tokens - each summary was kept as a
// system message and the next compacting kept it AND added a new one.
describe("mid-stream compacting of a long turn", () => {
  const estimateTokens = (message: ModelMessage): number =>
    estimateModelMessageTokens([message]);

  /** A tool step whose call carries a large argument (a long file write). */
  function bigWrite(id: string, chars: number): ModelMessage[] {
    return [
      {
        role: "assistant",
        content: [
          {
            type: "tool-call",
            toolCallId: id,
            toolName: "execute-tool",
            input: { content: "x".repeat(chars) },
          },
        ],
      },
      result(id),
    ];
  }

  it("folds an earlier summary into the next one instead of stacking it", () => {
    const first = partitionForMidStreamCompacting([
      { role: "system", content: "[Context: cortex]" },
      { role: "user", content: "task" },
      ...step("a", 2),
      ...step("b", 2),
      ...step("c", 2),
      ...step("d", 2),
    ]);
    const afterFirst = [
      ...buildMidStreamCompactedMessages(first, "summary one"),
      ...step("e", 2),
      ...step("f", 2),
      ...step("g", 2),
    ];

    const second = partitionForMidStreamCompacting(afterFirst);
    expect(second.systemMessages).toEqual([
      { role: "system", content: "[Context: cortex]" },
    ]);
    expect(second.priorSummaries).toEqual([
      {
        role: "system",
        content: `${MID_STREAM_SUMMARY_PREFIX}summary one${MID_STREAM_SUMMARY_NOTE}`,
      },
    ]);
    const summarizerInput = buildMidStreamSummaryMessages(second, "Summarize");
    expect(second.head).toEqual([{ role: "user", content: "task" }]);
    expect(summarizerInput).toEqual([
      ...second.earlierHistory,
      ...second.head,
      ...second.priorSummaries,
      ...second.middleTurns,
      { role: "user", content: "Summarize" },
    ]);
    const afterSecond = buildMidStreamCompactedMessages(second, "summary two");
    expect(afterSecond[0]).toEqual(second.systemMessages[0]);
    const summaries = afterSecond.filter(
      (message) =>
        typeof message.content === "string" &&
        message.content.startsWith(MID_STREAM_SUMMARY_PREFIX),
    );
    expect(summaries).toHaveLength(1);
    expect(summaries[0]?.content).toBe(
      `${MID_STREAM_SUMMARY_PREFIX}summary two${MID_STREAM_SUMMARY_NOTE}`,
    );
    expect(findUnansweredToolCalls(afterSecond)).toEqual([]);
  });

  it("moves large recent steps into the summary when the tail exceeds its budget", () => {
    const messages: ModelMessage[] = [
      { role: "user", content: "write the story" },
      ...bigWrite("w1", 36_000),
      ...bigWrite("w2", 36_000),
      ...step("s", 1),
      ...step("t", 1),
    ];

    const byCount = partitionForMidStreamCompacting(messages);
    // Count-based tail alone keeps both 36k-char writes verbatim.
    expect(byCount.middleTurns).toEqual([]);

    const byBudget = partitionForMidStreamCompacting(messages, {
      recentTokenBudget: 4_000,
      estimateTokens,
    });
    expect(byBudget.middleTurns).toHaveLength(4);
    expect(byBudget.recentTurns[0]?.role).toBe("assistant");
    expect(
      byBudget.recentTurns.reduce((sum, m) => sum + estimateTokens(m), 0),
    ).toBeLessThanOrEqual(4_000);
    expect(unansweredAfterCompacting(byBudget)).toEqual([]);
  });

  it("always keeps the newest step verbatim, even over budget", () => {
    const partition = partitionForMidStreamCompacting(
      [{ role: "user", content: "task" }, ...bigWrite("only", 36_000)],
      { recentTokenBudget: 100, estimateTokens },
    );
    expect(partition.recentTurns).toHaveLength(2);
    expect(partition.middleTurns).toEqual([]);
  });
});

describe("planMidStreamCompacting", () => {
  const threshold = 32_000;
  const hardCapTokens = 140_000;

  it("compacts at the trigger when the fixed part is small", () => {
    expect(
      planMidStreamCompacting({
        promptTokens: 33_000,
        summarizableTokens: 20_000,
        priorSummaryTokens: 0,
        threshold,
        hardCapTokens,
      }),
    ).toMatchObject({ compact: true });
  });

  it("raises the trigger when the fixed part alone is over it", () => {
    const plan = planMidStreamCompacting({
      promptTokens: 60_000,
      summarizableTokens: 9_000,
      priorSummaryTokens: 0,
      threshold,
      hardCapTokens,
    });
    expect(plan).toMatchObject({
      compact: false,
      reason: "frees-too-little",
      nextTriggerTokens: 54_200 + threshold,
    });
    // One full trigger of new summarizable tokens later it runs.
    expect(
      planMidStreamCompacting({
        promptTokens: 60_000 + 30_000,
        summarizableTokens: 9_000 + 30_000,
        priorSummaryTokens: 0,
        threshold,
        hardCapTokens,
      }),
    ).toMatchObject({ compact: true });
  });

  it("still compacts a small middle over the model's hard cap", () => {
    expect(
      planMidStreamCompacting({
        promptTokens: 150_000,
        summarizableTokens: 9_000,
        priorSummaryTokens: 0,
        threshold,
        hardCapTokens,
      }),
    ).toMatchObject({ compact: true });
    expect(
      planMidStreamCompacting({
        promptTokens: 150_000,
        summarizableTokens: threshold * MID_STREAM_MIN_MIDDLE_SHARE - 1,
        priorSummaryTokens: 0,
        threshold,
        hardCapTokens,
      }),
    ).toMatchObject({ compact: false });
  });

  /** Tool steps between summaries and the largest prompt of a long turn. */
  function longTurn(params: {
    trigger: number;
    contextWindow: number;
    fixed: number;
    slowRouteCapTokens?: number;
    /** What every summary of this turn really takes. */
    summary?: number;
  }): { gaps: number[]; largest: number } {
    const { trigger, contextWindow, fixed, slowRouteCapTokens } = params;
    const summary = params.summary ?? Math.floor(trigger * 0.1);
    let priorSummaryTokens = 0;
    const perStep = Math.floor(trigger * 0.1);
    let summarizable = 0;
    let sinceLast = 0;
    let largest = 0;
    const gaps: number[] = [];
    for (let step = 0; step < 80; step++) {
      summarizable += perStep;
      sinceLast++;
      const promptTokens = fixed + summarizable;
      const plan = planMidStreamCompacting({
        promptTokens,
        summarizableTokens: summarizable,
        priorSummaryTokens,
        threshold: trigger,
        hardCapTokens: getMustFitTokens(contextWindow),
        slowRouteCapTokens,
      });
      if (plan.compact) {
        gaps.push(sinceLast);
        sinceLast = 0;
        summarizable = summary;
        priorSummaryTokens = summary;
      } else {
        largest = Math.max(largest, promptTokens);
      }
    }
    return { gaps, largest };
  }

  // The window's own trigger cap (70%) counted as the hard limit, so the
  // rule was off for every window whose cap is below the 90k default.
  it("waits for new input on a small context window", () => {
    const trigger = 45_875;
    const { gaps } = longTurn({
      trigger,
      contextWindow: 65_536,
      fixed: Math.floor(trigger * 0.7),
    });
    expect(gaps.length).toBeGreaterThan(0);
    expect(Math.min(...gaps)).toBeGreaterThanOrEqual(4);
  });

  // NanoGPT 2026-12-14: 60 s timeouts from 114k prompt tokens. The largest
  // turn-start prompt on these routes 12-19 to 12-26 was about 41k.
  it.each([12_000, 18_000, 21_000, 30_000, 41_300])(
    "keeps a slow route far under its timeout size: fixed part %d",
    (fixed) => {
      const cap = 24_000;
      const { gaps, largest } = longTurn({
        trigger: cap,
        contextWindow: 262_144,
        fixed,
        slowRouteCapTokens: cap,
      });
      expect(gaps.length).toBeGreaterThan(0);
      expect(largest).toBeLessThanOrEqual(
        fixed + cap * MID_STREAM_SUMMARY_SHARE < cap
          ? cap * 1.25
          : fixed + cap * 1.1,
      );
      expect(largest).toBeLessThan(114_000);
    },
  );

  // Thread 2026-12-26: summaries of 12-16k at a 32k trigger, the next one
  // after 5 tool calls (median). Steps here are 10% of the trigger.
  it.each([
    [24_000, 24_000],
    [32_000, 32_000],
    [32_000, undefined],
    [90_000, undefined],
  ])(
    "waits a full round after a 16k summary: trigger %d, route cap %p",
    (trigger, slowRouteCapTokens) => {
      const fixed = 12_000;
      const summary = 16_000;
      const { gaps, largest } = longTurn({
        trigger,
        contextWindow: 262_144,
        fixed,
        slowRouteCapTokens,
        summary,
      });
      const later = gaps.slice(1);
      expect(later.length).toBeGreaterThan(0);
      // New input per round: what stays, at most one trigger.
      const round = Math.min(trigger, fixed + summary);
      const backUnderCap =
        slowRouteCapTokens !== undefined &&
        fixed + summary < slowRouteCapTokens;
      expect(Math.min(...later)).toBeGreaterThanOrEqual(
        backUnderCap ? 1 : Math.floor(round / (trigger * 0.1)),
      );
      expect(largest).toBeLessThan(
        Math.max(trigger, fixed + summary + round),
      );
      expect(largest).toBeLessThan(114_000);
    },
  );
});

// T-137 (prod 2026-12-18, turn 44e333ef): system prompt + tools + request
// were already over the 32k trigger. Every second step paid for a summary
// that freed a few thousand tokens and summarized away the files the model
// had just read, so it read them again (71 of 72 repeats followed one).
describe("mid-stream compacting with a fixed prompt over the trigger", () => {
  const threshold = 32_000;
  const hardCapTokens = 140_000;
  /** System prompt + tool definitions: part of every request, never in
   *  the step messages, never summarizable. */
  const fixedTokens = 45_000;
  const steps = 23;
  /** A cortex-read result of ~5.7k estimated tokens. */
  const readChars = 20_000;
  const estimateTokens = (message: ModelMessage): number =>
    estimateModelMessageTokens([message]);
  const sumTokens = (messages: ModelMessage[]): number =>
    messages.reduce((sum, message) => sum + estimateTokens(message), 0);

  function read(index: number): ModelMessage[] {
    const toolCallId = `read-${String(index)}`;
    return [
      {
        role: "assistant",
        content: [
          {
            type: "tool-call",
            toolCallId,
            toolName: "cortex-read",
            input: { path: `/documents/file-${String(index)}.md` },
          },
        ],
      },
      {
        role: "tool",
        content: [
          {
            type: "tool-result",
            toolCallId,
            toolName: "cortex-read",
            output: { type: "text", value: "d".repeat(readChars) },
          },
        ],
      },
    ];
  }

  /** The gate before this fix: trigger crossed + 8k summarizable middle. */
  function previousGate(messages: ModelMessage[], promptTokens: number) {
    const partition = partitionForMidStreamCompacting(messages, {
      recentTokenBudget: Math.floor(threshold * MID_STREAM_RECENT_BUDGET_SHARE),
      estimateTokens,
    });
    const middle = sumTokens([
      ...partition.earlierHistory,
      ...partition.middleTurns,
    ]);
    const compact =
      promptTokens >= threshold &&
      middle >= Math.floor(threshold * MID_STREAM_MIN_MIDDLE_SHARE);
    return { compact, partition };
  }

  function currentGate(messages: ModelMessage[], promptTokens: number) {
    const partition = partitionForMidStreamCompacting(messages, {
      recentTokenBudget: Math.floor(threshold * MID_STREAM_RECENT_BUDGET_SHARE),
      maxRecentTokens: Math.floor(threshold * MID_STREAM_MAX_RECENT_SHARE),
      minRecentToolSteps: MID_STREAM_KEEP_TOOL_STEPS,
      estimateTokens,
    });
    const plan = planMidStreamCompacting({
      promptTokens,
      summarizableTokens: sumTokens([
        ...partition.earlierHistory,
        ...partition.priorSummaries,
        ...partition.middleTurns,
      ]),
      priorSummaryTokens: sumTokens(partition.priorSummaries),
      threshold,
      hardCapTokens,
    });
    return { compact: plan.compact, partition };
  }

  function summarizedReadIndexes(partition: MidStreamPartition): number[] {
    return partition.middleTurns.flatMap((message) =>
      message.role === "tool" && Array.isArray(message.content)
        ? message.content.flatMap((part) =>
            part.type === "tool-result"
              ? [Number(part.toolCallId.split("-")[1])]
              : [],
          )
        : [],
    );
  }

  interface TurnCost {
    compactions: number;
    /** Reads of the last 3 steps a compacting summarized away. */
    recentReadsSummarized: number;
    /** Main-model input over the turn. */
    inputTokens: number;
    /** Of that, input no provider prompt cache can serve: what changed
     *  since the previous request (all of it after a summary). */
    uncachedInputTokens: number;
    /** Summarizer input + output, all uncached. */
    summarizerTokens: number;
  }

  function runTurn(
    gate: (
      messages: ModelMessage[],
      promptTokens: number,
    ) => { compact: boolean; partition: MidStreamPartition },
  ): TurnCost {
    let messages: ModelMessage[] = [
      { role: "system", content: "[Context: cortex]" },
      { role: "user", content: "Go through my documents and update the plan." },
    ];
    const summary = "s".repeat(Math.floor(threshold * 0.1 * 3.5));
    const cost: TurnCost = {
      compactions: 0,
      recentReadsSummarized: 0,
      inputTokens: 0,
      uncachedInputTokens: 0,
      summarizerTokens: 0,
    };
    let cachedPrefix = 0;
    for (let step = 0; step < steps; step++) {
      const prompt = fixedTokens + sumTokens(messages);
      cost.inputTokens += prompt;
      cost.uncachedInputTokens += prompt - cachedPrefix;
      cachedPrefix = prompt;
      messages = [...messages, ...read(step)];
      // prepareStep of the next step.
      const promptTokens = fixedTokens + sumTokens(messages);
      const { compact, partition } = gate(messages, promptTokens);
      if (!compact) {
        continue;
      }
      cost.compactions++;
      cost.recentReadsSummarized += summarizedReadIndexes(partition).filter(
        (index) => index > step - MID_STREAM_KEEP_TOOL_STEPS,
      ).length;
      cost.summarizerTokens +=
        sumTokens(buildMidStreamSummaryMessages(partition, "Summarize")) +
        Math.floor(threshold * 0.1);
      messages = buildMidStreamCompactedMessages(partition, summary);
      // Everything after the kept request is new to the cache.
      cachedPrefix =
        fixedTokens +
        sumTokens([...partition.systemMessages, ...partition.head]);
      expect(findUnansweredToolCalls(messages)).toEqual([]);
    }
    return cost;
  }

  it("compacts far less often and keeps the newest reads verbatim", () => {
    const before = runTurn(previousGate);
    const after = runTurn(currentGate);
    // oxlint-disable-next-line no-console -- before/after evidence for the fix report
    console.log("[T-137 compaction simulation]", { before, after });

    // Before: a paid compacting nearly every second step, each one
    // summarizing a read the model had just made.
    expect(before.compactions).toBeGreaterThanOrEqual(10);
    expect(before.recentReadsSummarized).toBeGreaterThanOrEqual(10);
    // After: one compacting per trigger's worth of new tokens.
    expect(after.compactions).toBeLessThanOrEqual(
      Math.ceil(before.compactions / 3),
    );
    expect(after.recentReadsSummarized).toBe(0);
    // Uncached tokens (summaries + cache misses) are what the user pays
    // most for: they must drop.
    expect(after.uncachedInputTokens + after.summarizerTokens).toBeLessThan(
      before.uncachedInputTokens + before.summarizerTokens,
    );
  });
});
