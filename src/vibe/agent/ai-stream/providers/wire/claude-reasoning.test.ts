import { describe, expect, it } from "bun:test";

import {
  claudeReasoningFields,
  isNanoGptReasoningClaude,
  isVeniceReasoningClaude,
} from "./claude-reasoning";

describe("Claude 5.5 and 5.6 reasoning effort", () => {
  it.each(["anthropic/claude-sonnet-5.5", "anthropic/claude-opus-5.6", "claude-sonnet-5-6", "claude-opus-5-5"])(
    "leaves more room for the answer on capped requests for %s",
    (model) => {
      expect(claudeReasoningFields({ model, max_tokens: 18_950 })).toEqual({
        reasoning_effort: "low",
      });
      expect(claudeReasoningFields({ model, max_tokens: 128_000 })).toEqual({
        reasoning_effort: "medium",
      });
      expect(
        claudeReasoningFields({
          model,
          max_tokens: 18_950,
          reasoning_effort: "high",
        }),
      ).toEqual({});
      expect(
        claudeReasoningFields({
          model,
          max_tokens: 18_950,
          reasoning: { effort: "high" },
        }),
      ).toEqual({});
    },
  );

  it("applies to Opus and Sonnet 5.5 and 5.6 only", () => {
    expect(isVeniceReasoningClaude("claude-opus-5-6")).toBe(true);
    expect(isVeniceReasoningClaude("claude-opus-5")).toBe(false);
    expect(isNanoGptReasoningClaude("anthropic/claude-sonnet-5.6")).toBe(true);
    expect(isNanoGptReasoningClaude("anthropic/claude-haiku-5.5")).toBe(false);
  });
});
