import { describe, expect, it } from "bun:test";
import { z } from "zod";

import { normalizeToolRequestData } from "./tool-request-normalization";

const schema = z.object({
  title: z.string().optional(),
  userRequested: z.boolean().optional(),
  aspectRatio: z.enum(["1:1", "16:9", "auto"]).optional(),
});

describe("texts with one reading in a typed field", () => {
  it("reads yes/no texts and other spellings of a listed ratio", () => {
    expect(
      normalizeToolRequestData(
        { title: "true", userRequested: "True", aspectRatio: "16/9" },
        schema,
      ),
    ).toEqual({ title: "true", userRequested: true, aspectRatio: "16:9" });
    for (const ratio of ["16x9", "16 : 9"]) {
      expect(
        normalizeToolRequestData({ aspectRatio: ratio }, schema).aspectRatio,
      ).toBe("16:9");
    }
  });

  it("leaves every other value for validation", () => {
    const sent = { userRequested: "yes", aspectRatio: "5:4" };
    expect(normalizeToolRequestData(sent, schema)).toBe(sent);
  });
});
