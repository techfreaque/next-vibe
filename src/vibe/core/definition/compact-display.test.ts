import { describe, expect, it } from "bun:test";

import { resolveCompactDisplay } from "./compact-display";

describe("resolveCompactDisplay", () => {
  it("is a row without a rule", () => {
    expect(resolveCompactDisplay(undefined, "done")).toBe("row");
  });
  it("never hides a call that failed or was stopped", () => {
    expect(resolveCompactDisplay("hidden", "done")).toBe("hidden");
    expect(resolveCompactDisplay("hidden", "failed")).toBe("row");
    expect(resolveCompactDisplay("hidden", "stopped")).toBe("row");
  });
});
