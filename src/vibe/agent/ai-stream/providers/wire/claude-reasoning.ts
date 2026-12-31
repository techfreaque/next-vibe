import type { JSONValue } from "ai";

/** Claude 5.5 and 5.6 always reason, so a request has to bound the effort. */
const REASONING_CLAUDE = /^claude-(?:opus|sonnet)-5[.-][56]$/;

export function isVeniceReasoningClaude(model: string): boolean {
  return REASONING_CLAUDE.test(model);
}

export function isNanoGptReasoningClaude(model: string): boolean {
  return (
    model.startsWith("anthropic/") &&
    REASONING_CLAUDE.test(model.slice("anthropic/".length))
  );
}

/**
 * Medium effort on full-budget requests, low under a small output cap:
 * NanoGPT Sonnet spent 18,532 of 18,950 tokens reasoning and returned no
 * answer (Dec 25 UTC). All of these models share this on every route.
 */
export function claudeReasoningEffort(
  maxOutputTokens: number | undefined,
): "low" | "medium" {
  return maxOutputTokens !== undefined && maxOutputTokens <= 20_000
    ? "low"
    : "medium";
}

/** The same effort for requests that did not come from the chat loop. */
export function claudeReasoningFields(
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
    reasoning_effort: claudeReasoningEffort(
      typeof maxTokens === "number" ? maxTokens : undefined,
    ),
  };
}
