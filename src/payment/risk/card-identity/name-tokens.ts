import { transliterate } from "transliteration";

import { cardIdentityKey } from "./whop";

/** Common honorific prefixes and name suffixes ignored when comparing cardholder names. */
const NAME_AFFIXES = new Set([
  "mr",
  "mrs",
  "ms",
  "miss",
  "mx",
  "dr",
  "prof",
  "sir",
  "madam",
  "jr",
  "sr",
  "ii",
  "iii",
  "iv",
  "phd",
  "md",
]);

/** Normalized, deduplicated, sorted tokens for one cardholder name (affixes stripped). */
export function normalizeCardholderNameTokens(
  name: string | null | undefined,
): string[] {
  const raw = name
    ?.normalize("NFKD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .match(/[\p{L}\p{N}]+/gu);
  if (!raw?.length) {
    return [];
  }
  const withoutAffixes = raw.filter((token) => !NAME_AFFIXES.has(token));
  const tokens = withoutAffixes.length > 0 ? withoutAffixes : raw;
  return [...new Set(tokens)].slice(0, 16).toSorted();
}

const scriptTag = "script:";
const partTag = "part:";
const nameScripts = [
  ["Latin", /\p{Script=Latin}/u],
  ["Thai", /\p{Script=Thai}/u],
  ["Cyrillic", /\p{Script=Cyrillic}/u],
  ["Greek", /\p{Script=Greek}/u],
  ["Arabic", /\p{Script=Arabic}/u],
  ["Devanagari", /\p{Script=Devanagari}/u],
  [
    "CJK",
    /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Hangul}\p{Script=Bopomofo}]/u,
  ],
  ["Hebrew", /\p{Script=Hebrew}/u],
] as const;

export function cardholderNameScripts(tokens: readonly string[]): string[] {
  return [
    ...new Set(
      tokens
        .join("")
        .match(/\p{L}/gu)
        ?.map(
          (letter) =>
            nameScripts.find(([, pattern]) => pattern.test(letter))?.[0] ??
            "other",
        ),
    ),
  ];
}

export function splitCardholderTokenKeys(keys: readonly string[]): {
  tokenKeys: string[];
  scripts: string[];
  parts: NamePart[];
} {
  return {
    tokenKeys: keys.filter(
      (key) => !key.startsWith(scriptTag) && !key.startsWith(partTag),
    ),
    parts: keys.flatMap((key) => {
      const part = key.startsWith(partTag)
        ? parseNamePart(key.slice(partTag.length))
        : null;
      return part ? [part] : [];
    }),
    scripts: keys
      .filter((key) => key.startsWith(scriptTag))
      .map((key) => key.slice(scriptTag.length)),
  };
}

/** Script-independent tokens: vowel marks survive until after romanization. */
export function romanizedNameTokens(name: string | null | undefined): string[] {
  return normalizeCardholderNameTokens(
    name ? transliterate(name.slice(0, 256)) : "",
  );
}

/** Letter groups that different romanizations write for one foreign letter. */
const romanizations: readonly (readonly [RegExp, string])[] = [
  [/shch|sh/gu, "s"],
  [/tsch|tch|ch|ts|tz/gu, "c"],
  [/zh/gu, "j"],
  [/kh/gu, "h"],
  [/ph/gu, "f"],
  [/th/gu, "t"],
  [/x/gu, "ks"],
];

/** One spelling for all romanizations of a token: "tsvetkova" and "cvetkova". */
export function foldRomanization(token: string): string {
  return romanizations.reduce(
    (text, [group, letter]) => text.replace(group, letter),
    token,
  );
}

/** Compares one name across two scripts, never two names in the same script. */
export function consonantSkeleton(token: string): string {
  return foldRomanization(token)
    .replace(/[aeiouwy]/gu, "")
    .replace(/(.)\1+/gu, "$1");
}

/**
 * One romanized name token as keyed hashes only: enough to recognize the
 * spelling variants the readable comparison accepts, nothing to read.
 */
export interface NamePart {
  length: number;
  exact: string;
  initial: string;
  skeleton: string | null;
  /** Leading parts of at least three letters, without the token itself. */
  prefixes: string[];
  /** The token with one letter left out. */
  oneLess: string[];
  /** The token with two letters left out, for long tokens only. */
  twoLess: string[];
  /** One key for all romanizations. Null on keys stored before it existed. */
  folded: string | null;
}

const LONG_TOKEN = 7;
/** Bounds the stored size; longer tokens still match exactly or by one letter. */
const MAX_TWO_LESS_LENGTH = 16;
const MAX_ONE_LESS_LENGTH = 32;

function leaveOneOut(token: string): string[] {
  const shorter = new Set<string>();
  for (let index = 0; index < token.length; index++) {
    shorter.add(token.slice(0, index) + token.slice(index + 1));
  }
  return [...shorter];
}

/** Leading parts of at least three letters, without the token itself. */
function leadingParts(token: string): string[] {
  const parts: string[] = [];
  for (let length = 3; length < token.length; length++) {
    parts.push(token.slice(0, length));
  }
  return parts;
}

function partKey(kind: string, value: string): string {
  // Compared only within one buyer's or one card's attempts: 48 bits suffice.
  return cardIdentityKey(`cardholder-part-${kind}`, value).slice(3, 15);
}

function namePart(token: string): string {
  const skeleton = consonantSkeleton(token);
  const oneLess =
    token.length >= 3 && token.length <= MAX_ONE_LESS_LENGTH
      ? leaveOneOut(token)
      : [];
  const twoLess =
    token.length >= LONG_TOKEN && token.length <= MAX_TWO_LESS_LENGTH
      ? [...new Set(oneLess.flatMap(leaveOneOut))]
      : [];
  const list = (values: string[]): string =>
    values.map((value) => partKey("text", value)).join(",");
  return [
    token.length,
    partKey("text", token),
    partKey("initial", token.slice(0, 1)),
    skeleton.length >= 2 ? partKey("skeleton", skeleton) : "",
    list(leadingParts(token)),
    list(oneLess),
    list(twoLess),
    partKey("folded", foldRomanization(token)),
  ].join("|");
}

function splitList(joined: string | undefined): string[] {
  return joined ? joined.split(",") : [];
}

function parseNamePart(value: string): NamePart | null {
  const [length, exact, initial, skeleton, prefixes, oneLess, twoLess, folded] =
    value.split("|");
  if (!length || !exact || !initial) {
    return null;
  }
  return {
    length: Number(length),
    exact,
    initial,
    skeleton: skeleton ?? null,
    prefixes: splitList(prefixes),
    oneLess: splitList(oneLess),
    twoLess: splitList(twoLess),
    folded: folded ?? null,
  };
}

/** Individual HMACs support name comparison without storing readable names. */
export function cardholderTokenKeys(name: string | null | undefined): string[] {
  const tokens = normalizeCardholderNameTokens(name);
  return [
    ...romanizedNameTokens(name).map((token) => partTag + namePart(token)),
    ...tokens.map((token) => cardIdentityKey("cardholder-token", token)),
    ...cardholderNameScripts(tokens).map((script) => `${scriptTag}${script}`),
  ].toSorted();
}
