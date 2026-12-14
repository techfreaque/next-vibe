/**
 * Detect a research loop that makes no progress and nudge the model.
 *
 * tool-repetition.ts catches IDENTICAL calls with identical outcomes. Models
 * rarely repeat that exactly: they re-word the query ("best X 2026",
 * "X best 2026 review"), fetch the same page again or search until the results
 * list URLs they already saw. Every such step resends the whole context, so
 * it costs more than the one before and adds nothing.
 *
 * Signals (all deterministic, no clock):
 *  - search query whose word set overlaps an earlier query of the turn
 *    (Jaccard >= SIMILAR_QUERY_OVERLAP),
 *  - search whose result URLs were already seen (>= SEEN_URL_OVERLAP of at
 *    least MIN_URLS_FOR_OVERLAP),
 *  - fetch of a URL already fetched this turn.
 * Two such "stale" lookups, or many lookups in a row, put a note in the next
 * step's prompt. A nudge only: the model decides, nothing is stopped.
 */

import type { StepResult, ToolSet } from "ai";
import { type WidgetData, WidgetDataSchema } from "next-vibe/core/utils/json";

/** Word-set overlap at which a search counts as a re-wording of an earlier one. */
export const SIMILAR_QUERY_OVERLAP = 0.7;
/** Share of a search's result URLs already seen at which it brought nothing new. */
export const SEEN_URL_OVERLAP = 0.8;
/** Result lists smaller than this say too little about overlap. */
export const MIN_URLS_FOR_OVERLAP = 3;
/** Stale lookups of a turn before the first nudge. */
export const STALE_LOOKUPS_BEFORE_NUDGE = 2;
/** Lookups of a turn before the "enough research" nudge. */
export const LOOKUPS_BEFORE_VOLUME_NUDGE = 8;
/** Further lookups between two volume nudges. */
export const LOOKUPS_BETWEEN_VOLUME_NUDGES = 4;

function isRecord(value: WidgetData): value is { [key: string]: WidgetData } {
  return (
    value !== null &&
    typeof value === "object" &&
    !Array.isArray(value) &&
    !(value instanceof Date)
  );
}

const SEARCH_TOOLS: ReadonlySet<string> = new Set(["web-search"]);
const FETCH_TOOLS: ReadonlySet<string> = new Set([
  "fetch-url-content",
  "fetch-url",
  "fetch",
]);

/** Tool the model meant and its arguments (execute-tool unwrapped). */
function unwrap(
  toolName: string,
  input: WidgetData,
): { name: string; args: { [key: string]: WidgetData } } {
  if (isRecord(input) && typeof input["toolName"] === "string") {
    const inner = input["input"];
    return {
      name: input["toolName"],
      args: isRecord(inner) ? inner : {},
    };
  }
  return { name: toolName, args: isRecord(input) ? input : {} };
}

function queryWords(query: string): Set<string> {
  return new Set(
    query
      .toLowerCase()
      .split(/[^\p{L}\p{N}]+/u)
      .filter((word) => word.length > 1),
  );
}

function jaccard(a: Set<string>, b: Set<string>): number {
  if (a.size === 0 || b.size === 0) {
    return 0;
  }
  let shared = 0;
  for (const word of a) {
    if (b.has(word)) {
      shared += 1;
    }
  }
  return shared / (a.size + b.size - shared);
}

/** Same page under tracking params, fragments, case and trailing slash. */
export function normalizeUrl(raw: string): string {
  try {
    const url = new URL(raw);
    const kept = [...url.searchParams.entries()]
      .filter(([key]) => !key.startsWith("utm_") && key !== "ref")
      .toSorted(([a], [b]) => a.localeCompare(b));
    const query = kept.map(([k, v]) => `${k}=${v}`).join("&");
    const path = url.pathname.replace(/\/+$/, "");
    return `${url.hostname.toLowerCase().replace(/^www\./, "")}${path}${query ? `?${query}` : ""}`;
  } catch {
    return raw.toLowerCase();
  }
}

