/** Characters of a snapshot one message or one query carries. */
export const CAPABILITY_PIECE_CHARS = 256 * 1024;

/** The snapshot in order, never cut inside a character. */
export function* capabilityPieces(snapshot: string): Generator<string> {
  for (let start = 0; start < snapshot.length; ) {
    let end = Math.min(start + CAPABILITY_PIECE_CHARS, snapshot.length);
    const last = snapshot.charCodeAt(end - 1);
    if (end < snapshot.length && last >= 0xd800 && last <= 0xdbff) {
      end -= 1;
    }
    yield snapshot.slice(start, end);
    start = end;
  }
}
