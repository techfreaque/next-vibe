import { describe, expect, it } from "bun:test";
import type { ModelMessage } from "ai";

import { estimateModelMessageTokens } from "../billing/token-estimator";
import {
  KEEP_FULL_STEPS,
  SHRINK_EXCERPT_CHARS,
  shrinkConsumedToolResults,
} from "./old-tool-result-shrink";
import {
  noteRepeatedToolResults,
  REPEATED_TOOL_RESULT_NOTE,
} from "./repeated-tool-result";

const PAGE_CHARS = 40_000;

function page(n: number): string {
  return `PAGE-${n} ${"lorem ipsum dolor sit amet ".repeat(Math.ceil(PAGE_CHARS / 27))}`.slice(
    0,
    PAGE_CHARS,
  );
}

/** Prompt of step `steps` of a research turn: user ask + (call, result) per earlier step. */
function promptAtStep(steps: number, toolName = "fetch-url-content"): ModelMessage[] {
  const messages: ModelMessage[] = [
    { role: "user", content: "Research X and answer." },
  ];
  for (let i = 0; i < steps; i += 1) {
    messages.push({
      role: "assistant",
      content: [
        { type: "text", text: `Step ${i}: reading a source.` },
        {
          type: "tool-call",
          toolCallId: `c${i}`,
          toolName: "execute-tool",
          input: { toolName, input: { url: `https://example.com/${i}` } },
        },
      ],
    });
    messages.push({
      role: "tool",
      content: [
        {
          type: "tool-result",
          toolCallId: `c${i}`,
          toolName: "execute-tool",
          output: { type: "text", value: page(i) },
        },
      ],
    });
  }
  return messages;
}

function tokens(messages: ModelMessage[]): number {
  return estimateModelMessageTokens(messages);
}

function resultText(message: ModelMessage): string {
  if (message.role !== "tool") {
    throw new Error("not a tool message");
  }
  const part = message.content[0];
  if (!part || part.type !== "tool-result" || part.output.type !== "text") {
    throw new Error("not a text result");
  }
  return part.output.value;
}

