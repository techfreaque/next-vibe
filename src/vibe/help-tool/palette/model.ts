import type { LibraryCatalogEntry } from "../library/schema";
import { paletteRoutes, routeKey } from "./record-targets";

export type SearchMode = "all" | "people" | "records" | "actions";

export interface SearchQuery {
  mode: SearchMode;
  text: string;
}

export const prefixes: Record<Exclude<SearchMode, "all">, string> = {
  people: "@",
  records: "#",
  actions: ">",
};

export function paletteQueryForRoute(route: string): string | undefined {
  return routeKey(route) === routeKey(paletteRoutes.customerSearch)
    ? prefixes.people
    : undefined;
}

export function parseSearch(value: string): SearchQuery {
  const text = value.trim();
  if (text.startsWith(prefixes.people)) {
    return { mode: "people", text: text.slice(1).trim() };
  }
  if (text.startsWith(prefixes.records)) {
    return { mode: "records", text: text.slice(1).trim() };
  }
  if (text.startsWith(prefixes.actions)) {
    return { mode: "actions", text: text.slice(1).trim() };
  }
  return { mode: "all", text };
}

export function normalizeSearch(value: string): string {
  return value
    .toLowerCase()
    .replaceAll("ß", "ss")
    .replaceAll("ł", "l")
    .normalize("NFKD")
    .replaceAll(/\p{Diacritic}/gu, "")
    .replaceAll(/[^\p{L}\p{M}\p{N}]+/gu, " ")
    .trim();
}

export function textRank(value: string, search: string): number {
  const haystack = normalizeSearch(value);
  const needle = normalizeSearch(search);
  if (!needle) {
    return 0;
  }
  if (haystack === needle) {
    return 6;
  }
  if (haystack.startsWith(needle)) {
    return 5;
  }
  if (haystack.includes(` ${needle}`)) {
    return 4;
  }
  if (haystack.includes(needle)) {
    return 3;
  }
  if (
    needle.length > 3 &&
    needle.endsWith("s") &&
    !needle.includes(" ") &&
    haystack.split(" ").includes(needle.slice(0, -1))
  ) {
    return 2;
  }
  return needle.split(" ").every((word) => haystack.includes(word)) ? 2 : 0;
}

export function customerMatchRank(
  displayName: string,
  publicName: string,
  email: string,
  query: string,
): number {
  const name = Math.max(
    textRank(displayName, query),
    textRank(publicName, query),
  );
  const address = textRank(email, query);
  if (name === 6 || address === 6) {
    return 10;
  }
  if (name >= 4) {
    return 8;
  }
  return name ? 6 : address;
}

export interface SearchTerms {
  customer: string;
  refund: string;
  bookBill: string;
}

export function paletteToolTitle(
  entry: LibraryCatalogEntry,
  query: string,
): string {
  const { title, fullTitle } = entry;
  if (fullTitle && textRank(fullTitle, query) > textRank(title, query)) {
    return fullTitle;
  }
  const trimmed = title.trim();
  if (entry.kind === "action" && trimmed && !/[\s-]/u.test(trimmed)) {
    if (fullTitle && fullTitle.trim().length > trimmed.length) {
      return fullTitle;
    }
    const context = (entry.sectionLabel ?? entry.categoryLabel).trim();
    if (
      textRank(trimmed, query) === 0 &&
      context &&
      normalizeSearch(context) !== normalizeSearch(trimmed)
    ) {
      return `${trimmed} · ${context}`;
    }
  }
  return title;
}

const methodSuffix = /_(?:GET|POST|PUT|PATCH|DELETE)$/u;

export function formatCliHint(command: string): string {
  const trimmed = command.trim();
  if (!methodSuffix.test(trimmed)) {
    return trimmed;
  }
  return trimmed.replace(methodSuffix, "").replaceAll("_", "-");
}

const technicalSentence =
  /--[a-z][\w-]*|\b[\w-]+=(?:true|false|\w+)\b|\bCLI\b|\b(?:GET|POST|PUT|PATCH|DELETE)\s+\/|\bb64_json\b|\bmultipart\b|\bimage_url\b|\binputMediaUrl\b|\bimageUrl\b|\baudioUrl\b|\bvideoUrl\b|\bdurationSeconds\b|\baspectRatio\b|\boutputAspectRatio\b|\bsupportedDurations\b|\bnextCursor\b|\bgenerate_image\b|\bfrom an earlier turn\b|\bverify UI state\b|\bOpenAI\b[^.!?]*\bformat\b/iu;

