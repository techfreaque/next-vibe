/**
 * The answer text of a response is its own reasoning repeated verbatim.
 * T-237 (2026-12-25/26, glm-5.3-flash-uncensored on Venice, ~0.3% of its
 * turns): the stored message was `<think>X</think>X` with X the model's
 * English plan, finish "stop", no tool call. The stream processor sees both
 * wire fields (`delta.reasoning_content` and `delta.content`), so it is the
 * one place that can tell a provider duplicate from a genuine answer, and it
 * must not show the plan as the reply.
 */

/** Shortest reasoning that can count as an echoed plan. */
const MIN_ECHO_CHARS = 40;

function normalize(text: string): string {
  return text.replaceAll(/\s+/g, " ").trim();
}

/**
 * - "echo": content equals the reasoning (whitespace-insensitive).
 * - "prefix": content so far is the start of the reasoning; it may still
 *   become an echo, so it is held back.
 * - "none": an ordinary answer.
 */
export function reasoningEchoRelation(
  content: string,
  reasoning: string,
): "none" | "prefix" | "echo" {
  const plan = normalize(reasoning);
  const text = normalize(content);
  if (plan.length < MIN_ECHO_CHARS || text.length === 0) {
    return "none";
  }
  if (text === plan) {
    return "echo";
  }
  return plan.startsWith(text) ? "prefix" : "none";
}
