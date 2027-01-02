import { expect, it } from "bun:test";

import {
  closeOpenReasoning,
  decodeReasoningText,
  encodeReasoningDelta,
  splitReasoning,
} from "./reasoning-content";

it("quotes typed reasoning before concatenating deltas and decodes once", () => {
  const chunks = ["before </Th", "InK> between <thi", "nk> &vibe-", "reasoning-lt;"];
  const raw = chunks.join("");
  const encoded = chunks.map(encodeReasoningDelta).join("");
  expect(encoded).toBe(encodeReasoningDelta(raw));
  expect(encoded).not.toContain("<");
  expect(decodeReasoningText(encoded)).toBe(raw);
});

it("preserves ordinary legacy reasoning and common Markdown entities", () => {
  const legacy = "Look at &lt;thead&gt; and a & b.";
  expect(decodeReasoningText(legacy)).toBe(legacy);
  expect(encodeReasoningDelta("Plain reasoning")).toBe("Plain reasoning");
});

it("closes only reasoning that is still open", () => {
  expect(closeOpenReasoning("<think>a")).toBe("<think>a</think>");
  expect(closeOpenReasoning("<think>a</think>b<think>c")).toBe(
    "<think>a</think>b<think>c</think>",
  );
  for (const done of ["", "answer", "<think>a</think>b"]) {
    expect(closeOpenReasoning(done)).toBe(done);
  }
});

it("gives a reader the answer and the reasoning apart, without escapes", () => {
  const thought = encodeReasoningDelta("a </think> b & c");
  expect(
    splitReasoning(
      `<think>${thought}</think>\n\nFirst.<think>more</think> Done.`,
    ),
  ).toEqual({
    answer: "First. Done.",
    reasoning: "a </think> b & c\n\nmore",
  });
  expect(splitReasoning("<think>cut while thinking")).toEqual({
    answer: "",
    reasoning: "cut while thinking",
  });
  expect(splitReasoning("Plain.")).toEqual({
    answer: "Plain.",
    reasoning: null,
  });
});
