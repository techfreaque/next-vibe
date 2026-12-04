import { describe, expect, it } from "bun:test";

import {
  browserStackEvidence,
  isPagehideCancelledResource,
} from "./global-error-listeners";

it("distinguishes extension, application, native, and repeating frames", () => {
  expect(browserStackEvidence([
    "RangeError: fixture",
    "    at recurse (https://example.test/_next/static/chunks/test.js:1:20)",
    "    at recurse (https://example.test/_next/static/chunks/test.js:1:20)",
    "probe@chrome-extension://fixture/script.js:1:5",
    "map@[native code]",
    "after@https://example.test/page:12:8",
  ].join("\n"))).toEqual({
    applicationFrames: 2,
    extensionFrames: 1,
    nativeFrames: 1,
    otherFrames: 1,
    longestRepeatedFrame: 2,
  });
});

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
