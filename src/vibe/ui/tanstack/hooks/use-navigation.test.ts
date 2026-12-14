/**
 * TanStack re-serializes repeated query keys as one JSON array value;
 * useSearchParams must expand them back like the browser URL (Next.js).
 */

import { describe, expect, it } from "vitest";

import { toUrlSearchParams } from "./use-navigation";

describe("toUrlSearchParams", () => {
  it("expands a TanStack JSON array back into repeated keys", () => {
    const params = toUrlSearchParams(
      "?payment=%5B%22success%22%2C%22pay_1%22%5D&type=credits&status=success",
    );
    expect(params.get("payment")).toBe("success");
    expect(params.getAll("payment")).toEqual(["success", "pay_1"]);
    expect(params.get("type")).toBe("credits");
    expect(params.get("status")).toBe("success");
  });

  it("keeps plain and non-array bracket values as they are", () => {
    const params = toUrlSearchParams("?q=%5Bnot+json&n=2");
    expect(params.get("q")).toBe("[not json");
    expect(params.get("n")).toBe("2");
  });
});
