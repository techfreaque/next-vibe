import "server-only";

/**
 * Shared edit operations for Cortex file editing.
 * Used by both DB-backed files and virtual mount files.
 */

/**
 * Apply find-and-replace on content string.
 * Replaces ALL occurrences of `find` with `replace`.
 */
export function applyFindReplace(
  content: string,
  find: string,
  replace: string,
): { content: string; replacements: number } {
  const parts = content.split(find);
  const replacements = parts.length - 1;
  return {
    content: parts.join(replace),
    replacements,
  };
}

/** Typographic quotes a model may write for their plain forms (and back). */
const QUOTE_CLASS: Readonly<Record<string, string>> = {
  "'": "['\u2018\u2019]",
  "\u2018": "['\u2018\u2019]",
  "\u2019": "['\u2018\u2019]",
  '"': '["\u201C\u201D]',
  "\u201C": '["\u201C\u201D]',
  "\u201D": '["\u201C\u201D]',
};

function escapeRegExp(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/**
 * Find-and-replace that also accepts the model's text when it differs from
 * the file only in whitespace (spaces, tabs, line endings, indentation) or
 * typographic quotes, and only when that tolerant text occurs exactly once.
 * Prod 2026-12-19: 3 of 27 "Text not found" cortex-edit calls matched the
 * file once whitespace was normalized. Exact matches keep replace-all.
 */
export function applyTolerantFindReplace(
  content: string,
  find: string,
  replace: string,
): { content: string; replacements: number; tolerant: boolean } {
  const exact = applyFindReplace(content, find, replace);
  if (exact.replacements > 0) {
    return { ...exact, tolerant: false };
  }
  const trimmed = find.trim();
  if (trimmed.length === 0) {
    return { content, replacements: 0, tolerant: false };
  }
  const pattern = trimmed
    .split(/\s+/)
    .map((token) =>
      escapeRegExp(token).replace(
        /['"\u2018\u2019\u201C\u201D]/g,
        (char) => QUOTE_CLASS[char] ?? char,
      ),
    )
    .join("\\s+");
  const matches = [...content.matchAll(new RegExp(pattern, "g"))];
  const only = matches.length === 1 ? matches[0] : undefined;
  if (only?.index === undefined) {
    return { content, replacements: 0, tolerant: false };
  }
  return {
    content:
      content.slice(0, only.index) +
      replace +
      content.slice(only.index + only[0].length),
    replacements: 1,
    tolerant: true,
  };
}

/**
 * The lines of `content` closest to `find`, with 1-based line numbers, for a
 * "text not found" answer: the model's next call copies the real text
 * instead of guessing again. null when no line shares a word with `find`.
 */
export function closestLines(
  content: string,
  find: string,
  maxLines = 6,
): { startLine: number; endLine: number; text: string } | null {
  const words = new Set(
    find
      .toLowerCase()
      .split(/[^\p{L}\p{N}]+/u)
      .filter((word) => word.length > 2),
  );
  if (words.size === 0) {
    return null;
  }
  const lines = content.split("\n");
  const window = Math.max(1, Math.min(maxLines, find.split("\n").length));
  const lineScore = lines.map(
    (line) =>
      line
        .toLowerCase()
        .split(/[^\p{L}\p{N}]+/u)
        .filter((word) => words.has(word)).length,
  );
  let best = -1;
  let bestScore = 0;
  for (let start = 0; start + window <= lines.length; start++) {
    let score = 0;
    for (let offset = 0; offset < window; offset++) {
      score += lineScore[start + offset] ?? 0;
    }
    if (score > bestScore) {
      bestScore = score;
      best = start;
    }
  }
  if (best < 0) {
    return null;
  }
  const end = Math.min(lines.length, best + window);
  return {
    startLine: best + 1,
    endLine: end,
    text: lines
      .slice(best, end)
      .map((line, index) => `${best + index + 1}: ${line.slice(0, 300)}`)
      .join("\n"),
  };
}

/**
 * Replace a range of lines (1-indexed, inclusive) with new content.
 * Returns the modified content string.
 */
export function applyLineReplace(
  content: string,
  startLine: number,
  endLine: number,
  newContent: string,
): string {
  const lines = content.split("\n");
  const before = lines.slice(0, startLine - 1);
  const after = lines.slice(endLine);
  return [...before, newContent, ...after].join("\n");
}
