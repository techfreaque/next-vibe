import { beforeEach, describe, expect, it } from "bun:test";

import { ApiProvider, calculateCreditCost } from "../../../models/models";
import { type ChatModelOption, ChatModelId, getChatModelById } from "../../models";
import {
  clearRouteSpeeds,
  fasterHost,
  recordRouteWait,
  routeSlowness,
} from "./route-speed";
import { ROUTE_STALL_HOLD_MS } from "./route-stall-breaker";

const id = ChatModelId.DEEPSEEK_V4_1_FLASH_1214_UNCENSORED;
const first = {
  ...getChatModelById(id),
  id,
  apiProvider: ApiProvider.NANO_GPT,
  providerModel: "test/ds",
  speedRoutingBuild: { checkpoint: "test/ds@1", quantization: "FP8" },
  nativeTools: true,
  creditCost: calculateCreditCost,
  inputTokenCost: 0.001,
  outputTokenCost: 0.001,
  cacheReadTokenCost: 0.0001,
  cacheWriteTokenCost: 0.0001,
  cacheWrite1hTokenCost: 0.0001,
  maxInputTokenCost: undefined,
} satisfies ChatModelOption;
const other = {
  ...first,
  apiProvider: ApiProvider.AIMLAPI,
  providerModel: "test-ds",
};
const now = 1_800_000_000_000;

function waits(
  route: ChatModelOption,
  seconds: number,
  count: number,
  at = now,
): void {
  for (let i = 0; i < count; i += 1) {
    recordRouteWait(route, seconds * 1000, at);
  }
}

const next = (
  from: ChatModelOption = first,
  to: ChatModelOption = other,
  at = now,
): ChatModelOption | undefined =>
  fasterHost(from, (isFaster) => [to].find(isFaster), at)?.host;

describe("route speed", () => {
  beforeEach(clearRouteSpeeds);

  // Prod 2026-12-15..28: 9.0 s instead of 2.7 s, the other host 0.9 s.
  it("finds a slow spell by the route's own usual wait", () => {
    waits(first, 2.7, 40);
    waits(other, 0.9, 40);
    expect(routeSlowness(first, now)).toBeUndefined();
    waits(first, 9, 5);
    expect(routeSlowness(first, now)).toEqual({
      recentMs: 9000,
      usualMs: 2700,
    });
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

  it("never sends a customer probe to a route measured as slow", () => {
    waits(first, 2, 40);
    waits(other, 1, 40);
    waits(first, 10, 5);
    const asked = Array.from({ length: 10 }, () => next());
    expect(asked.every((host) => host === other)).toBe(true);
    // Samples from ordinary traffic can still show that the original route recovered.
    waits(first, 2, 3);
    expect(next()).toBeUndefined();
    expect(routeSlowness(first, now)).toBeUndefined();
  });

  it("requires fresh measurements for the alternate too", () => {
    waits(first, 2, 40);
    waits(other, 1, 40, now - ROUTE_STALL_HOLD_MS - 1);
    waits(first, 10, 5);
    expect(next()).toBeUndefined();
  });

  it("requires a fresh primary window after the alternate slows down", () => {
    waits(first, 2, 40);
    waits(first, 10, 5);
    waits(other, 1, 40);
    expect(next()).toBe(other);
    expect(next(other, first)).toBeUndefined();
    waits(other, 10, 5, now + 1);
    expect(next(first, other, now + 1)).toBeUndefined();
    waits(other, 1, 5, now + 2);
    expect(next(first, other, now + 2)).toBeUndefined();
    waits(first, 10, 4, now + 2);
    expect(next(first, other, now + 2)).toBeUndefined();
    waits(first, 10, 1, now + 3);
    expect(next(first, other, now + 3)).toBe(other);
  });

  it("keeps the catalog ID, pinned build, quantization and capabilities", () => {
    waits(first, 2, 40);
    waits(first, 10, 5);
    waits(other, 1, 40);
    expect(next()).toBe(other);
    expect(
      next(first, { ...other, id: ChatModelId.GLM_5_3_UNCENSORED }),
    ).toBeUndefined();
    expect(
      next(first, { ...other, speedRoutingBuild: undefined }),
    ).toBeUndefined();
    expect(
      next(first, {
        ...other,
        speedRoutingBuild: {
          ...other.speedRoutingBuild,
          checkpoint: "test/ds@2",
        },
      }),
    ).toBeUndefined();
    expect(
      next(first, {
        ...other,
        speedRoutingBuild: { ...other.speedRoutingBuild, quantization: "FP4" },
      }),
    ).toBeUndefined();
    expect(next(first, { ...other, inputs: ["text"] })).toBeUndefined();
    expect(
      next(first, { ...other, nativeTools: !other.nativeTools }),
    ).toBeUndefined();
  });

  it("rejects a dearer token class even when the ordinary input rate is cheap", () => {
    waits(first, 2, 40);
    waits(first, 10, 5);
    waits(other, 1, 40);
    expect(next()).toBe(other);
    expect(next(first, { ...other, cacheReadTokenCost: 10 })).toBeUndefined();
    expect(next(first, { ...other, maxInputTokenCost: 10 })).toBeUndefined();
  });

  it("does not judge a route by waits from an earlier quiet hour", () => {
    waits(first, 2, 40);
    waits(first, 10, 5);
    expect(routeSlowness(first, now + ROUTE_STALL_HOLD_MS + 1)).toBeUndefined();
  });
});
