import { describe, expect, test } from "bun:test";

import { readClientRequestId } from "./repository";

describe("readClientRequestId", () => {
  test("keeps a client uuid and rejects anything else", () => {
    const id = "4f6c2a1e-9b0d-4c7e-8a55-1d2e3f405162";
    expect(readClientRequestId(id)).toBe(id);
    expect(readClientRequestId(undefined)).toBeUndefined();
    expect(readClientRequestId(42)).toBeUndefined();
    expect(readClientRequestId("short")).toBeUndefined();
    expect(readClientRequestId("has space and ' quote 1234")).toBeUndefined();
    expect(readClientRequestId("x".repeat(65))).toBeUndefined();
  });
});
