import {
  cardholderNameScripts,
  cardholderTokenKeys,
  consonantSkeleton,
  foldRomanization,
  type NamePart,
  normalizeCardholderNameTokens,
  romanizedNameTokens,
  splitCardholderTokenKeys,
} from "./name-tokens";
import { cardIdentityKey } from "./whop";

function isSubset(left: readonly string[], right: readonly string[]): boolean {
  return left.every((token) => right.includes(token));
}

/** In-memory cardholder name evidence from a payment attempt (rawName is never persisted). */
export interface CardholderNameEvidence {
  rawName?: string | null;
  tokens?: readonly string[];
  key?: string | null;
  /** The account's own name: a record that only repeats it is no evidence. */
  accountName?: string | null;
}

/** Until then the checkout filled in the account's name for the buyer. */
export const CHECKOUT_NAME_PREFILL_ENDED_AT = new Date("2027-01-01T06:00:00Z");

/**
 * True when a name is the account's own one. It is no sign of a second person,
 * and older checkouts filled it in for the buyer.
 */
export function isAccountOwnName(
  { rawName, tokens }: CardholderNameEvidence,
  accountName: string | null | undefined,
): boolean {
  const own = normalizeCardholderNameTokens(accountName?.slice(0, 256));
  if (!own.length) {
    return false;
  }
  const readable = normalizeCardholderNameTokens(rawName?.slice(0, 256));
  const [name, account] = readable.length
    ? [readable, own]
    : [
        splitCardholderTokenKeys(tokens ?? []).tokenKeys,
        own.map((token) => cardIdentityKey("cardholder-token", token)),
      ];
  return name.length === account.length && isSubset(name, account);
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
  if (foldRomanization(left) === foldRomanization(right)) {
    return 0.8;
  }
  if (allowConsonantMatch) {
    // Arabic spelling may omit vowels, the Devanagari transliteration can
    // place one differently, and Cyrillic has several common romanizations.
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

function shares(left: readonly string[], right: readonly string[]): boolean {
  return left.some((value) => right.includes(value));
}

/**
 * The same decisions on hashed parts. Two shared left-out-letter variants
 * stand in for the edit distance, which errs towards the same person.
 */
function partsSimilar(
  left: NamePart,
  right: NamePart,
  allowInitials: boolean,
  allowConsonantMatch: boolean,
): boolean {
  if (
    left.exact === right.exact ||
    (left.folded !== null && left.folded === right.folded)
  ) {
    return true;
  }
  const [short, long] =
    left.length <= right.length ? [left, right] : [right, left];
  const sameInitial = left.initial === right.initial;
  if (
    (allowInitials && short.length === 1 && sameInitial) ||
    (short.length >= 3 && long.prefixes.includes(short.exact)) ||
    (allowConsonantMatch && left.skeleton && left.skeleton === right.skeleton)
  ) {
    return true;
  }
  if (long.length < 4) {
    return false;
  }
  return (
    ((short.length >= 4 || sameInitial) &&
      (long.oneLess.includes(short.exact) ||
        (short.length === long.length &&
          shares(short.oneLess, long.oneLess)))) ||
    (sameInitial &&
      short.length >= 7 &&
      long.length >= 8 &&
      long.length - short.length <= 2 &&
      (long.twoLess.includes(short.exact) ||
        shares(short.oneLess, long.twoLess) ||
        shares(short.twoLess, long.twoLess)))
  );
}

/** One-to-one token matching, so two initials cannot reuse one full name. */
function canMatchAllTokens<Token>(
  shorter: readonly Token[],
  longer: readonly Token[],
  similar: (left: Token, right: Token) => boolean,
): boolean {
  const matches = new Map<number, number>();
  const assign = (source: number, visited: Set<number>): boolean => {
    const token = shorter[source];
    if (!token) {
      return false;
    }
    for (const [target, candidate] of longer.entries()) {
      if (visited.has(target) || !similar(token, candidate)) {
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

function areSameTokenLists<Token extends { length: number }>(
  left: readonly Token[],
  right: readonly Token[],
  similar: (left: Token, right: Token, allowInitials: boolean) => boolean,
): boolean {
  const [shorter, longer] =
    left.length <= right.length ? [left, right] : [right, left];
  const full = (a: Token, b: Token): boolean => similar(a, b, false);
  if (canMatchAllTokens(shorter, longer, full)) {
    return true;
  }
  const hasSharedFullToken = shorter.some(
    (token) =>
      token.length > 1 &&
      longer.some(
        (candidate) => candidate.length > 1 && full(token, candidate),
      ),
  );
  return (
    hasSharedFullToken &&
    canMatchAllTokens(shorter, longer, (a, b) => similar(a, b, true))
  );
}

interface NormalizedEntry {
  rawTokens: string[];
  tokenKeys: readonly string[];
  parts: readonly NamePart[];
  key: string | null;
  scripts: readonly string[];
}

interface ReadableName {
  rawTokens: string[];
  scripts?: string[];
  tokens?: ReturnType<typeof splitCardholderTokenKeys>;
}

function readName(
  name: string | undefined,
  cache?: Map<string, ReadableName>,
): ReadableName {
  const cached = name === undefined ? undefined : cache?.get(name);
  if (cached) {
    return cached;
  }
  const original = normalizeCardholderNameTokens(name);
  const rawTokens = romanizedNameTokens(name);
  const readable: ReadableName = {
    rawTokens,
    scripts: original.length ? cardholderNameScripts(original) : undefined,
    tokens:
      rawTokens.length > 0
        ? splitCardholderTokenKeys(cardholderTokenKeys(name))
        : undefined,
  };
  if (name !== undefined) {
    cache?.set(name, readable);
  }
  return readable;
}

function normalizeEntry(
  entry: CardholderNameEvidence,
  cache?: Map<string, ReadableName>,
): NormalizedEntry | null {
  if (isAccountOwnName(entry, entry.accountName)) {
    return null;
  }
  const {
    rawTokens,
    scripts: readableScripts,
    tokens,
  } = readName(entry.rawName?.slice(0, 256), cache);
  // A readable name is keyed again: the stored keys may predate the parts.
  const { tokenKeys, scripts, parts } =
    tokens ?? splitCardholderTokenKeys(entry.tokens ?? []);
  const key = entry.key?.trim() ? entry.key : null;
  if (rawTokens.length === 0 && tokenKeys.length === 0 && key === null) {
    return null;
  }
  return {
    rawTokens,
    tokenKeys,
    parts,
    key,
    scripts: readableScripts ?? scripts,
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
  const scripts = [...left.scripts, ...right.scripts];
  const readable = left.rawTokens.length > 0 && right.rawTokens.length > 0;
  if (readable || (left.parts.length > 0 && right.parts.length > 0)) {
    const allowConsonantMatch = !sameScripts;
    const same = readable
      ? areSameTokenLists(
          left.rawTokens,
          right.rawTokens,
          (a, b, allowInitials) =>
            tokenSimilarity(a, b, allowInitials, allowConsonantMatch) >=
            CARDHOLDER_NAME_SIMILARITY_THRESHOLD,
        )
      : areSameTokenLists(left.parts, right.parts, (a, b, allowInitials) =>
          partsSimilar(a, b, allowInitials, allowConsonantMatch),
        );
    if (same) {
      return true;
    }
    // A name in one of these scripts may have several valid romanizations.
    // Unknown cross-script pairs stay inconclusive outside the supported
    // comparisons, rather than producing an adverse identity signal.
    return sameScripts ||
      scripts.every((script) =>
        ["Latin", "Cyrillic", "Greek", "Arabic", "Devanagari"].includes(script),
      )
      ? false
      : null;
  }
  // Keys stored before the parts existed prove only an exact match. Without
  // any shared token in the same script they are two people; a partial match
  // may be one person's spelling.
  if (sameScripts && left.tokenKeys.length > 0 && right.tokenKeys.length > 0) {
    return left.tokenKeys.some((token) => right.tokenKeys.includes(token))
      ? null
      : false;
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
  // Process repeated names once within this comparison. Each row still keeps
  // its own identity key and position in the clustering input.
  const names = new Map<string, ReadableName>();
  const normalized = [...entries]
    .flatMap((entry) => {
      const item = normalizeEntry(entry, names);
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
