import "server-only";

/**
 * Shared edit operations for Cortex file editing.
 * Used by both DB-backed files and virtual mount files.
 */

interface Match {
  index: number;
  length: number;
}

export type FindReplaceResult =
  | {
      kind: "edited";
      content: string;
      replacements: number;
      /** Matched only after whitespace, quotes or escapes were evened out. */
      tolerant: boolean;
    }
  | { kind: "missing" }
  /** The text is there more than once: each place with the lines around it. */
  | { kind: "many"; count: number; places: string[] };

/** Places shown when a text is there more than once. */
const MAX_PLACES = 5;
const MAX_PLACE_LINE = 200;

function matchExact(content: string, find: string): Match[] {
  const matches: Match[] = [];
  if (find.length === 0) {
    return matches;
  }
  for (
    let index = content.indexOf(find);
    index !== -1;
    index = content.indexOf(find, index + find.length)
  ) {
    matches.push({ index, length: find.length });
  }
  return matches;
}

/** The lines of a match with the line before and after it. */
function placeOf(content: string, { index, length }: Match): string {
  const lines = content.split("\n");
  const first = content.slice(0, index).split("\n").length - 1;
  const last = content.slice(0, index + length).split("\n").length - 1;
  return lines
    .slice(Math.max(0, first - 1), last + 2)
    .map((line) => line.slice(0, MAX_PLACE_LINE))
    .join("\n");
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

function matchTolerant(content: string, candidate: string): Match[] {
  const trimmed = candidate.trim();
  if (trimmed.length === 0) {
    return [];
  }
  return [...content.matchAll(buildTolerantPattern(trimmed))].map((match) => ({
    index: match.index,
    length: match[0].length,
  }));
}

/**
 * Replace the one place where `find` stands. A text that is there more than
 * once changes nothing and answers with the places, unless `replaceAll` asks
 * for every one of them.
 *
 * The model's text also counts when it differs from the file only in
 * whitespace (spaces, tabs, line endings, indentation), typographic
 * quotes/dashes/ellipsis, double-escaped `\n`/`\t` literals, or `N: ` line
 * numbers copied along.
 */
export function findReplace(
  content: string,
  find: string,
  replace: string,
  replaceAll: boolean,
): FindReplaceResult {
  const exact = matchExact(content, find);
  let matches = exact;
  let text = replace;
  if (matches.length === 0) {
    matches = matchTolerant(content, find);
  }
  if (matches.length === 0 && hasLineNumberPrefixes(find)) {
    matches = matchTolerant(content, stripLineNumberPrefixes(find));
  }
  if (matches.length === 0 && hasDoubleEscapedWhitespace(content, find)) {
    matches = matchTolerant(content, unescapeLiteralWhitespace(find));
    if (
      !replace.includes("\n") &&
      (replace.includes("\\n") || replace.includes("\\t"))
    ) {
      text = unescapeLiteralWhitespace(replace);
    }
  }
  if (matches.length === 0) {
    return { kind: "missing" };
  }
  if (matches.length > 1 && !replaceAll) {
    return {
      kind: "many",
      count: matches.length,
      places: matches
        .slice(0, MAX_PLACES)
        .map((match) => placeOf(content, match)),
    };
  }
  let edited = "";
  let rest = 0;
  for (const { index, length } of matches) {
    edited += content.slice(rest, index) + text;
    rest = index + length;
  }
  return {
    kind: "edited",
    content: edited + content.slice(rest),
    replacements: matches.length,
    tolerant: exact.length === 0,
  };
}

/**
 * Structural, content-free diagnostics explaining why `find` did not match
 * `content` (e.g. a copied preview `·` or line-number prefixes). Never includes file or query text.
 */
export function diagnoseFindMiss(
  content: string,
  find: string,
): {
  findChars: number;
  findLines: number;
  contentChars: number;
  contentLines: number;
  hasPreviewDot: boolean;
  hasLineNumberPrefix: boolean;
} {
  return {
    findChars: find.length,
    findLines: find.length === 0 ? 0 : find.split("\n").length,
    contentChars: content.length,
    contentLines: content.length === 0 ? 0 : content.split("\n").length,
    hasPreviewDot: find.includes("\u00B7"),
    hasLineNumberPrefix: hasLineNumberPrefixes(find),
  };
}

/**
 * The lines of `content` closest to `find`, as they stand in the file, for a
 * "text not found" answer: the model's next call copies the real text
 * instead of guessing again. null when no line shares a word with `find`.
 */
export function closestLines(
  content: string,
  find: string,
  maxLines = 6,
): {
  text: string;
  /** A line is too long to show whole, so its text cannot be copied. */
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
  const excerpt = lines.slice(best, best + window);
  const maxLineChars = 300;
  return {
    text: excerpt.map((line) => line.slice(0, maxLineChars)).join("\n"),
    ...(excerpt.some((line) => line.length > maxLineChars) && {
      truncated: true,
    }),
  };
}