const agentPromptPrefix =
  /^(?:Use the\b.*\btool\b|Optionally pass\b|Pass\s+(?:a\s+|an\s+|the\s+)?(?:model|aspect|input|cursor|id|url|prompt)\b|Returns\s+(?:an?\s+image|imageUrl|the\s+real)\b|Use this to\s+re-examine\b|Upload it as\b|Accepts the \.json\b|Billed per\b)/iu;

const paramParenthetical =
  /\s*\([^)]*(?:modelType=|imageUrl|inputMediaUrl|b64_json|valid \d+ days|returned by)[^)]*\)/giu;

function cleanMetricPhrasing(sentence: string): string {
  return sentence
    .replaceAll(/\bper resolution bucket\b/giu, "per period")
    .replaceAll(/\bper bucket\b/giu, "per period")
    .replaceAll(/\beach bucket\b/giu, "each period")
    .replaceAll(/\bpro Auflösungs-Bucket\b/giu, "pro Zeitraum")
    .replaceAll(/\bpro Bucket\b/giu, "pro Zeitraum")
    .replaceAll(/\bjedes Buckets\b/giu, "jedes Zeitraums");
}

export function paletteToolDescription(
  entry: LibraryCatalogEntry,
): string | undefined {
  const raw = (entry.directoryDescription ?? entry.description).trim();
  if (!raw) {
    return undefined;
  }
  const sentences = raw
    .split(/(?<!\b(?:e\.g|i\.e|vs|etc)\.)(?<=[.!?।])\s+/iu)
    .map((sentence) =>
      cleanMetricPhrasing(sentence.replace(paramParenthetical, "")).trim(),
    )
    .filter(
      (sentence) =>
        sentence.length > 0 &&
        !technicalSentence.test(sentence) &&
        !agentPromptPrefix.test(sentence),
    );
  if (!sentences.length) {
    return undefined;
  }
  let summary = sentences[0] ?? "";
  for (const next of sentences.slice(1, 2)) {
    if (summary.length + next.length + 1 <= 165) {
      summary = `${summary} ${next}`;
    }
  }
  return summary.trim() || undefined;
}

const rawDeveloperRoute = /^(?:v1[-/]|browser-|desktop-|agent-view-image)/iu;

function isHiddenDeveloperEntry(
  entry: LibraryCatalogEntry,
  needle: string,
  directAlias: boolean,
): boolean {
  if (directAlias) {
    return false;
  }
  const route = entry.route;
  const aliases = entry.aliases ?? [];
  const isV1 =
    /^v1[-/]/iu.test(route) || aliases.some((alias) => /^v1[-/]/iu.test(alias));
  if (isV1) {
    return !/\b(?:v1|openai)\b/iu.test(needle);
  }
  if (rawDeveloperRoute.test(route)) {
    return !/\b(?:browser|screenshot|desktop|agent view)\b/iu.test(needle);
  }
  return false;
}

export function matchesTerms(query: string, terms: string): boolean {
  return terms.split("|").some((term) => textRank(term, query) >= 5);
}

/** A substitution, insertion, deletion or adjacent transposition. */
function oneEditAway(left: string, right: string): boolean {
  if (
    // One letter makes a short word another word: "logo" is no "log".
    Math.min(left.length, right.length) < 4 ||
    Math.abs(left.length - right.length) > 1
  ) {
    return false;
  }
  const [shorter, longer] =
    left.length <= right.length ? [left, right] : [right, left];
  let index = 0;
  while (index < shorter.length && shorter[index] === longer[index]) {
    index++;
  }
  if (shorter.length !== longer.length) {
    return shorter.slice(index) === longer.slice(index + 1);
  }
  return (
    // Nor is it "logs".
    (shorter.length > 4 &&
      shorter.slice(index + 1) === longer.slice(index + 1)) ||
    (shorter[index] === longer[index + 1] &&
      shorter[index + 1] === longer[index] &&
      shorter.slice(index + 2) === longer.slice(index + 2))
  );
}

function toolTextRank(
  value: string,
  needle: string,
  queryWords: readonly string[],
): number {
  const text = normalizeSearch(value);
  if (text === needle) {
    return 100;
  }
  if (` ${text} `.includes(` ${needle} `)) {
    return text.startsWith(needle) ? 80 : 74;
  }
  if (text.startsWith(needle)) {
    return 66;
  }
  if (text.includes(needle)) {
    return 50;
  }
  const words = text.split(" ");
  if (queryWords.every((word) => words.includes(word))) {
    return 54;
  }
  if (
    words.length === queryWords.length &&
    words.every((word, index) => {
      const queryWord = queryWords[index];
      return queryWord === word || (queryWord && oneEditAway(queryWord, word));
    })
  ) {
    return 63;
  }
  if (
    queryWords.every((word) =>
      words.some((candidate) => candidate.startsWith(word)),
    )
  ) {
    return 42;
  }
  return queryWords.every((word) =>
    words.some(
      (candidate) => candidate === word || oneEditAway(candidate, word),
    ),
  )
    ? 36
    : 0;
}