describe("shrinkConsumedToolResults", () => {
  it("keeps the newest steps verbatim and shortens older bulky results", () => {
    const prompt = promptAtStep(6);
    const { messages, stats } = shrinkConsumedToolResults(prompt);
    const toolMessages = messages.filter((m) => m.role === "tool");
    expect(stats.shrunkResults).toBe(6 - KEEP_FULL_STEPS);
    for (const [i, message] of toolMessages.entries()) {
      const text = resultText(message);
      if (i < 6 - KEEP_FULL_STEPS) {
        expect(text.startsWith(`PAGE-${i}`)).toBe(true);
        expect(text.length).toBeLessThan(SHRINK_EXCERPT_CHARS + 700);
        expect(text).toContain("call the tool again with the same arguments");
        expect(text).toContain("https://example.com/" + i);
      } else {
        expect(text).toBe(page(i));
      }
    }
  });

  it("is deterministic, idempotent and never mutates its input", () => {
    const prompt = promptAtStep(5);
    const before = JSON.stringify(prompt);
    const once = shrinkConsumedToolResults(prompt).messages;
    const again = shrinkConsumedToolResults(prompt).messages;
    expect(JSON.stringify(once)).toBe(JSON.stringify(again));
    expect(JSON.stringify(prompt)).toBe(before);
    const twice = shrinkConsumedToolResults(once);
    expect(twice.stats.shrunkResults).toBe(0);
    expect(twice.messages).toBe(once);
  });

  it("keeps a shortened result byte-identical in later steps (prompt-cache prefix)", () => {
    const at6 = shrinkConsumedToolResults(promptAtStep(6)).messages;
    const at9 = shrinkConsumedToolResults(promptAtStep(9)).messages;
    // Everything up to the first still-full result of step 6 is the same prefix.
    const stable = 2 * (6 - KEEP_FULL_STEPS) + 1;
    expect(JSON.stringify(at9.slice(0, stable))).toBe(
      JSON.stringify(at6.slice(0, stable)),
    );
  });

  it("the next turn's history carries the text the last step sent (one message per result)", () => {
    // Two calls per step: one tool message live, two in the stored history.
    const step = (n: number, merged: boolean): ModelMessage[] => {
      const results = [0, 1].map((k) => ({
        type: "tool-result" as const,
        toolCallId: `s${n}-${k}`,
        toolName: "fetch-url",
        output: { type: "text" as const, value: page(n) },
      }));
      return [
        {
          role: "assistant",
          content: results.map((r) => ({
            type: "tool-call" as const,
            toolCallId: r.toolCallId,
            toolName: r.toolName,
            input: { url: `https://example.com/${r.toolCallId}` },
          })),
        },
        ...(merged
          ? [{ role: "tool" as const, content: results }]
          : results.map((r) => ({ role: "tool" as const, content: [r] }))),
      ];
    };
    const sent = (merged: boolean): string[] =>
      shrinkConsumedToolResults(
        [0, 1, 2, 3].flatMap((n) => step(n, merged)),
      ).messages.flatMap((m) =>
        m.role === "tool"
          ? m.content.map((p) => JSON.stringify(p.type === "tool-result" && p.output))
          : [],
      );
    expect(sent(false)).toEqual(sent(true));
    expect(sent(false).filter((t) => t.length > PAGE_CHARS)).toHaveLength(4);
  });

  it("still names a repeated call whose earlier result the history shortened", () => {
    const history = shrinkConsumedToolResults(promptAtStep(4)).messages;
    const repeat = promptAtStep(1).slice(1);
    const noted = noteRepeatedToolResults([...history, ...repeat]);
    expect(resultText(noted.at(-1)!)).toBe(
      `${page(0)}${REPEATED_TOOL_RESULT_NOTE}`,
    );
  });

  it("leaves small results, non-lookup tools and short turns alone", () => {
    const short = promptAtStep(KEEP_FULL_STEPS);
    expect(shrinkConsumedToolResults(short).messages).toBe(short);
    const other = promptAtStep(6, "cortex-read");
    expect(shrinkConsumedToolResults(other).stats.shrunkResults).toBe(0);
    const small = promptAtStep(6);
    const smallMsgs = shrinkConsumedToolResults(small, { minChars: 1_000_000 });
    expect(smallMsgs.stats.shrunkResults).toBe(0);
  });

  it("synthetic 10-step research loop: input tokens per step stay bounded", () => {
    const rows: Array<{ step: number; before: number; after: number }> = [];
    for (let step = 1; step <= 10; step += 1) {
      const prompt = promptAtStep(step);
      rows.push({
        step,
        before: tokens(prompt),
        after: tokens(shrinkConsumedToolResults(prompt).messages),
      });
    }
    const pageTokens = tokens(promptAtStep(1)) - tokens(promptAtStep(0));
    const sumBefore = rows.reduce((n, r) => n + r.before, 0);
    const sumAfter = rows.reduce((n, r) => n + r.after, 0);
    // eslint-disable-next-line no-console
    console.log(
      `10-step loop, input tokens per step before: ${rows.map((r) => r.before).join(",")}`,
    );
    // eslint-disable-next-line no-console
    console.log(
      `10-step loop, input tokens per step after: ${rows.map((r) => r.after).join(",")} | total ${sumBefore} -> ${sumAfter}`,
    );
    for (const row of rows) {
      // Bounded: newest KEEP_FULL_STEPS pages in full + a small excerpt per older step.
      expect(row.after).toBeLessThanOrEqual(
        (KEEP_FULL_STEPS + 1) * pageTokens + row.step * 600,
      );
    }
    // Growth per step after the window is the excerpt, not a page.
    expect(rows[9]!.after - rows[8]!.after).toBeLessThan(pageTokens / 4);
    expect(sumAfter).toBeLessThan(sumBefore * 0.45);
  });
});
