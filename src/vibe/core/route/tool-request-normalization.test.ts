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

  it("takes the nearest listed ratio (prod zyn4TM-q)", () => {
    const list = z.object({
      aspectRatio: z.enum(["1:1", "16:9", "9:16", "2:3", "4:3", "auto"]),
    });
    for (const [sent, nearest] of [
      ["1:2", "9:16"],
      ["1024x768", "4:3"],
      ["auto", "auto"],
    ]) {
      expect(
        normalizeToolRequestData({ aspectRatio: sent }, list).aspectRatio,
      ).toBe(nearest);
    }
  });

  it("leaves every other value for validation", () => {
    for (const aspectRatio of ["wide", "0:4"]) {
      const sent = { userRequested: "yes", aspectRatio };
      expect(normalizeToolRequestData(sent, schema)).toBe(sent);
    }
    const plain = { mode: "1:2" };
    expect(
      normalizeToolRequestData(plain, z.object({ mode: z.enum(["a", "b"]) })),
    ).toBe(plain);
  });
});
