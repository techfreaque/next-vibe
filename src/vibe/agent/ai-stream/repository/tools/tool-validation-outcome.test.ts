import { describe, expect, it } from "bun:test";

import { stoppedAtUserLimit } from "./tool-validation-outcome";

const balanceStop = {
  aborted: false,
  creditBudgetStopped: true,
  turnCreditLimit: false,
  turnStepLimit: null,
};

describe("stoppedAtUserLimit", () => {
  it("counts a refusal the balance stop kept from the next request", () => {
    expect(
      stoppedAtUserLimit(
        { laterProviderRequests: 0, laterSuccessfulRequestsCarryingReceipt: 0 },
        balanceStop,
      ),
    ).toBe(true);
  });

  it("counts a refusal an accepted request carried before the balance stop", () => {
    // Prod fyJT4TRh (2026-12-08 11:11): one later 2xx request carried the
    // generate_image refusal, then the balance could not pay another step.
    expect(
      stoppedAtUserLimit(
        { laterProviderRequests: 1, laterSuccessfulRequestsCarryingReceipt: 1 },
        balanceStop,
      ),
    ).toBe(true);
  });

  it("keeps the warning when later requests never carried the refusal", () => {
    expect(
      stoppedAtUserLimit(
        { laterProviderRequests: 1, laterSuccessfulRequestsCarryingReceipt: 0 },
        balanceStop,
      ),
    ).toBe(false);
  });

  it("keeps the warning without a user-visible limit or after an abort", () => {
    const noLimit = { ...balanceStop, creditBudgetStopped: false };
    expect(
      stoppedAtUserLimit(
        { laterProviderRequests: 0, laterSuccessfulRequestsCarryingReceipt: 0 },
        noLimit,
      ),
    ).toBe(false);
    expect(
      stoppedAtUserLimit(
        { laterProviderRequests: 0, laterSuccessfulRequestsCarryingReceipt: 0 },
        { ...balanceStop, aborted: true },
      ),
    ).toBe(false);
  });
});
