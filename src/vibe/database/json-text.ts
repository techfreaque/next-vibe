/**
 * PostgreSQL jsonb refuses the escape `\u0000` ("unsupported Unicode escape
 * sequence", prod 2026-12-14: a chat message metadata update carried a NUL from
 * pasted spreadsheet text, the statement failed and the row kept stale data).
 * NUL has no meaning in the stored text, so it is dropped before the write.
 */

const NUL_ESCAPE = /\\(u0000|[\s\S])/g;

/**
 * Remove `\u0000` escapes from JSON text. Escapes are read pairwise, so an
 * escaped backslash followed by the letters "u0000" stays as it is.
 */
export function stripNulEscapes(json: string): string {
  return json.replaceAll(NUL_ESCAPE, (match: string, escaped: string) =>
    escaped === "u0000" ? "" : match,
  );
}
