import { expect, it } from "bun:test";

import { decodeReasoningText, encodeReasoningDelta } from "./reasoning-content";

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
