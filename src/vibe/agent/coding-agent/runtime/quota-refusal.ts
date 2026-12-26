import type { NativeTurnStatus } from "./native-events";

/**
 * How the agent CLIs word a used-up subscription. They print it as the answer
 * and end the turn normally, so the exit state alone reads as "completed".
 * 2026-12-26: two Antigravity error passes "completed" with only this line.
 */
const REFUSAL_PATTERNS = [
  /^(?:individual |third-party )?quota reached\b/i,
  /^you[’']ve hit your (?:[\w-]+ )*limit\b/i,
  /^claude (?:ai |code )?usage limit reached\b/i,
  /^(?:5-hour|weekly|opus|sonnet) limit reached\b/i,
];
const WARNING_SIGN = /^⚠\uFE0F?\s*/;
const MAX_REFUSAL_CHARS = 400;

/**
 * The refusal an answer ends on, or undefined. The whole answer must be the
 * refusal; after other text only a line the CLI marked with its warning sign
 * counts, so a report that discusses quotas is still an answer.
 */
export function quotaRefusal(text: string): string | undefined {
  const whole = text.trim();
  const last = whole.slice(whole.lastIndexOf("\n") + 1).trim();
  const candidate = WARNING_SIGN.test(last) ? last : whole;
  const reason = candidate.replace(WARNING_SIGN, "");
  return reason.length <= MAX_REFUSAL_CHARS &&
    REFUSAL_PATTERNS.some((pattern) => pattern.test(reason))
    ? reason
    : undefined;
}

/**
 * The one rule for how a turn ended, shared by every provider: an answer that
 * is a quota refusal is a failed turn with that reason.
 */
export function settleTurn(
  status: NativeTurnStatus,
  answer: string,
  error?: string,
): { status: NativeTurnStatus; error?: string } {
  const refusal = status === "interrupted" ? undefined : quotaRefusal(answer);
  if (refusal) {
    return { status: "failed", error: refusal };
  }
  return error === undefined ? { status } : { status, error };
}
