import type { JSONValue } from "./openai-compatible-provider";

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
 * Keep medium effort on full-budget requests. Under a small output cap,
 * NanoGPT Sonnet spent 18,532 of 18,950 tokens reasoning and returned no
 * answer (Dec 25 UTC). Both NanoGPT Claude 5.5 routes share this setting.
 */
export function claude55ReasoningFields(
  body: Readonly<Record<string, JSONValue | undefined>>,
): { reasoning_effort?: "low" | "medium" } {
  if (
    body["reasoning_effort"] !== undefined ||
    body["reasoning"] !== undefined
  ) {
    return {};
  }
  const model = body["model"];
  const maxTokens = body["max_tokens"];
  const tightNanoGptBudget =
    typeof model === "string" &&
    isNanoGptClaude55(model) &&
    typeof maxTokens === "number" &&
    maxTokens <= 20_000;
  return { reasoning_effort: tightNanoGptBudget ? "low" : "medium" };
}
