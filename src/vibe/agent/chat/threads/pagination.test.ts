import { describe, expect, it } from "bun:test";

import definitions from "./definition";

describe("thread list pagination", () => {
  const { requestSchema } = definitions.GET;

  it("rejects fractional SQL limits and offsets", () => {
    expect(requestSchema.safeParse({ limit: "1.5" }).success).toBe(false);
    expect(requestSchema.safeParse({ page: "1.5" }).success).toBe(false);
  });

  it("accepts integer query values and keeps the existing defaults", () => {
    expect(requestSchema.parse({ page: "2", limit: "3" })).toMatchObject({
      page: 2,
      limit: 3,
    });
    expect(requestSchema.parse({})).toMatchObject({ page: 1, limit: 20 });
  });
});
