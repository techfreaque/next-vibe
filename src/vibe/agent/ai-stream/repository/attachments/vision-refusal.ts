/**
 * Vision refusal detection, shared by the gap-fill bridge and the
 * describe-image / describe-video tools.
 *
 * A vision model can decline in three ways, and none of them is a usable
 * description: the provider throws a moderation error (Gemini
 * PROHIBITED_CONTENT / SAFETY, OpenAI content_policy), the call "succeeds"
 * with finishReason "content-filter" and no text, or the model answers with
 * a short refusal sentence. A route that drops the media part makes the
 * model say it never got the file. Each one is logged and triggers the fallback
 * model instead of reaching the chat model as if it were the image.
 */

/**
 * Provider error messages that mean "blocked by moderation", not "broken".
 * data_inspection_failed: Alibaba (Qwen) input inspection, "Input video data
 * may contain inappropriate content." (prod 2026-11-27, retried once on the
 * same model before this pattern knew it).
 */
const MODERATION_ERROR_PATTERN =
  /PROHIBITED_CONTENT|\bSAFETY\b|blocked the request|content.?filter|content.?policy|moderation|data_inspection_failed|may contain inappropriate content/i;

/** Opening of a refusal reply ("I'm sorry, I can't describe this image"). */
const REFUSAL_REPLY_PATTERN =
  /^\s*(?:I(?:'|’)m sorry|I am sorry|Sorry,|I can(?:'|’)?not\b|I can(?:'|’)t\b|I(?:'|’)m (?:not able|unable)|I am (?:not able|unable)|I won(?:'|’)t\b|I will not\b|Unfortunately,? I (?:can|am|won))/i;

/**
 * A reply saying the image never arrived ("the image didn't reach me", "I
 * can't see any image"). A route that silently drops image parts answers
 * like this, often followed by a long description invented from the prompt
 * (prod 2026-11-30), so it is checked at the start of any length of reply.
 */
const MISSING_MEDIA_PATTERNS: readonly RegExp[] = [
  /\b(?:image|picture|photo|video|file|attachment)s?\b[^.!?\n]{0,40}\b(?:didn(?:'|’)t|did not|wasn(?:'|’)t|was not|hasn(?:'|’)t|has not|never|isn(?:'|’)t|is not)\b[^.!?\n]{0,20}\b(?:reach|c[ao]me through|arrived?|attached|provided|included|shared|uploaded|received|load|visible)/i,
  /\bI\s+(?:don(?:'|’)t|do not|cannot|can(?:'|’)t|am unable to|am not able to)\s+(?:see|view|access|receive|find)\s+(?:any|the|an?|your)\s+(?:image|picture|photo|video|attachment)/i,
  /\bno\s+(?:image|picture|photo|video|attachment)s?\b[^.!?\n]{0,30}\b(?:attached|provided|included|shared|uploaded|received|came through)/i,
];

/** How much of the reply's opening is checked for a missing-media notice. */
const MISSING_MEDIA_SCAN_LENGTH = 400;

/** Real descriptions are long; a refusal is a sentence or two. */
const REFUSAL_MAX_LENGTH = 600;

/** Stands in for the supplier's text when it paused the model for our account. */
export const MODEL_PAUSED_REASON =
  "the model is temporarily unavailable at its provider";

/** True when a thrown provider error is a moderation block. */
export function isModerationError(message: string): boolean {
  return MODERATION_ERROR_PATTERN.test(message);
}

/** Reasoning with no visible description is an incomplete provider result. */
export function isReasoningOnlyVisionOutput(
  reason: string,
  reasoningTokens: number | undefined,
  reasoningText: string | undefined,
): boolean {
  return (
    reason.startsWith("empty description") &&
    ((reasoningTokens ?? 0) > 0 || Boolean(reasoningText?.trim()))
  );
}

/**
 * Why a completed vision call is not a usable description, or null when it is.
 */
export function detectVisionRefusal(
  text: string,
  finishReason: string,
): string | null {
  if (finishReason === "content-filter") {
    return "blocked by provider content filter (finishReason=content-filter)";
  }
  const trimmed = text.trim();
  if (!trimmed) {
    return `empty description (finishReason=${finishReason})`;
  }
  if (
    trimmed.length < REFUSAL_MAX_LENGTH &&
    REFUSAL_REPLY_PATTERN.test(trimmed)
  ) {
    // The reply can quote the user's private prompt, while the reason is
    // persisted in error logs and the calling tool's result.
    return "model refused to describe the media";
  }
  const opening = trimmed.slice(0, MISSING_MEDIA_SCAN_LENGTH);
  if (MISSING_MEDIA_PATTERNS.some((pattern) => pattern.test(opening))) {
    // No reply text in the reason: past this point it would describe the
    // user's prompt, and the reason reaches logs and tool results.
    return "model did not receive the media (answered without seeing it)";
  }
  return null;
}
