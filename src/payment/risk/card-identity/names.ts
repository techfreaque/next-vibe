import { transliterate } from "transliteration";

import {
  cardholderNameScripts,
  cardholderTokenKeys,
  normalizeCardholderNameTokens,
  splitCardholderTokenKeys,
} from "./name-tokens";

function isSubset(left: readonly string[], right: readonly string[]): boolean {
  return left.every((token) => right.includes(token));
}

/** In-memory cardholder name evidence from a payment attempt (rawName is never persisted). */
export interface CardholderNameEvidence {
  rawName?: string | null;
  tokens?: readonly string[];
  key?: string | null;
}

/** Damerau-Levenshtein distance between two lowercase ASCII/Unicode tokens (early exits > 2). */
function editDistanceUpTo2(a: string, b: string): number {
  const m = a.length;
  const n = b.length;
  if (Math.abs(m - n) > 2) {
    return 3;
  }
  const dp: number[][] = Array.from({ length: m + 1 }, () =>
    Array.from({ length: n + 1 }, () => 0),
  );
  for (let i = 0; i <= m; i++) {
    const row = dp[i];
    if (row) {
      row[0] = i;
    }
  }
  for (let j = 0; j <= n; j++) {
    const row = dp[0];
    if (row) {
      row[j] = j;
    }
  }
  for (let i = 1; i <= m; i++) {
    const row = dp[i];
    const prevRow = dp[i - 1];
    const prevPrevRow = dp[i - 2];
    if (!row || !prevRow) {
      continue;
    }
    for (let j = 1; j <= n; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      let best = Math.min(
        (prevRow[j] ?? 3) + 1,
        (row[j - 1] ?? 3) + 1,
        (prevRow[j - 1] ?? 3) + cost,
      );
      if (
        i > 1 &&
        j > 1 &&
        prevPrevRow &&
        a[i - 1] === b[j - 2] &&
        a[i - 2] === b[j - 1]
      ) {
        best = Math.min(best, (prevPrevRow[j - 2] ?? 3) + 1);
      }
      row[j] = best;
    }
  }
  return dp[m]?.[n] ?? 3;
}

function sameFirstChar(a: string, b: string): boolean {
  const first = a.slice(0, 1);
  return first.length > 0 && b.startsWith(first);
}

function consonantSkeleton(token: string): string {
  return token.replace(/[aeiouwy]/gu, "").replace(/(.)\1+/gu, "$1");
}

// A one-letter edit in a four-letter name is the weakest spelling match
// accepted. Initials require a separate matching full token.
export const CARDHOLDER_NAME_SIMILARITY_THRESHOLD = 0.75;

function tokenSimilarity(
  left: string,
  right: string,
  allowInitials: boolean,
  allowConsonantMatch: boolean,
): number {
  if (left === right) {
    return 1;
  }
  const shortLength = Math.min(left.length, right.length);
  const longLength = Math.max(left.length, right.length);
  const sameInitial = sameFirstChar(left, right);
  if (allowInitials && shortLength === 1 && sameInitial) {
    return CARDHOLDER_NAME_SIMILARITY_THRESHOLD;
  }
  if (shortLength >= 3 && (left.startsWith(right) || right.startsWith(left))) {
    return 0.8;
  }
  if (allowConsonantMatch) {
    // Arabic spelling may omit vowels. The Devanagari transliteration can
    // also place a vowel differently from the Latin spelling.
    const skeleton = consonantSkeleton(left);
    if (skeleton.length >= 2 && skeleton === consonantSkeleton(right)) {
      return 0.8;
    }
  }
  const distance = editDistanceUpTo2(left, right);
  const isSmallEdit =
    (distance === 1 && longLength >= 4 && (shortLength >= 4 || sameInitial)) ||
    (distance === 2 && shortLength >= 7 && sameInitial);
  return isSmallEdit ? 1 - distance / longLength : 0;
}

/** One-to-one token matching, so two initials cannot reuse one full name. */
function canMatchAllTokens(
  shorter: readonly string[],
  longer: readonly string[],
  allowInitials: boolean,
  allowConsonantMatch: boolean,
): boolean {
  const matches = new Map<number, number>();
  const assign = (source: number, visited: Set<number>): boolean => {
    const token = shorter[source];
    if (!token) {
      return false;
    }
    for (const [target, candidate] of longer.entries()) {
      if (
        visited.has(target) ||
        tokenSimilarity(token, candidate, allowInitials, allowConsonantMatch) <
          CARDHOLDER_NAME_SIMILARITY_THRESHOLD
      ) {
        continue;
      }
      visited.add(target);
      const previous = matches.get(target);
      if (previous === undefined || assign(previous, visited)) {
        matches.set(target, source);
        return true;
      }
    }
    return false;
  };
  for (const index of shorter.keys()) {
    if (!assign(index, new Set())) {
      return false;
    }
  }
  return true;
}

