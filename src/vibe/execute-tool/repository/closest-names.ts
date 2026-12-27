/** Models put whole calls into a name: repeat and compare only its start. */
export const UNKNOWN_NAME_LIMIT = 80;
const CLOSEST_NAMES_LIMIT = 5;

const nameWords = (name: string): string[] =>
  name
    .slice(0, UNKNOWN_NAME_LIMIT)
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((word) => word.length > 2 && word !== "tool");

/** "code" finds "coder"; short words must be equal. */
const sameStem = (a: string, b: string): boolean =>
  a === b ||
  (Math.min(a.length, b.length) >= 4 && (a.startsWith(b) || b.startsWith(a)));

/** Names (tools, skills) that share the most words with the requested one. */
export function closestNames(
  requested: string,
  names: readonly string[],
): string[] {
  const wanted = nameWords(requested);
  return names
    .map((name) => {
      const words = nameWords(name);
      const shared = words.filter((word) =>
        wanted.some((other) => sameStem(word, other)),
      ).length;
      return { name, shared, extra: words.length - shared };
    })
    .filter(({ shared }) => shared > 0)
    .toSorted((a, b) => b.shared - a.shared || a.extra - b.extra)
    .slice(0, CLOSEST_NAMES_LIMIT)
    .map(({ name }) => name);
}
