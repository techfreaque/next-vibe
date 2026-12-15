import {
  cardholderNameScripts,
  cardholderTokenKeys,
  normalizeCardholderNameTokens,
  splitCardholderTokenKeys,
} from "./name-tokens";

function isSubset(left: readonly string[], right: readonly string[]): boolean {
  return left.every((token) => right.includes(token));
}

export function areDifferentCardholderNames(
  left: readonly string[],
  right: readonly string[],
): boolean {
  return areSamePersonNames({ tokens: left }, { tokens: right }) === false;
}

/** Shortened names attach to fuller names and cannot merge two distinct people. */
export function countCardholderNames(
  names: Iterable<readonly string[]>,
): number {
  const normalized = [...names].map((tokens) => ({ tokens }));
  return countDistinctCardholders(normalized);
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

function isTokenVariant(a: string, b: string, allowInitials: boolean): boolean {
  if (a === b) {
    return true;
  }
  const minLen = Math.min(a.length, b.length);
  const maxLen = Math.max(a.length, b.length);
  if (allowInitials && minLen === 1 && sameFirstChar(a, b)) {
    return true;
  }
  // Prefix variants of the same name (e.g. "alex" vs "alexander", "rob" vs "robert").
  if (minLen >= 3 && (a.startsWith(b) || b.startsWith(a))) {
    return true;
  }
  // Minor spelling / typo variants (e.g. "jon"/"john", "sara"/"sarah", "micheal"/"michael").
  const dist = editDistanceUpTo2(a, b);
  if (dist === 1 && maxLen >= 4 && (minLen >= 4 || sameFirstChar(a, b))) {
    return true;
  }
  return dist === 2 && minLen >= 7 && sameFirstChar(a, b);
}

function canMatchAllTokens(
  shorter: readonly string[],
  longer: readonly string[],
  allowInitials: boolean,
): boolean {
  const used = Array.from({ length: longer.length }, () => false);
  const dfs = (index: number): boolean => {
    if (index === shorter.length) {
      return true;
    }
    const token = shorter[index];
    if (!token) {
      return false;
    }
    for (let j = 0; j < longer.length; j++) {
      const candidate = longer[j];
      if (
        !used[j] &&
        candidate &&
        isTokenVariant(token, candidate, allowInitials)
      ) {
        used[j] = true;
        if (dfs(index + 1)) {
          return true;
        }
        used[j] = false;
      }
    }
    return false;
  };
  return dfs(0);
}

function areSameRawTokenLists(
  left: readonly string[],
  right: readonly string[],
): boolean {
  if (left.length === 0 || right.length === 0) {
    return false;
  }
  const [shorter, longer] =
    left.length <= right.length ? [left, right] : [right, left];
  if (canMatchAllTokens(shorter, longer, false)) {
    return true;
  }
  // Allow single-character initials (e.g. "J. Smith" vs "John Smith") only when
  // at least one multi-character token also matches between the two names.
  const hasSharedMultiChar = shorter.some(
    (a) =>
      a.length >= 2 &&
      longer.some((b) => b.length >= 2 && isTokenVariant(a, b, false)),
  );
  return hasSharedMultiChar && canMatchAllTokens(shorter, longer, true);
}

interface NormalizedEntry {
  rawTokens: string[];
  tokenKeys: readonly string[];
  key: string | null;
  scripts: readonly string[];
}

function normalizeEntry(entry: CardholderNameEvidence): NormalizedEntry | null {
  const rawTokens = normalizeCardholderNameTokens(entry.rawName);
  const { tokenKeys, scripts } = splitCardholderTokenKeys(
    entry.tokens && entry.tokens.length > 0
      ? entry.tokens
      : rawTokens.length > 0
        ? cardholderTokenKeys(entry.rawName)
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
    scripts: rawTokens.length ? cardholderNameScripts(rawTokens) : scripts,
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
  // Legacy hashes carry no script evidence. A failed hash match alone
  // cannot distinguish another name from a spelling in a different script.
  if (
    !left.scripts.length ||
    left.scripts.includes("other") ||
    left.scripts.length !== right.scripts.length ||
    !isSubset(left.scripts, right.scripts)
  ) {
    return null;
  }
  if (left.rawTokens.length > 0 && right.rawTokens.length > 0) {
    return areSameRawTokenLists(left.rawTokens, right.rawTokens);
  }
  if (left.tokenKeys.length > 0 && right.tokenKeys.length > 0) {
    return false;
  }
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
  const normalized: NormalizedEntry[] = [];
  for (const entry of entries) {
    const item = normalizeEntry(entry);
    if (item) {
      normalized.push(item);
    }
  }
  for (let i = 0; i < normalized.length; i++) {
    const left = normalized[i];
    if (!left) {
      continue;
    }
    for (let j = i + 1; j < normalized.length; j++) {
      const right = normalized[j];
      if (right && entriesMatch(left, right) === false) {
        return true;
      }
    }
  }
  return false;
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
