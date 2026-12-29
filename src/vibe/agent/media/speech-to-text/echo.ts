/**
 * Speaker echo guard for voice turns.
 *
 * A voice turn recorded while the assistant's reply played through the
 * speakers can come back as a transcript of that reply. Atlas thread 2f316757
 * (2026-12-09): the read-aloud of "Oh, nice - what were you two talking
 * about?" was sent as the user's next turn. Such a transcript is not the
 * user speaking and must not start a new turn.
 */

/** Shortest transcript (in words) the guard judges: "yes, okay" stays. */
const MIN_ECHO_WORDS = 3;
/** Share of the transcript's words that must come from the reply. */
const ECHO_WORD_SHARE = 0.75;

function words(text: string): string[] {
  return text
    .toLocaleLowerCase()
    .normalize("NFKD")
    .replaceAll(/\p{M}/gu, "")
    .split(/[^\p{L}\p{N}']+/u)
    .filter(Boolean);
}

/**
 * Whether the transcript is (mostly) the reply that was just spoken: at least
 * 75% of its words (a spoken tool label in front still counts), in order, appear in that reply.
 */
export function isEchoOfReply(transcript: string, replyText: string): boolean {
  const heard = words(transcript);
  if (heard.length < MIN_ECHO_WORDS) {
    return false;
  }
  const spoken = words(replyText);
  if (spoken.length === 0) {
    return false;
  }
  // Longest common subsequence: word order matters, so a user answer that
  // reuses a few of the reply's words is not mistaken for the reply.
  let previous = Array.from({ length: spoken.length + 1 }, () => 0);
  for (const word of heard) {
    const current = Array.from({ length: spoken.length + 1 }, () => 0);
    for (let j = 1; j <= spoken.length; j++) {
      current[j] =
        word === spoken[j - 1]
          ? (previous[j - 1] ?? 0) + 1
          : Math.max(previous[j] ?? 0, current[j - 1] ?? 0);
    }
    previous = current;
  }
  return (previous[spoken.length] ?? 0) / heard.length >= ECHO_WORD_SHARE;
}
