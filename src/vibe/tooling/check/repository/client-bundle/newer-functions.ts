/**
 * Standard functions that came after the browsers Next.js supports (Safari
 * 16.4, Chrome 111, Firefox 111) and that nobody adds there. TypeScript knows
 * them all, the bundler passes them on, and the page fails in the browser of
 * the visitor. What client code needs often enough moves to
 * src/vibe/ui/web/lib/polyfills.ts and leaves this list.
 */

const ITERATOR_METHOD =
  "(?:map|filter|some|every|find|reduce|toArray|forEach|take|drop|flatMap)";

const NEWER_FUNCTIONS = new RegExp(
  [
    // A list made from the iterator first ([...map.values()].map) is fine.
    String.raw`\.(?:values|keys|entries)\(\s*\)\s*\.${ITERATOR_METHOD}\(`,
    String.raw`\bIterator\.from\(`,
    // Not z.union() and z.intersection().
    String.raw`(?<!\bz\s*)\.(?:union|intersection|difference|symmetricDifference|isSubsetOf|isSupersetOf|isDisjointFrom)\(`,
    String.raw`\bObject\.groupBy\(`,
    String.raw`\bArray\.fromAsync\(`,
    String.raw`\bPromise\.try\(`,
    String.raw`\bAbortSignal\.any\(`,
    String.raw`\bRegExp\.escape\(`,
    String.raw`\bError\.isError\(`,
    String.raw`\bMath\.sumPrecise\(`,
    String.raw`\bReadableStream\.from\(`,
    String.raw`\bIntl\.DurationFormat\b`,
    String.raw`\bUint8Array\.from(?:Base64|Hex)\(`,
    String.raw`\.getOrInsert(?:Computed)?\(`,
  ].join("|"),
  "g",
);

const COMMENT = /\/\*[\s\S]*?\*\/|(?<=^|\s)\/\/.*$/gm;

export interface NewerFunctionUse {
  /** As written, without what stands between its brackets. */
  name: string;
  /** 1-based. */
  line: number;
}

export function findNewerFunctions(source: string): NewerFunctionUse[] {
  const code = source.replace(COMMENT, (comment) =>
    comment.replace(/[^\n]/g, " "),
  );
  return Array.from(code.matchAll(NEWER_FUNCTIONS), ({ 0: match, index }) => ({
    name: match.replace(/\s+/g, "").replace(/\($/, "()"),
    line: code.slice(0, index + match.search(/\S/)).split("\n").length,
  }));
}
