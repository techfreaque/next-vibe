import { describe, expect, it } from "bun:test";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { z } from "zod";

import { rangeProblem } from "./number-range";

const reading = z.coerce.number().int().min(0).max(5_000_000);
const problem = (
  schema: z.ZodType,
  value: string | number | null | undefined,
  left = false,
): string | undefined => rangeProblem(schema, value, left, defaultLocale);

describe("rangeProblem", () => {
  it("names a limit while typing, with separators", () => {
    expect(problem(reading, "50000000")).toContain("5,000,000");
    expect(problem(reading.optional(), 5_000_001)).toContain("5,000,000");
  });

  it("says nothing about a value that can still grow into the range", () => {
    const year = z.number().min(2000).max(2100);
    expect(problem(year, 2)).toBeUndefined();
    expect(problem(year, 2, true)).toContain("2000");
    expect(problem(reading, -1)).toBeDefined();
  });

  it("leaves an empty or unreadable box to the other messages", () => {
    for (const value of ["", null, undefined, Number.NaN]) {
      expect(problem(reading, value, true)).toBeUndefined();
    }
  });
});
