/**
 * Planned free-tier refusals are explained in place and logged at info by the
 * cap; only these skip the HTTP 402 warning row.
 */

import { describe, expect, it } from "bun:test";
import type { AllowanceRefusal } from "next-vibe/core/route/response.schema";

import { isPlannedAllowanceRefusal } from "./reason";

const resetsAt = "2026-12-15T00:00:00.000Z";

function refusal(patch: Partial<AllowanceRefusal>): AllowanceRefusal {
  return { scope: "pool", remaining: 0, resetsAt, ...patch };
}

describe("isPlannedAllowanceRefusal", () => {
  it("treats an empty or too-small shared pool as planned (prod Zu6ko56b2StGhnRZ)", () => {
    expect(
      isPlannedAllowanceRefusal(refusal({ poolExhausted: true }), false),
    ).toBe(true);
    expect(
      isPlannedAllowanceRefusal(
        refusal({ remaining: 0.2, requestedCredits: 3, poolExhausted: true }),
        true,
      ),
    ).toBe(true);
  });

  it("treats the full hourly slot, the tier limit, the taper and held credits as planned", () => {
    for (const allowance of [
      refusal({ scope: "slot" }),
      refusal({ scope: "highDemand", dailyLimit: 10, freeTier: "guest" }),
      refusal({ scope: "pool", remaining: 0.25, taper: true }),
      refusal({ scope: "inFlight" }),
      refusal({ scope: "newcomers" }),
    ]) {
      expect(isPlannedAllowanceRefusal(allowance, false)).toBe(true);
    }
  });

  it("plans a signed-in caller's daily share, not a guest's, and never a missing allowance", () => {
    expect(isPlannedAllowanceRefusal(refusal({ scope: "caller" }), true)).toBe(
      true,
    );
    expect(isPlannedAllowanceRefusal(refusal({ scope: "caller" }), false)).toBe(
      false,
    );
    expect(isPlannedAllowanceRefusal(undefined, true)).toBe(false);
  });
});
