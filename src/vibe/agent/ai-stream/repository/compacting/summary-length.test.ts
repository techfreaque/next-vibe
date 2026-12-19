import type { ModelMessage } from "ai";
import { describe, expect, it } from "bun:test";

import {
  buildCompactingInstructions,
  summaryWordLimit,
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
      "39440 tokens",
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
});
