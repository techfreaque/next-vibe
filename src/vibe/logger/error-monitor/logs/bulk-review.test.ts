import { describe, expect, test } from "bun:test";

import { matchingBulkReview } from "./bulk-review";

const reviewed = ["fingerprint-a", "fingerprint-b"];
const displayed = (...fingerprints: string[]): { fingerprint: string }[] =>
  fingerprints.map((fingerprint) => ({ fingerprint }));

describe("bulk error log review", () => {
  test("returns the reviewed fingerprints when the displayed page matches", () => {
    expect(matchingBulkReview(reviewed, displayed(...reviewed))).toBe(
      reviewed,
    );
  });

  test("requires a fresh review when a same-sized page contains different fingerprints", () => {
    expect(
      matchingBulkReview(
        reviewed,
        displayed("fingerprint-a", "fingerprint-c"),
      ),
    ).toBeNull();
  });

  test("requires a fresh review when results change order or disappear", () => {
    expect(
      matchingBulkReview(
        reviewed,
        displayed("fingerprint-b", "fingerprint-a"),
      ),
    ).toBeNull();
    expect(matchingBulkReview(reviewed, displayed("fingerprint-a"))).toBeNull();
    expect(matchingBulkReview(reviewed, undefined)).toBeNull();
    expect(matchingBulkReview(null, displayed(...reviewed))).toBeNull();
  });
});
