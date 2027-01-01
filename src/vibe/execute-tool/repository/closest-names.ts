/** Models put whole calls into a name: repeat and compare only its start. */
export const UNKNOWN_NAME_LIMIT = 80;
export const CLOSEST_NAMES_LIMIT = 5;

const nameParts = (name: string): string[] =>
  name
    .slice(0, UNKNOWN_NAME_LIMIT)
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter(Boolean);

/** The parts that say something about the name. */
export const nameWords = (name: string): string[] =>
  nameParts(name).filter((word) => word.length > 2 && word !== "tool");

/** "code" finds "coder"; short words must be equal. */
const sameStem = (a: string, b: string): boolean =>
  a === b ||
  (Math.min(a.length, b.length) >= 4 && (a.startsWith(b) || b.startsWith(a)));

/**
 * Names (tools, skills) that share words with the requested one. A word counts
 * the more, the fewer names have it: in "tickets-list" the subject decides, not
 * the "list" that every list tool carries. Parts nobody asked for count against
 * a name.
 */
export function closestNames(
  requested: string,
  names: readonly string[],
): string[] {
  const candidates = names.map((name) => ({ name, words: nameWords(name) }));
  const wanted = [...new Set(nameWords(requested))].map((word) => {
    const holders = candidates.filter(({ words }) =>
      words.some((other) => sameStem(word, other)),
    ).length;
    return { word, weight: Math.log(1 + names.length / Math.max(holders, 1)) };
  });
  return candidates
    .map(({ name, words }) => {
      const shared = wanted.filter(({ word }) =>
        words.some((other) => sameStem(word, other)),
      );
      return {
        name,
        score:
          shared.reduce((sum, { weight }) => sum + weight, 0) /
          Math.sqrt(nameParts(name).length),
        exact: shared.filter(({ word }) => words.includes(word)).length,
      };
    })
    .filter(({ score }) => score > 0)
    .toSorted((a, b) => b.score - a.score || b.exact - a.exact)
    .slice(0, CLOSEST_NAMES_LIMIT)
    .map(({ name }) => name);
}
