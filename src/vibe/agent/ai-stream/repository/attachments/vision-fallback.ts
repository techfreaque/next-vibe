/**
 * Second attempts for the modality bridges and describe tools (vision /
 * video / audio).
 *
 * Max 2026-12-18: a model is never swapped for another one. A bridge or
 * describe tool runs the model that was picked (favorite, skill or system
 * default); after a failure or a refusal it may only try ANOTHER ROUTE of
 * that same model (another provider hosting it). When no other route is left
 * the caller says plainly which model refused and which models can take the
 * media, so the user picks one. Prod 12-19 7aY2RLu4oXcmCSZ9: OpenRouter's
 * moderation refused a video on the user's Qwen 3.8 Flash and the chain
 * silently described it with MiMo V2.6 Flash instead.
 */

import { ContentLevelDB, type ContentLevelValue } from "../../../skills/enum";

export type BridgeFailureClass = "content-refusal" | "provider-error";

/** The route fields this module reads. */
export interface BridgeRouteCandidate {
  id: string;
  apiProvider: string;
  providerModel: string;
}

/** Bridges run at most this many routes of the one model per attachment. */
export function maxBridgeModels(
  failureClasses: readonly BridgeFailureClass[],
): number {
  // A refusal is decided by each host's filter: a chain of refusals may try
  // every host of the model, mixed chains 3 and provider outages 2.
  if (
    failureClasses.length > 0 &&
    failureClasses.every((c) => c === "content-refusal")
  ) {
    return 4;
  }
  return failureClasses.includes("content-refusal") ? 3 : 2;
}

/** Model family: the id up to its first dash ("gemini-3.5-flash" -> "gemini"). */
export function modelFamily(id: string): string {
  return id.split("-")[0]?.toLowerCase() ?? id;
}

function sameRoute(a: BridgeRouteCandidate, b: BridgeRouteCandidate): boolean {
  return a.apiProvider === b.apiProvider && a.providerModel === b.providerModel;
}

/**
 * Next route of the SAME model after the routes in `tried` failed, or null.
 * `routes` are the servable routes of that model in preference order; a
 * route of another model is never returned. A provider not tried yet comes
 * first: a host that failed or refused once fails the same way again.
 */
export function pickSameModelRoute<T extends BridgeRouteCandidate>(params: {
  modelId: string;
  routes: readonly T[];
  tried: readonly BridgeRouteCandidate[];
}): T | null {
  const candidates = params.routes.filter(
    (route) =>
      route.id === params.modelId &&
      !params.tried.some((tried) => sameRoute(tried, route)),
  );
  const triedProviders = new Set(params.tried.map((m) => m.apiProvider));
  return (
    candidates.find((route) => !triedProviders.has(route.apiProvider)) ??
    candidates[0] ??
    null
  );
}

function contentRank(content: typeof ContentLevelValue): number {
  const rank = ContentLevelDB.indexOf(content);
  return rank === -1 ? 0 : rank;
}

/**
 * The models a user can pick instead of `failedId`, for the message that
 * says which models can take this media. Less filtered models first (a
 * refusal comes from a filter), one entry per model.
 */
export function alternativeModels<
  T extends { id: string; content: typeof ContentLevelValue },
>(pool: readonly T[], failedId: string, limit = 5): T[] {
  const seen = new Set<string>([failedId]);
  const unique: T[] = [];
  for (const model of pool) {
    if (!seen.has(model.id)) {
      seen.add(model.id);
      unique.push(model);
    }
  }
  return unique
    .map((model, index) => ({ model, index }))
    .toSorted(
      (a, b) =>
        contentRank(b.model.content) - contentRank(a.model.content) ||
        a.index - b.index,
    )
    .slice(0, limit)
    .map(({ model }) => model);
}
