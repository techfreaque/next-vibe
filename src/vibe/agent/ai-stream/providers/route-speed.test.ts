import { beforeEach, describe, expect, it } from "bun:test";

import {
  clearRouteSpeeds,
  fasterHost,
  recordRouteWait,
  routeSlowness,
} from "./route-speed";
import { ROUTE_STALL_HOLD_MS } from "./route-stall-breaker";

const first = { apiProvider: "nano-gpt", providerModel: "openuncensored/ds" };
const other = { apiProvider: "openuncensored", providerModel: "ds" };
const now = 1_800_000_000_000;

function waits(
  route: typeof first,
  seconds: number,
  count: number,
  at = now,
): void {
  for (let i = 0; i < count; i += 1) {
    recordRouteWait(route, seconds * 1000, at);
  }
}

const next = (): typeof first | undefined =>
  fasterHost(first, (isFaster) => [other].find(isFaster), now)?.host;

describe("route speed", () => {
  beforeEach(clearRouteSpeeds);

  // Prod 2026-12-15..28: 9.0 s instead of 2.7 s, the other host 0.9 s.
  it("finds a slow spell by the route's own usual wait", () => {
    waits(first, 2.7, 40);
    waits(other, 0.9, 40);
    expect(routeSlowness(first, now)).toBeUndefined();
    waits(first, 9, 5);
    expect(routeSlowness(first, now)).toEqual({ recentMs: 9000, usualMs: 2700 });
    expect(next()).toBe(other);
  });

  it("stays on a host whose slow spell is no slower than the other host", () => {
    waits(first, 1.3, 40);
    waits(other, 3.9, 40);
    waits(first, 5, 5);
    expect(routeSlowness(first, now)).toBeDefined();
    expect(next()).toBeUndefined();
  });

  it("moves nobody to a host that is slow itself or was never measured", () => {
    waits(first, 2, 40);
    waits(first, 30, 5);
    expect(next()).toBeUndefined();
    waits(other, 1, 40);
    waits(other, 4, 5);
    expect(next()).toBeUndefined();
  });

  it("uses the alternate's recent waits even before it enters a slow spell", () => {
    waits(first, 2, 40);
    waits(first, 9, 5);
    waits(other, 2, 40);
    waits(other, 4, 5);
    expect(routeSlowness(other, now)).toBeUndefined();
    expect(next()).toBeUndefined();
  });

  it("keeps measuring the slow host and leads again once it is fast", () => {
    waits(first, 2, 40);
    waits(other, 1, 40);
    waits(first, 10, 5);
    const asked = Array.from({ length: 10 }, next);
    expect(asked.filter((host) => host === undefined)).toHaveLength(2);
    waits(first, 2, 3);
    expect(next()).toBeUndefined();
    expect(routeSlowness(first, now)).toBeUndefined();
  });

  it("does not judge a route by waits from an earlier quiet hour", () => {
    waits(first, 2, 40);
    waits(first, 10, 5);
    expect(routeSlowness(first, now + ROUTE_STALL_HOLD_MS + 1)).toBeUndefined();
  });
});
