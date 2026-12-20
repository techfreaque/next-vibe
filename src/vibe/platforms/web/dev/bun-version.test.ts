import { describe, expect, it } from "bun:test";

import { declaredBunVersion, isBunOlderThan } from "./bun-version";

describe("dev Bun version check", () => {
  it("reads the declared Bun from packageManager", () => {
    expect(declaredBunVersion('{ "packageManager": "bun@1.4.4" }')).toBe(
      "1.4.4",
    );
    expect(declaredBunVersion('{ "packageManager": "npm@10.0.0" }')).toBe(
      undefined,
    );
  });

  it("compares releases numerically", () => {
    expect(isBunOlderThan("1.3.14", "1.4.4")).toBe(true);
    expect(isBunOlderThan("1.4.4", "1.4.4")).toBe(false);
    expect(isBunOlderThan("1.10.0", "1.4.4")).toBe(false);
    expect(isBunOlderThan("1.5.0", "1.4.4")).toBe(false);
  });
});
