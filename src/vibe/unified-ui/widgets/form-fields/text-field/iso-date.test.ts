import { describe, expect, it } from "bun:test";
import { z } from "zod";

import { parseFormDate } from "../_shared/date-value";
import { isIsoDateSchema, isoDayFromPickerDate } from "./iso-date";

describe("isIsoDateSchema", () => {
  it("detects calendar-day schemas inside wrappers", () => {
    expect(isIsoDateSchema(z.iso.date())).toBe(true);
    expect(isIsoDateSchema(z.iso.date().optional())).toBe(true);
    expect(isIsoDateSchema(z.iso.date().nullable().optional())).toBe(true);
    expect(isIsoDateSchema(z.iso.date().default("2026-01-05"))).toBe(true);
    expect(
      isIsoDateSchema(z.iso.date().refine((day) => day >= "1900-01-01")),
    ).toBe(true);
  });

  it("leaves plain text and datetimes alone", () => {
    expect(isIsoDateSchema(z.string())).toBe(false);
    expect(isIsoDateSchema(z.iso.datetime())).toBe(false);
    expect(isIsoDateSchema(undefined)).toBe(false);
  });
});

describe("isoDayFromPickerDate", () => {
  it("round-trips a calendar day through the picker", () => {
    expect(isoDayFromPickerDate(parseFormDate("2026-01-05"))).toBe(
      "2026-01-05",
    );
  });

  it("keeps an empty or broken pick empty", () => {
    expect(isoDayFromPickerDate(undefined)).toBeUndefined();
    expect(isoDayFromPickerDate(new Date(Number.NaN))).toBeUndefined();
  });
});
