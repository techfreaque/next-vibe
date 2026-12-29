/**
 * Chat carries typed reasoning in the legacy <think> envelope. Quote payload
 * characters before appending each delta so even a split delimiter is data.
 * The chat-specific escapes stay distinct from Markdown/HTML entities.
 */
export function encodeReasoningDelta(text: string): string {
  return text.replaceAll(/[&<]/g, (character) =>
    character === "<" ? "&vibe-reasoning-lt;" : "&vibe-reasoning-amp;",
  );
}

/** Call only on the payload of an already separated reasoning block. */
export function decodeReasoningText(text: string): string {
  return text.replaceAll(/&vibe-reasoning-(lt|amp);/g, (escape) =>
    escape === "&vibe-reasoning-lt;" ? "<" : "&",
  );
}

/** Strip nested legacy markers before decoding literal markers in new payloads. */
export function displayReasoningText(text: string): string {
  return decodeReasoningText(text.replaceAll(/<\/?think>/gi, "").trim());
}