function resultUrls(output: WidgetData): Set<string> {
  const text = JSON.stringify(output) ?? "";
  const urls = new Set<string>();
  for (const match of text.matchAll(/https?:\/\/[^\s"'\\<>)\]]+/g)) {
    urls.add(normalizeUrl(match[0]));
  }
  return urls;
}

export interface SearchProgressNudge {
  reason: "stale" | "volume";
  lookups: number;
  staleLookups: number;
}

export class SearchProgressTracker {
  private readonly queries: Array<Set<string>> = [];
  private readonly seenUrls = new Set<string>();
  private readonly fetchedUrls = new Set<string>();
  private lookups = 0;
  private staleLookups = 0;
  private lookupsAtLastNudge = 0;

  /** A new user turn starts: earlier research no longer counts. */
  reset(): void {
    this.queries.length = 0;
    this.seenUrls.clear();
    this.fetchedUrls.clear();
    this.lookups = 0;
    this.staleLookups = 0;
    this.lookupsAtLastNudge = 0;
  }

  /** Count one finished step. Returns a nudge when the next step should get a note. */
  recordStep(
    step: Pick<StepResult<ToolSet>, "toolCalls" | "content">,
  ): SearchProgressNudge | null {
    let staleThisStep = 0;
    let lookupsThisStep = 0;
    for (const call of step.toolCalls) {
      const { name, args } = unwrap(
        call.toolName,
        WidgetDataSchema.safeParse(call.input).data,
      );
      const isSearch = SEARCH_TOOLS.has(name);
      const isFetch = FETCH_TOOLS.has(name);
      if (!isSearch && !isFetch) {
        continue;
      }
      lookupsThisStep += 1;
      const outcome = step.content.find(
        (part) =>
          part.type === "tool-result" && part.toolCallId === call.toolCallId,
      );
      const urls =
        outcome?.type === "tool-result"
          ? resultUrls(WidgetDataSchema.safeParse(outcome.output).data)
          : new Set<string>();
      let stale = false;
      if (isSearch) {
        const query = typeof args["query"] === "string" ? args["query"] : "";
        const words = queryWords(query);
        stale = this.queries.some(
          (earlier) => jaccard(words, earlier) >= SIMILAR_QUERY_OVERLAP,
        );
        if (urls.size >= MIN_URLS_FOR_OVERLAP) {
          const seen = [...urls].filter((u) => this.seenUrls.has(u)).length;
          stale = stale || seen / urls.size >= SEEN_URL_OVERLAP;
        }
        if (words.size > 0) {
          this.queries.push(words);
        }
        for (const url of urls) {
          this.seenUrls.add(url);
        }
      } else {
        const target =
          typeof args["url"] === "string" ? normalizeUrl(args["url"]) : "";
        stale = target !== "" && this.fetchedUrls.has(target);
        if (target !== "") {
          this.fetchedUrls.add(target);
        }
      }
      if (stale) {
        staleThisStep += 1;
      }
    }
    if (lookupsThisStep === 0) {
      return null;
    }
    this.lookups += lookupsThisStep;
    this.staleLookups += staleThisStep;

    if (staleThisStep > 0 && this.staleLookups >= STALE_LOOKUPS_BEFORE_NUDGE) {
      this.lookupsAtLastNudge = this.lookups;
      return {
        reason: "stale",
        lookups: this.lookups,
        staleLookups: this.staleLookups,
      };
    }
    if (
      this.lookups >= LOOKUPS_BEFORE_VOLUME_NUDGE &&
      this.lookups - this.lookupsAtLastNudge >= LOOKUPS_BETWEEN_VOLUME_NUDGES
    ) {
      this.lookupsAtLastNudge = this.lookups;
      return {
        reason: "volume",
        lookups: this.lookups,
        staleLookups: this.staleLookups,
      };
    }
    return null;
  }
}

/** Model-facing note for the step after a no-progress research step. */
export function searchProgressNote(nudge: SearchProgressNudge): string {
  const head =
    nudge.reason === "stale"
      ? `Your last search or fetch repeated information you already have (${nudge.staleLookups} of your ${nudge.lookups} lookups this turn re-worded an earlier query or re-read a page you already fetched).`
      : `You have made ${nudge.lookups} searches or fetches this turn, and every step resends the whole conversation, so each one costs more than the last.`;
  return `${head} Answer the user now with what you have and say plainly what is still unknown. Only search or fetch again for a clearly different question or a specific page you have not read yet.`;
}
