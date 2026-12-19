import { describe, expect, it } from "bun:test";

import {
  isReactReentryError,
  reactReentryEvidence,
  reactReentryMetadata,
} from "./react-reentry-evidence";

describe("React #327 re-entry evidence (prod 0EVDWWtoon_G3Zkc)", () => {
  it("matches only React error #327", () => {
    expect(
      isReactReentryError(
        "Minified React error #327; visit https://react.dev/errors/327 for the full message",
      ),
    ).toBe(true);
    expect(
      isReactReentryError("Minified React error #418; visit https://react.dev"),
    ).toBe(false);
    expect(reactReentryMetadata("Minified React error #418; x")).toEqual({});
  });

  it("lists the page events just before the error, newest first, and drops old ones", () => {
    const events = new Map([
      ["blur", 698_800],
      ["resize", 699_000],
      ["pageshow", 100],
      ["visibilitychange", 699_500],
    ] as const);
    const evidence = reactReentryEvidence(700_000, events, false);
    expect(evidence.documentHasFocus).toBe(false);
    expect(evidence.msSincePageEvents).toEqual({
      visibilitychange: 500,
      resize: 1_000,
      blur: 1_200,
    });
    expect(Object.keys(evidence.msSincePageEvents)).toEqual([
      "visibilitychange",
      "resize",
      "blur",
    ]);
  });
});
