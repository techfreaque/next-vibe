/**
 * NanoGPT's end-user header, accepted on chat, image, video, speech and
 * transcription routes. With it NanoGPT can put a safety hold on one customer;
 * without it the hold is on our whole account
 * (docs.nano-gpt.com/authentication, "End-user IDs for resellers").
 */
export function nanoGptEndUserHeader(
  /** The hash of `withEndUserIdentifier`, never a raw id. */
  endUserId: string | undefined,
): Record<string, string> {
  return endUserId ? { "X-End-User-Id": endUserId } : {};
}
