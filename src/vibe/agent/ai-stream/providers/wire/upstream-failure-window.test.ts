import { beforeEach, describe, expect, it } from "bun:test";

import {
  recordUpstreamStreamFailure,
  resetUpstreamFailureWindow,
  UPSTREAM_FAILURE_WINDOW_MS,
} from "./upstream-failure-window";

describe("recordUpstreamStreamFailure", () => {
  beforeEach(() => {
    resetUpstreamFailureWindow();
  });

  it("counts one provider's failures apart from the others", () => {
    recordUpstreamStreamFailure("OpenUncensored", 1_000);
    recordUpstreamStreamFailure("NanoGPT", 2_000);
    const snapshot = recordUpstreamStreamFailure("OpenUncensored", 3_000);

    expect(snapshot.sameProvider).toBe(2);
    expect(snapshot.otherProviders).toBe(1);
    expect(snapshot.otherProviderNames).toEqual(["NanoGPT"]);
  });

  it("forgets failures older than the window", () => {
    recordUpstreamStreamFailure("NanoGPT", 1_000);
    const snapshot = recordUpstreamStreamFailure(
      "OpenUncensored",
      1_000 + UPSTREAM_FAILURE_WINDOW_MS + 1,
    );

    expect(snapshot.sameProvider).toBe(1);
    expect(snapshot.otherProviders).toBe(0);
  });
});
