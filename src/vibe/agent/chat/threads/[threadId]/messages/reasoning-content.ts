import { stripThinkTags } from "../../../../media/text-to-speech/content-processing";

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

/**
 * An answer cut off while the model was still thinking ends inside its
 * reasoning. Without the closing tag every reader takes it for running.
 */
export function closeOpenReasoning(content: string): string {
  return content.lastIndexOf("<think>") > content.lastIndexOf("</think>")
    ? `${content}</think>`
    : content;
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

/**
 * A stored message as a model or a script reads it: the answer without the
 * envelope, and the reasoning beside it in plain characters.
 */
export function splitReasoning(content: string): {
  answer: string;
  reasoning: string | null;
} {
  const reasoning = [...content.matchAll(/<think>([\s\S]*?)(?:<\/think>|$)/gi)]
    .map((section) => displayReasoningText(section[1] ?? ""))
    .filter(Boolean)
    .join("\n\n");
  return { answer: stripThinkTags(content), reasoning: reasoning || null };
}
