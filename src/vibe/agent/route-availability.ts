/**
 * Routes the provider reported down right now (route-stall-breaker.ts model
 * holds), as the page passes them to the client in AgentEnvAvailability.
 * Client-safe: the picker and the server's route filters ask the same
 * question with the same data. Evidence only: a route is listed while the
 * provider's own refusal holds it and leaves on the next success.
 */

export interface HeldRoute {
  readonly apiProvider: string;
  readonly providerModel: string;
  /** Epoch ms the hold ends; the first request after it probes the provider. */
  readonly until: number;
  /** The provider's error code ("tee_verification_unavailable"). */
  readonly code: string;
}

/**
 * The hold on this route when its provider reported it down, else undefined.
 * A model whose every route is paused is shown as temporarily unavailable,
 * never replaced by another model (Max 2026-12-18).
 */
export function isRouteProviderPaused(
  route: { readonly apiProvider: string; readonly providerModel: string },
  availability: { readonly heldRoutes?: readonly HeldRoute[] },
  now: number = Date.now(),
): HeldRoute | undefined {
  return availability.heldRoutes?.find(
    (held) =>
      held.apiProvider === route.apiProvider &&
      held.providerModel === route.providerModel &&
      now < held.until,
  );
}
