import { describe, expect, it } from "bun:test";

import { claude55ReasoningFields } from "./claude-55-reasoning";

describe("Claude 5.5 reasoning effort", () => {
  it.each(["anthropic/claude-sonnet-5.5", "anthropic/claude-opus-5.5"])(
    "leaves more room for the answer on capped NanoGPT requests for %s",
    (model) => {
      expect(claude55ReasoningFields({ model, max_tokens: 18_950 })).toEqual({
        reasoning_effort: "low",
      });
      expect(claude55ReasoningFields({ model, max_tokens: 128_000 })).toEqual({
        reasoning_effort: "medium",
      });
      expect(
        claude55ReasoningFields({
          model,
          max_tokens: 18_950,
          reasoning_effort: "high",
        }),
      ).toEqual({});
      expect(
        claude55ReasoningFields({
          model,
          max_tokens: 18_950,
          reasoning: { effort: "high" },
        }),
      ).toEqual({});
    },
  );

  it("keeps the Venice default when a request has no explicit effort", () => {
    expect(
      claude55ReasoningFields({
        model: "claude-sonnet-5-5",
        max_tokens: 18_950,
      }),
    ).toEqual({ reasoning_effort: "medium" });
  });
});
