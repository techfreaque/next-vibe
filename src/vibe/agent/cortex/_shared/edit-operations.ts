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

/** Typographic quotes and dashes a model may write for their plain forms (and back). */
const TYPOGRAPHIC_CLASS: Readonly<Record<string, string>> = {
  "'": "['\u2018\u2019]",
  "\u2018": "['\u2018\u2019]",
  "\u2019": "['\u2018\u2019]",
  '"': '["\u201C\u201D]',
  "\u201C": '["\u201C\u201D]',
  "\u201D": '["\u201C\u201D]',
  "-": "[-\u2013\u2014]",
  "\u2013": "[-\u2013\u2014]",
  "\u2014": "[-\u2013\u2014]",
};

function escapeRegExp(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

const LINE_NUMBER_PREFIX = /^\s*\d+:\s?/;

/**
 * True when every non-empty line in `text` starts with a `12: ` line-number
 * prefix (e.g. copied verbatim from `closestLines` error output).
 */
export function hasLineNumberPrefixes(text: string): boolean {
  const nonEmpty = text.split("\n").filter((line) => line.trim().length > 0);
  return (
    nonEmpty.length > 0 &&
    nonEmpty.every((line) => LINE_NUMBER_PREFIX.test(line))
  );
}

function stripLineNumberPrefixes(text: string): string {
  return text
    .split("\n")
    .map((line) =>
      line.trim().length > 0 ? line.replace(LINE_NUMBER_PREFIX, "") : line,
    )
    .join("\n");
}

function buildTolerantPattern(trimmed: string): RegExp {
  const pattern = trimmed
    .split(/\s+/)
    .map((token) =>
      escapeRegExp(token)
        .replace(/\\\.\\\.\\\.|\u2026/g, "(?:\\.{3}|\u2026)")
        .replace(
          /['"\u2018\u2019\u201C\u201D\-\u2013\u2014]/g,
          (char) => TYPOGRAPHIC_CLASS[char] ?? char,
        ),
    )
    .join("\\s+");
  return new RegExp(pattern, "g");
}

function unescapeLiteralWhitespace(text: string): string {
  return text.replaceAll("\\n", "\n").replaceAll("\\t", "\t");
}

function hasDoubleEscapedWhitespace(content: string, find: string): boolean {
  return (
    !find.includes("\n") &&
    (find.includes("\\n") || find.includes("\\t")) &&
    !content.includes("\\n")
  );
}

function matchTolerant(content: string, candidate: string): RegExpMatchArray[] {
  const trimmed = candidate.trim();
  if (trimmed.length === 0) {
    return [];
  }
  return [...content.matchAll(buildTolerantPattern(trimmed))];
}

/**
 * Find-and-replace that also accepts the model's text when it differs from
 * the file only in whitespace (spaces, tabs, line endings, indentation),
 * typographic quotes/dashes/ellipsis, double-escaped `\n`/`\t` literals, or
 * `N: ` line-number prefixes copied from `closestLines`, and only when that
 * tolerant text occurs exactly once.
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
  let effectiveReplace = replace;
  let matches = matchTolerant(content, find);
  if (matches.length === 0 && hasLineNumberPrefixes(find)) {
    matches = matchTolerant(content, stripLineNumberPrefixes(find));
  }
  if (matches.length === 0 && hasDoubleEscapedWhitespace(content, find)) {
    const unescapedFind = unescapeLiteralWhitespace(find);
    matches = matchTolerant(content, unescapedFind);
    if (
      matches.length === 1 &&
      !replace.includes("\n") &&
      (replace.includes("\\n") || replace.includes("\\t"))
    ) {
      effectiveReplace = unescapeLiteralWhitespace(replace);
    }
  }
  const only = matches.length === 1 ? matches[0] : undefined;
  if (only?.index === undefined) {
    return { content, replacements: 0, tolerant: false };
  }
  return {
    content:
      content.slice(0, only.index) +
      effectiveReplace +
      content.slice(only.index + only[0].length),
    replacements: 1,
    tolerant: true,
  };
}

/**
 * Structural, content-free diagnostics explaining why `find` did not match
 * `content` (e.g. ambiguous tolerant match, copied preview `·`, or line-number
 * prefixes). Never includes file or query text.
 */
export function diagnoseFindMiss(
  content: string,
  find: string,
): {
  findChars: number;
  findLines: number;
  contentChars: number;
  contentLines: number;
  tolerantMatches: number;
  hasPreviewDot: boolean;
  hasLineNumberPrefix: boolean;
} {
  const hasPrefix = hasLineNumberPrefixes(find);
  let tolerantMatches = matchTolerant(content, find).length;
  if (tolerantMatches === 0 && hasPrefix) {
    tolerantMatches = matchTolerant(
      content,
      stripLineNumberPrefixes(find),
    ).length;
  }
  if (tolerantMatches === 0 && hasDoubleEscapedWhitespace(content, find)) {
    tolerantMatches = matchTolerant(
      content,
      unescapeLiteralWhitespace(find),
    ).length;
  }
  return {
    findChars: find.length,
    findLines: find.length === 0 ? 0 : find.split("\n").length,
    contentChars: content.length,
    contentLines: content.length === 0 ? 0 : content.split("\n").length,
    tolerantMatches,
    hasPreviewDot: find.includes("\u00B7"),
    hasLineNumberPrefix: hasPrefix,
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
): {
  startLine: number;
  endLine: number;
  text: string;
  truncated?: true;
} | null {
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
  const excerpt = lines.slice(best, end);
  const maxLineChars = 300;
  return {
    startLine: best + 1,
    endLine: end,
    text: excerpt
      .map(
        (line, index) => `${best + index + 1}: ${line.slice(0, maxLineChars)}`,
      )
      .join("\n"),
    ...(excerpt.some((line) => line.length > maxLineChars) && {
      truncated: true,
    }),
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

export type AppliedEdit =
  | {
      kind: "edited";
      content: string;
      replacements: number;
      /** The text matched only after spaces and quotes were made equal. */
      tolerant: boolean;
      /** Set when the range ran past the end of the file. */
      lineCount?: number;
    }
  | { kind: "noMatch" }
  | { kind: "outOfBounds"; lineCount: number }
  | { kind: "noEdit" };

/**
 * One edit on `current`: find and replace, or a line range. The save and the
 * preview on the approval card both decide here what an edit does.
 */
export function applyEdit(
  current: string,
  {
    find,
    replace,
    startLine,
    endLine,
    newContent,
  }: {
    find?: string | undefined;
    replace?: string | undefined;
    startLine?: number | undefined;
    endLine?: number | undefined;
    newContent?: string | undefined;
  },
): AppliedEdit {
  if (find !== undefined && replace !== undefined) {
    const result = applyTolerantFindReplace(current, find, replace);
    return result.replacements === 0
      ? { kind: "noMatch" }
      : { kind: "edited", ...result };
  }
  if (
    startLine === undefined ||
    endLine === undefined ||
    newContent === undefined
  ) {
    return { kind: "noEdit" };
  }
  const lineCount = current.split("\n").length;
  if (startLine > lineCount + 1 || endLine < startLine) {
    return { kind: "outOfBounds", lineCount };
  }
  // Prod 2026-12-22 (52dx-64R6NEk4nt0, 9 occ): models replace to the end with
  // an endLine past the last line. startLine lineCount + 1 appends.
  const lastLine = Math.min(endLine, lineCount);
  return {
    kind: "edited",
    content: applyLineReplace(current, startLine, lastLine, newContent),
    replacements: 1,
    tolerant: false,
    ...(lastLine !== endLine && { lineCount }),
  };
}
