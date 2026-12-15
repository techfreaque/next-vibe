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
} {
  return {
    tokenKeys: keys.filter((key) => !key.startsWith(scriptTag)),
    scripts: keys
      .filter((key) => key.startsWith(scriptTag))
      .map((key) => key.slice(scriptTag.length)),
  };
}

/** Individual HMACs support subset matching without storing readable names. */
export function cardholderTokenKeys(name: string | null | undefined): string[] {
  const tokens = normalizeCardholderNameTokens(name);
  return [
    ...tokens.map((token) => cardIdentityKey("cardholder-token", token)),
    ...cardholderNameScripts(tokens).map((script) => `${scriptTag}${script}`),
  ].toSorted();
}