export function rankTools(
  entries: Iterable<LibraryCatalogEntry>,
  query: SearchQuery,
  terms: SearchTerms,
  labels: ReadonlyMap<string, string>,
): LibraryCatalogEntry[] {
  if (query.mode === "people" || query.mode === "records") {
    return [];
  }
  const candidates = [...entries].filter(
    ({ kind }) => query.mode !== "actions" || kind === "action",
  );
  if (!query.text) {
    return candidates;
  }
  const needle = normalizeSearch(query.text);
  if (!needle) {
    return [];
  }
  const words = needle.split(" ");
  const rank = (value: string | undefined, weight: number): number =>
    value ? toolTextRank(value, needle, words) * weight : 0;
  // An alias is a command name: "logo" must not find "logout".
  const aliasRank = (alias: string): number => {
    const names = normalizeSearch(alias).split(" ");
    return words.every((word) => names.includes(word)) ? rank(alias, 0.95) : 0;
  };
  const aliasQuery = /[-_:/]/u.test(query.text)
    ? query.text.toLowerCase()
    : undefined;
  const refund = matchesTerms(query.text, terms.refund);
  const bookBill = matchesTerms(query.text, terms.bookBill);
  const routes = [
    ...(refund
      ? [paletteRoutes.refund, paletteRoutes.saleRefund, paletteRoutes.payments]
      : []),
    ...(bookBill
      ? [
          paletteRoutes.billApproval,
          paletteRoutes.billInbox,
          paletteRoutes.bills,
        ]
      : []),
    ...(matchesTerms(query.text, terms.customer)
      ? [paletteRoutes.customerSearch]
      : []),
  ].map(routeKey);
  return candidates
    .map((entry) => {
      const route = routeKey(entry.route);
      const priority = routes.indexOf(route);
      const aliases = [entry.route, ...(entry.aliases ?? [])];
      const directAlias =
        aliasQuery !== undefined &&
        aliases.some((alias) => alias.toLowerCase() === aliasQuery);
      if (isHiddenDeveloperEntry(entry, needle, directAlias)) {
        return { entry, score: 0 };
      }
      const cleanDescription = paletteToolDescription(entry);
      const score = Math.max(
        rank(labels.get(route), 1),
        rank(entry.title, 1),
        rank(entry.fullTitle, 1),
        ...aliases.map((alias) => aliasRank(alias)),
        ...(entry.synonyms ?? []).map((synonym) => rank(synonym, 1.1)),
        ...(entry.keywords ?? []).map((keyword) => rank(keyword, 0.48)),
        rank(cleanDescription, 0.43),
        rank(entry.directoryDescription, 0.43),
        rank(entry.categoryLabel, 0.33),
      );
      // Keep exact technical queries discoverable while giving operational
      // tools precedence over data sources on broad searches.
      if (entry.developerTool && !directAlias && score < 35) {
        return { entry, score: 0 };
      }
      const relevance =
        entry.developerTool && score < 95 ? score * 0.65 : score;
      return {
        entry,
        score: directAlias ? 140 : priority < 0 ? relevance : 120 - priority,
      };
    })
    .filter(({ score }) => score > 0)
    .toSorted(
      (a, b) =>
        b.score - a.score ||
        Number(b.entry.scope === "self") - Number(a.entry.scope === "self") ||
        (a.entry.directoryPriority ?? Number.MAX_SAFE_INTEGER) -
          (b.entry.directoryPriority ?? Number.MAX_SAFE_INTEGER),
    )
    .map(({ entry }) => entry);
}

export function nextResultId(
  ids: readonly string[],
  highlighted: string | undefined,
  key: "ArrowDown" | "ArrowUp" | "Home" | "End",
): string | undefined {
  if (key === "Home") {
    return ids[0];
  }
  if (key === "End") {
    return ids.at(-1);
  }
  const current = highlighted === undefined ? -1 : ids.indexOf(highlighted);
  if (current < 0) {
    return key === "ArrowDown" ? ids[0] : ids.at(-1);
  }
  return ids[
    Math.max(
      0,
      Math.min(ids.length - 1, current + (key === "ArrowDown" ? 1 : -1)),
    )
  ];
}
