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

/** Match Claude's effort across both routes, preserving caller overrides. */
export function claude55ReasoningFields(
  body: Readonly<Record<string, JSONValue | undefined>>,
): { reasoning_effort?: "medium" } {
  return body["reasoning_effort"] === undefined &&
    body["reasoning"] === undefined
    ? { reasoning_effort: "medium" }
    : {};
}
