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

/** Individual HMACs support subset matching without storing readable names. */
export function cardholderTokenKeys(name: string | null | undefined): string[] {
  return normalizeCardholderNameTokens(name)
    .map((token) => cardIdentityKey("cardholder-token", token))
    .toSorted();
}
