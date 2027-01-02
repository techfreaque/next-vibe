/**
 * Routes the provider reported down right now (route-stall-breaker.ts account,
 * family, and model holds), as the page passes them to the client in
 * AgentEnvAvailability. Client-safe: the picker and the server's route filters
 * ask the same question with the same data. Evidence only: a route is listed
 * while the provider's own refusal holds it and leaves on the next success.
 */

import type { EndedRouteCode } from "../ai-stream/providers/routing/ended-route-code";

export interface EndedRoute {
  readonly apiProvider: string;
  readonly providerModel: string;
  readonly code: EndedRouteCode;
}

export function endedProviderRoute(
  route: { readonly apiProvider: string; readonly providerModel: string },
  availability: { readonly endedRoutes?: readonly EndedRoute[] },
): EndedRoute | undefined {
  return availability.endedRoutes?.find(
    (ended) =>
      ended.apiProvider === route.apiProvider &&
      ended.providerModel === route.providerModel,
  );
}

export interface HeldRoute {
  readonly apiProvider: string;
  /** Omitted when the provider refused the whole account or a model family. */
  readonly providerModel?: string;
  /**
   * Vendor prefix of a held model family (e.g. "google", "openai",
   * "blackforestlabs", "anthropic") when the provider restricted one family
   * for our account while other families remain available.
   */
  readonly family?: string;
  /** Epoch ms the hold ends; the first request after it probes the provider. */
  readonly until: number;
  /** The provider model error code or the recorded account/family hold reason. */
  readonly code: string;
}

/**
 * The same availability without the live route holds. Cached public catalogs
 * (model pages, sitemap, changelog) key on the availability and must show the
 * configured routes: a hold lasts minutes, would rebuild every snapshot cold
 * on the request path (prod 2026-12-27 20:01 indexnow-submit, 260 ms) and
 * would drop a model page from the sitemap while its provider is paused.
 */
export function withoutRouteHolds<
  T extends { readonly heldRoutes?: readonly HeldRoute[] },
>(availability: T): T {
  return availability.heldRoutes === undefined
    ? availability
    : { ...availability, heldRoutes: undefined };
}

/** The same availability without the holds that ended before `now`. */
export function withoutEndedHolds<
  T extends { readonly heldRoutes?: readonly HeldRoute[] },
>(availability: T, now: number): T {
  const held = availability.heldRoutes?.filter(({ until }) => until > now);
  return held?.length === availability.heldRoutes?.length
    ? availability
    : { ...availability, heldRoutes: held };
}

/** When the next hold ends; undefined without one. */
export function nextHoldEnd(availability: {
  readonly heldRoutes?: readonly HeldRoute[];
}): number | undefined {
  const ends = availability.heldRoutes?.map(({ until }) => until) ?? [];
  return ends.length > 0 ? Math.min(...ends) : undefined;
}

/**
 * The model family of a provider model id: its vendor prefix
 * ("anthropic/claude-sonnet-5.5" -> "anthropic"). An id without a prefix is
 * its own family, so a hold never spreads to models it cannot name.
 */
export function providerModelFamily(providerModel: string): string {
  const slash = providerModel.indexOf("/");
  return (
    slash > 0 ? providerModel.slice(0, slash) : providerModel
  ).toLowerCase();
}

/**
 * The hold on this route when its provider reported it down, else undefined.
 * A model whose every route is paused is shown as temporarily unavailable,
 * never replaced by another model (Max 2026-12-18). A browser asks no clock:
 * the provider takes ended holds out (env-availability-store.tsx), and a cached
 * page would differ from its HTML.
 */
export function isRouteProviderPaused(
  route: { readonly apiProvider: string; readonly providerModel: string },
  availability: { readonly heldRoutes?: readonly HeldRoute[] },
  now: number = typeof window === "undefined" ? Date.now() : 0,
): HeldRoute | undefined {
  const routeFamily = providerModelFamily(route.providerModel);
  let latest: HeldRoute | undefined;
  for (const held of availability.heldRoutes ?? []) {
    const matchesTarget =
      held.providerModel !== undefined
        ? held.providerModel === route.providerModel
        : held.family !== undefined
          ? held.family === routeFamily
          : true;
    if (
      held.apiProvider === route.apiProvider &&
      matchesTarget &&
      (latest?.until ?? now) < held.until
    ) {
      latest = held;
    }
  }
  return latest;
}
