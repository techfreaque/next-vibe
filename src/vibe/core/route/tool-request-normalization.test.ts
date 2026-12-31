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

  it("reads a file format by its extension, MIME type or case (prod e3NJXFh6)", () => {
    const image = z.object({ format: z.enum(["png", "webp", "jpeg"]) });
    for (const sent of ["jpg", "JPG", ".jpg", "image/jpeg", "JPEG"]) {
      expect(normalizeToolRequestData({ format: sent }, image).format).toBe(
        "jpeg",
      );
    }
    for (const format of ["gif", "image", ""]) {
      const sent = { format };
      expect(normalizeToolRequestData(sent, image)).toBe(sent);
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

  it("reads a plain decimal as the number it is (prod Izgxju6e)", () => {
    const numbers = z.object({
      reqid: z.number().optional(),
      limit: z.coerce.number().int().max(50).default(10),
      code: z.string(),
    });
    expect(
      normalizeToolRequestData(
        { reqid: " 41 ", limit: "20", code: "41" },
        numbers,
      ),
    ).toEqual({ reqid: 41, limit: 20, code: "41" });
    for (const reqid of ["", "041", "1e3", "0x1f", "4 1", "90071992547409931"]) {
      const sent = { reqid };
      expect(normalizeToolRequestData(sent, numbers)).toBe(sent);
    }
    for (const limit of ["2.5", "51"]) {
      const sent = { limit };
      expect(normalizeToolRequestData(sent, numbers)).toBe(sent);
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
