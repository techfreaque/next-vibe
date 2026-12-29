import type { JSONValue } from "ai";

export function isVeniceClaude55(model: string): boolean {
  return model === "claude-sonnet-5-5" || model === "claude-opus-5-5";
}

export function isNanoGptClaude55(model: string): boolean {
  return (
    model === "anthropic/claude-sonnet-5.5" ||
    model === "anthropic/claude-opus-5.5"
  );
}

/**
 * Medium effort on full-budget requests, low under a small output cap:
 * NanoGPT Sonnet spent 18,532 of 18,950 tokens reasoning and returned no
 * answer (Dec 25 UTC). Both Claude 5.5 models share this on every route.
 */
export function claude55Effort(
  maxOutputTokens: number | undefined,
): "low" | "medium" {
  return maxOutputTokens !== undefined && maxOutputTokens <= 20_000
    ? "low"
    : "medium";
}

/** The same effort for requests that did not come from the chat loop. */
export function claude55ReasoningFields(
  body: Readonly<Record<string, JSONValue | undefined>>,
): { reasoning_effort?: "low" | "medium" } {
  if (
    body["reasoning_effort"] !== undefined ||
    body["reasoning"] !== undefined
  ) {
    return {};
  }
  const maxTokens = body["max_tokens"];
  return {
    reasoning_effort: claude55Effort(
      typeof maxTokens === "number" ? maxTokens : undefined,
    ),
  };
}
