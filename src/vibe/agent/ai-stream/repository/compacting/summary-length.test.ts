import type { ModelMessage } from "ai";
import { describe, expect, it } from "bun:test";

import {
  buildCompactingInstructions,
  COMPACTING_PRESERVATION_RULES,
  summaryWordLimit,
  withCompactingPreservationRules,
  withSummaryLengthLimit,
} from "./core";

const history: ModelMessage[] = [
  { role: "user", content: "hello" },
  { role: "assistant", content: "hi" },
  { role: "user", content: buildCompactingInstructions() },
];

describe("summary length limit", () => {
  it("tells the summarizer its word limit in the closing instruction", () => {
    const messages = withSummaryLengthLimit(history, 39_440);
    expect(messages).toHaveLength(3);
    expect(messages.slice(0, 2)).toEqual(history.slice(0, 2));
    const last = messages[2];
    expect(last?.role).toBe("user");
    expect(typeof last?.content === "string" && last.content).toContain(
      `at most ${String(summaryWordLimit(39_440))} words`,
    );
    expect(typeof last?.content === "string" && last.content).toContain(
      "Reasoning shares the output budget.",
    );
    // the input is not mutated
    expect(history[2]?.content).toBe(buildCompactingInstructions());
  });

  it("leaves the messages alone without a limit or a text instruction", () => {
    expect(withSummaryLengthLimit(history, undefined)).toBe(history);
    const tail: ModelMessage[] = [{ role: "assistant", content: "x" }];
    expect(withSummaryLengthLimit(tail, 1000)).toBe(tail);
  });

  it("keeps room for reasoning and a floor for tiny budgets", () => {
    expect(summaryWordLimit(16_384)).toBe(6144);
    expect(summaryWordLimit(100)).toBe(200);
  });

  it("stays within a tenth of the compaction trigger", () => {
    expect(summaryWordLimit(16_384, 20_000, 24_000)).toBe(1800);
    // At the 90K default the output limit decides, as before.
    expect(summaryWordLimit(16_384, 200_000, 90_000)).toBe(6144);
    expect(summaryWordLimit(16_384, 20_000, 1_000)).toBe(200);
  });

  it("targets a fifth of the history, not the reasoning floor of the output limit", () => {
    // prod KNoLCAKaF6_HUbRm: 15,025 input tokens under the 16,384 floor.
    expect(summaryWordLimit(16_384, 15_025)).toBe(2253);
    expect(summaryWordLimit(16_384, 200_000)).toBe(6144);
    expect(summaryWordLimit(16_384, 500)).toBe(200);
    const last = withSummaryLengthLimit(history, 16_384, 15_025).at(-1);
    expect(typeof last?.content === "string" && last.content).toContain(
      "at most 2253 words",
    );
  });
});

describe("compacting preservation rules", () => {
  it("sit before the closing ask as a system message, ask untouched", () => {
    const ask = { role: "user" as const, content: buildCompactingInstructions() };
    const out = withCompactingPreservationRules([
      { role: "user", content: "hi" },
      ask,
    ]);
    expect(out).toHaveLength(3);
    expect(out[1]).toEqual({
      role: "system",
      content: COMPACTING_PRESERVATION_RULES,
    });
    expect(out[2]).toBe(ask);
    expect(COMPACTING_PRESERVATION_RULES).toContain("Standing rules");
  });
});
