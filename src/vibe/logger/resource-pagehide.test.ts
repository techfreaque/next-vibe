import { describe, expect, it } from "bun:test";

import { isPagehideCancelledResource } from "./global-error-listeners";

describe("isPagehideCancelledResource", () => {
  it("recognizes browser-aborted subresources when pagehide interrupts loading", () => {
    expect(
      isPagehideCancelledResource({
        responseSource: "never-sent",
        responseStatus: 0,
        resourceTimingPhase: "no-request-start",
      }),
    ).toBe(true);
    expect(
      isPagehideCancelledResource({
        responseSource: null,
        responseStatus: 0,
        resourceTimingPhase: "opaque",
      }),
    ).toBe(true);
    expect(
      isPagehideCancelledResource({
        responseSource: null,
        responseStatus: null,
        resourceTimingPhase: "unavailable",
      }),
    ).toBe(true);
  });

  it("keeps real HTTP asset errors as warnings even if pagehide interrupts recheck", () => {
    expect(
      isPagehideCancelledResource({
        responseSource: "edge",
        responseStatus: 404,
        resourceTimingPhase: "response",
      }),
    ).toBe(false);
    expect(
      isPagehideCancelledResource({
        responseSource: "edge",
        responseStatus: 502,
        resourceTimingPhase: "response",
      }),
    ).toBe(false);
  });
});
