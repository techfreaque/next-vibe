import { describe, expect, it } from "bun:test";

import { dateSchema } from "./common.schema";

describe("dateSchema", () => {
  it("refuses a day that does not exist", () => {
    for (const text of ["32.13.2027", "2027-02-31", "", "soon"]) {
      expect(dateSchema.safeParse(text).success).toBe(false);
    }
  });

  it("reads days, moments, quoted moments and timestamps", () => {
    for (const value of [
      "2028-02-29",
      "2027-01-05T10:00:00.000Z",
      '"2027-01-05T00:00:00.000Z"',
      new Date(0),
      1_800_000_000_000,
    ]) {
      expect(dateSchema.safeParse(value).success).toBe(true);
    }
  });
});
