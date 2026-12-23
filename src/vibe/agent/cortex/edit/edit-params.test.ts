import { describe, expect, it } from "vitest";

import { resolveEditReplacement } from "./edit-params";

describe("resolveEditReplacement", () => {
  it("maps find + newContent to find + replace", () => {
    expect(
      resolveEditReplacement({ find: "a", newContent: "b" }),
    ).toStrictEqual({ replace: "b", newContent: undefined });
  });

  it("keeps an explicit replace untouched", () => {
    expect(
      resolveEditReplacement({ find: "a", replace: "c", newContent: "b" }),
    ).toStrictEqual({ replace: "c", newContent: "b" });
  });

  it("keeps line-range edits untouched", () => {
    expect(
      resolveEditReplacement({ startLine: 1, endLine: 2, newContent: "b" }),
    ).toStrictEqual({ replace: undefined, newContent: "b" });
    expect(
      resolveEditReplacement({
        find: "a",
        startLine: 1,
        endLine: 2,
        newContent: "b",
      }),
    ).toStrictEqual({ replace: undefined, newContent: "b" });
  });

  it("treats a startLine without endLine as a locator, not a range", () => {
    expect(
      resolveEditReplacement({ find: "a", startLine: 428, newContent: "b" }),
    ).toStrictEqual({ replace: "b", newContent: undefined });
  });

  it("keeps an empty replacement text valid", () => {
    expect(
      resolveEditReplacement({ find: "a", newContent: "" }),
    ).toStrictEqual({ replace: "", newContent: undefined });
  });

  it("maps startLine + endLine + replace to line-range newContent", () => {
    expect(
      resolveEditReplacement({ startLine: 203, endLine: 204, replace: "b" }),
    ).toStrictEqual({ replace: undefined, newContent: "b" });
    expect(
      resolveEditReplacement({ startLine: 203, endLine: 204, replace: "" }),
    ).toStrictEqual({ replace: undefined, newContent: "" });
  });

  it("leaves startLine + replace untouched when endLine is missing or find/newContent is present", () => {
    expect(
      resolveEditReplacement({ startLine: 203, replace: "b" }),
    ).toStrictEqual({ replace: "b", newContent: undefined });
    expect(
      resolveEditReplacement({
        find: "a",
        startLine: 203,
        endLine: 204,
        replace: "b",
      }),
    ).toStrictEqual({ replace: "b", newContent: undefined });
    expect(
      resolveEditReplacement({
        startLine: 203,
        endLine: 204,
        replace: "b",
        newContent: "c",
      }),
    ).toStrictEqual({ replace: "b", newContent: "c" });
  });
});