function areSameRawTokenLists(
  left: readonly string[],
  right: readonly string[],
  allowConsonantMatch: boolean,
): boolean {
  const [shorter, longer] =
    left.length <= right.length ? [left, right] : [right, left];
  if (canMatchAllTokens(shorter, longer, false, allowConsonantMatch)) {
    return true;
  }
  const hasSharedFullToken = shorter.some(
    (token) =>
      token.length > 1 &&
      longer.some(
        (candidate) =>
          candidate.length > 1 &&
          tokenSimilarity(token, candidate, false, allowConsonantMatch) >=
            CARDHOLDER_NAME_SIMILARITY_THRESHOLD,
      ),
  );
  return (
    hasSharedFullToken &&
    canMatchAllTokens(shorter, longer, true, allowConsonantMatch)
  );
}

interface NormalizedEntry {
  rawTokens: string[];
  tokenKeys: readonly string[];
  key: string | null;
  scripts: readonly string[];
}

function normalizeEntry(entry: CardholderNameEvidence): NormalizedEntry | null {
  const rawName = entry.rawName?.slice(0, 256);
  const original = normalizeCardholderNameTokens(rawName);
  // Preserve vowel marks through romanization. NFKD and accent folding
  // happen inside the normalizer after the script has been converted.
  const romanized = rawName ? transliterate(rawName) : "";
  const rawTokens = normalizeCardholderNameTokens(romanized);
  const { tokenKeys, scripts } = splitCardholderTokenKeys(
    entry.tokens && entry.tokens.length > 0
      ? entry.tokens
      : rawTokens.length > 0
        ? cardholderTokenKeys(rawName)
        : [],
  );
  const key = entry.key?.trim() ? entry.key : null;
  if (rawTokens.length === 0 && tokenKeys.length === 0 && key === null) {
    return null;
  }
  return {
    rawTokens,
    tokenKeys,
    key,
    scripts: original.length ? cardholderNameScripts(original) : scripts,
  };
}

function entriesMatch(
  left: NormalizedEntry,
  right: NormalizedEntry,
): boolean | null {
  const exact =
    left.tokenKeys.length > 0 &&
    right.tokenKeys.length > 0 &&
    (isSubset(left.tokenKeys, right.tokenKeys) ||
      isSubset(right.tokenKeys, left.tokenKeys));
  if (exact || (left.key !== null && left.key === right.key)) {
    return true;
  }
  const sameScripts =
    left.scripts.length > 0 &&
    !left.scripts.includes("other") &&
    left.scripts.length === right.scripts.length &&
    isSubset(left.scripts, right.scripts);
  if (left.rawTokens.length > 0 && right.rawTokens.length > 0) {
    const scripts = [...left.scripts, ...right.scripts];
    const allowConsonantMatch =
      !sameScripts &&
      scripts.some((script) => script === "Arabic" || script === "Devanagari");
    if (
      areSameRawTokenLists(left.rawTokens, right.rawTokens, allowConsonantMatch)
    ) {
      return true;
    }
    // A name in one of these scripts may have several valid romanizations.
    // Unknown cross-script pairs stay inconclusive outside the supported
    // comparisons, rather than producing an adverse identity signal.
    if (
      sameScripts ||
      scripts.every((script) =>
        ["Latin", "Cyrillic", "Greek", "Arabic", "Devanagari"].includes(script),
      )
    ) {
      return false;
    }
  }
  // Legacy token keys can prove an exact match but have no spelling
  // distance. Missing readable evidence cannot establish a second person.
  return null;
}

/**
 * True when two cardholder-name records can be explained as the same person
 * (case/accent/prefix/initial/minor spelling variant), false when unrelated,
 * null when the two records have no comparable representation.
 */
export function areSamePersonNames(
  left: CardholderNameEvidence,
  right: CardholderNameEvidence,
): boolean | null {
  const a = normalizeEntry(left);
  const b = normalizeEntry(right);
  if (!a || !b) {
    return null;
  }
  return entriesMatch(a, b);
}

/**
 * True when any two cardholder names in the set belong to unrelated people
 * (ignoring spelling, accent, honorific, initial and prefix variants of one person).
 */
export function hasMultipleUnrelatedCardholderNames(
  entries: Iterable<CardholderNameEvidence>,
): boolean {
  return countDistinctCardholders(entries) > 1;
}

/**
 * Number of distinct people behind a set of cardholder-name records: each
 * name that cannot be explained as a variant of an already counted person
 * starts a new one. Records without a comparable name are ignored.
 */
export function countDistinctCardholders(
  entries: Iterable<CardholderNameEvidence>,
): number {
  const normalized = [...entries]
    .flatMap((entry) => {
      const item = normalizeEntry(entry);
      return item ? [item] : [];
    })
    .toSorted(
      (left, right) =>
        Math.max(right.rawTokens.length, right.tokenKeys.length) -
        Math.max(left.rawTokens.length, left.tokenKeys.length),
    );
  const people: NormalizedEntry[][] = [];
  for (const item of normalized) {
    const comparable = people.find(
      (person) =>
        person.some((name) => entriesMatch(name, item) === true) &&
        person.every((name) => entriesMatch(name, item) !== false),
    );
    const person =
      comparable ??
      people.find((variants) =>
        variants.every((name) => entriesMatch(name, item) === null),
      );
    if (person) {
      person.push(item);
    } else {
      people.push([item]);
    }
  }
  return people.length;
}
