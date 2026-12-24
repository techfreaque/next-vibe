/**
 * A turn that ended (finishReason "stop", no tool call) on a sentence that
 * announces the model's own next action. T-226 (2026-12-24): GLM 5.3 Flash
 * planned the contact-form call in its reasoning, wrote "Ich schicke das
 * Ticket ab" and stopped: 236 output tokens (194 reasoning), no tool-call
 * tokens in the stream, so the provider never emitted the call and nothing
 * was dropped on our side. Prod 14 days: about 5% of GLM 5.3 stop turns
 * without a tool call end like this. The turn is paused with Continue so the
 * user sees why it stopped. German and English announcements only.
 */

const ANNOUNCEMENT =
  /\b(?:ich\s+(?:werde\s+)?(?:schicke|sende|rufe|starte|suche|lese|führe|erstelle|speichere|öffne|hole|prüfe|recherchiere|lade|schreibe|mache|rufe)|(?:i'll|i\s+will|i'm\s+going\s+to|let\s+me|now\s+i'll)\s+(?:now\s+)?(?:call|run|send|submit|check|read|search|fetch|create|open|write|save|look|start|try))\b/i;

/** The user-visible part: what follows the last closed reasoning block. */
function visibleText(content: string): string {
  const end = content.lastIndexOf("</think>");
  return (end === -1 ? content : content.slice(end + "</think>".length)).trim();
}

export function endsOnAnnouncedAction(content: string): boolean {
  const text = visibleText(content);
  if (text.length === 0) {
    return false;
  }
  const sentences = text
    .split(/(?<=[.!?:])\s+|\n+/)
    .map((sentence) => sentence.trim())
    .filter((sentence) => sentence.length > 0);
  const last = sentences[sentences.length - 1] ?? "";
  // A question hands the turn to the user: that is a valid ending.
  if (text.endsWith("?") || last.includes("?")) {
    return false;
  }
  return ANNOUNCEMENT.test(last);
}
