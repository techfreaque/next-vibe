import { describe, expect, it } from "bun:test";

import { startsNewOutage } from "./logic";

const MINUTE_MS = 60_000;

describe("startsNewOutage", () => {
  const open = {
    alertBalanceUsd: 0.4,
    balanceUsd: 0,
    spentSinceUsd: 0.4,
    sinceAlertMs: 90 * MINUTE_MS,
  };

  it("keeps an unfunded outage open however long it lasts", () => {
    expect(startsNewOutage(open)).toBe(false);
  });

  it("sees a top-up that is still in the wallet or already spent", () => {
    expect(startsNewOutage({ ...open, balanceUsd: 5 })).toBe(true);
    expect(
      startsNewOutage({
        ...open,
        spentSinceUsd: 5.4,
        sinceAlertMs: 8 * MINUTE_MS,
      }),
    ).toBe(true);
  });

  it("falls back to the time gap when a balance is unreadable", () => {
    const unreadable = { ...open, balanceUsd: null };
    expect(
      startsNewOutage({ ...unreadable, sinceAlertMs: 20 * MINUTE_MS }),
    ).toBe(false);
    expect(startsNewOutage(unreadable)).toBe(true);
  });
});
