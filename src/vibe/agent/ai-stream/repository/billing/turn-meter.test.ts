import { afterEach, describe, expect, it, spyOn } from "bun:test";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { createEndpointLogger } from "next-vibe/logger/server";

import { ApiProvider, upstreamCostToCredits } from "../../../models/models";
import { ChatModelId, chatModelOptionsPool } from "../../models";
import { TokenAccumulator } from "./token-accumulator";
import { settleTurnMeter, turnCreditsUsed } from "./turn-meter";

const logger = createEndpointLogger(false, defaultLocale);
const ROUTE = chatModelOptionsPool.find(
  (option) =>
    option.id === ChatModelId.GLM_5_3_UNCENSORED &&
    option.apiProvider === ApiProvider.OPENUNCENSORED,
);

/** Two finished receipt-priced steps, 1.5 credits of tools, a 0.5 offset. */
function counters(): Parameters<typeof turnCreditsUsed>[0] {
  return {
    ...TokenAccumulator.emptyCounters(),
    tokenStepCount: 2,
    tokenUncachedInput: 40_000,
    tokenOutput: 2_000,
    upstreamCostUsd: 0.2,
    upstreamCostSteps: 2,
    dbWriter: { totalCreditsDeducted: 1.5 },
    turnCreditOffset: 0.5,
  };
}

function settle(
  chargedModelCredits: number,
  ctx = counters(),
  meterFailoverCredits = 0,
  userStoppedCredits?: number,
): ReturnType<typeof settleTurnMeter> {
  if (!ROUTE) {
    expect.unreachable("missing OpenUncensored GLM 5.3 route");
  }
  return settleTurnMeter({
    ctx,
    modelConfig: ROUTE,
    turnCreditLimit: 50,
    logger,
    model: ROUTE.id,
    threadId: "thread-1",
    settlement: userStoppedCredits ? "ended-early" : "completed-turn",
    chargedModelCredits,
    userStoppedCredits,
    meterFailoverCredits,
    pricedRequests: 2,
    chargeRows: 1,
    billingBasis: "upstream_cost",
    wireReceipt: true,
    selfMeasured: false,
  });
}

describe("settleTurnMeter", () => {
  const errors = spyOn(logger, "error");
  afterEach(() => errors.mockClear());

  it("stores the meter the turn credit limit read, the charge and the limit", () => {
    if (!ROUTE) {
      expect.unreachable("missing OpenUncensored GLM 5.3 route");
    }
    const ctx = counters();
    const model = TokenAccumulator.spentCredits(ctx, ROUTE);
    expect(model).toBeGreaterThan(0);
    const reading = settle(model, ctx);
    expect(reading).toEqual({
      turnCreditsUsed: Number((turnCreditsUsed(ctx, ROUTE, 0)).toFixed(6)),
      turnCreditsCharged: Number(((1 + model)).toFixed(6)),
      turnCreditLimit: 50,
      includesEarlierTurns: true,
    });
    expect(errors).not.toHaveBeenCalled();
  });

  it("counts settled metered steps with an untouched wallet", () => {
    if (!ROUTE) {
      expect.unreachable("missing OpenUncensored GLM 5.3 route");
    }
    const ctx = { ...counters(), dbWriter: { totalCreditsDeducted: 0, totalCreditsMetered: 12.5 } };
    expect(turnCreditsUsed(ctx, ROUTE, 0)).toBeCloseTo(
      TokenAccumulator.spentCredits(ctx, ROUTE) + 12,
      6,
    );
  });

  it("checks nothing when no step reached the counters (one request, native CLI)", () => {
    settle(4, { ...counters(), tokenStepCount: 0 });
    expect(errors).not.toHaveBeenCalled();
  });

  it("counts a priced receipt even when the response had no visible tokens", () => {
    if (!ROUTE) {
      expect.unreachable("missing OpenUncensored GLM 5.3 route");
    }
    const ctx = {
      ...TokenAccumulator.emptyCounters(),
      upstreamCostUsd: 0.0027357,
      upstreamCostSteps: 1,
    };
    expect(TokenAccumulator.spentCredits(ctx, ROUTE)).toBe(
      upstreamCostToCredits(ctx.upstreamCostUsd, ROUTE),
    );
  });

  it("accepts a difference within per-request rounding", () => {
    if (!ROUTE) {
      expect.unreachable("missing OpenUncensored GLM 5.3 route");
    }
    const model = TokenAccumulator.spentCredits(counters(), ROUTE);
    settle(model - 0.000002);
    expect(errors).not.toHaveBeenCalled();
  });

  it("compares finished steps while still reporting the full user-stop charge", () => {
    if (!ROUTE) {
      expect.unreachable("missing OpenUncensored GLM 5.3 route");
    }
    const ctx = counters();
    const model = TokenAccumulator.spentCredits(ctx, ROUTE);
    const reading = settle(model + 3.1, ctx, 0, 3.1);
    expect(reading.turnCreditsCharged - reading.turnCreditsUsed).toBeCloseTo(
      3.1,
      2,
    );
    expect(errors).not.toHaveBeenCalled();
    settle(model + 7, ctx, 0, 3.1);
    expect(errors).toHaveBeenCalledTimes(1);
  });

  it("counts finished route-failover requests in the meter (prod 2026-12-19 XBhT6seS)", () => {
    if (!ROUTE) {
      expect.unreachable("missing OpenUncensored GLM 5.3 route");
    }
    const ctx = counters();
    const model = TokenAccumulator.spentCredits(ctx, ROUTE);
    // Own row + one 1.0-credit failover row: charged and metered alike.
    const reading = settle(model + 1, ctx, 1);
    expect(errors).not.toHaveBeenCalled();
    expect(reading.turnCreditsUsed).toBe(
      Number((turnCreditsUsed(ctx, ROUTE, 1)).toFixed(6)),
    );
    expect(
      turnCreditsUsed(ctx, ROUTE, 1) - turnCreditsUsed(ctx, ROUTE, 0),
    ).toBeCloseTo(1, 10);
  });

  it("logs an error with both values and the route when the meter drifts (prod T-159)", () => {
    if (!ROUTE) {
      expect.unreachable("missing OpenUncensored GLM 5.3 route");
    }
    const model = TokenAccumulator.spentCredits(counters(), ROUTE);
    const reading = settle(model - 19.1);
    expect(reading.turnCreditsUsed - reading.turnCreditsCharged).toBeCloseTo(
      19.1,
      2,
    );
    expect(errors).toHaveBeenCalledTimes(1);
    const [message, metadata] = errors.mock.calls[0] ?? [];
    expect(message).toBe(
      "[AI Stream] Turn meter disagrees with the turn charge",
    );
    expect(metadata).toMatchObject({
      model: ROUTE.id,
      apiProvider: ApiProvider.OPENUNCENSORED,
      settlement: "completed-turn",
      wireReceipt: true,
      direction: "meter-above-charge",
      refusalDetail: {
        providerModel: ROUTE.providerModel,
        meterModelCredits: Number((model).toFixed(6)),
        chargedModelCredits: Number(((model - 19.1)).toFixed(6)),
        driftCredits: 19.1,
      },
    });
  });
});
