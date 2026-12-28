import { describe, expect, it } from "bun:test";
import { z } from "zod";

import { parseFormDate } from "../_shared/date-value";
import {
  isDateFormatExample,
  isIsoDateSchema,
  isoDayFromPickerDate,
  withoutDateFormat,
} from "./iso-date";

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

  it("detects a day written as a pattern or with an empty choice", () => {
    const day = z
      .string()
      .trim()
      .regex(/^\d{4}-\d{2}-\d{2}$/);
    expect(isIsoDateSchema(day)).toBe(true);
    expect(isIsoDateSchema(day.optional())).toBe(true);
    expect(
      isIsoDateSchema(z.union([z.iso.date(), z.literal("")]).optional()),
    ).toBe(true);
    expect(isIsoDateSchema(z.string().regex(/^\d{4}-\d{2}$/))).toBe(false);
    expect(isIsoDateSchema(z.string().regex(/^[\d-]+$/))).toBe(false);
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

it("shows a calendar field without the typing format", () => {
  expect(withoutDateFormat("Start date (YYYY-MM-DD)")).toBe("Start date");
  expect(withoutDateFormat("Startdatum (JJJJ-MM-TT)")).toBe("Startdatum");
  expect(withoutDateFormat("Price (net)")).toBe("Price (net)");
  expect(isDateFormatExample("2026-12-31")).toBe(true);
  expect(isDateFormatExample("Today")).toBe(false);
});
