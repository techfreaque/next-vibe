import { describe, expect, it } from "bun:test";

import {
  dateTimeInTimeZone,
  dayInTimeZone,
  isValidTimeZone,
  nextDay,
  normalizeTimeZone,
  startOfDayInTimeZone,
} from "./time-zone";

describe("normalizeTimeZone", () => {
  it("keeps valid IANA zones", () => {
    expect(normalizeTimeZone("Europe/Berlin")).toBe("Europe/Berlin");
    expect(normalizeTimeZone("UTC")).toBe("UTC");
  });

  it("maps browser placeholders and junk to UTC", () => {
    expect(isValidTimeZone("Etc/Unknown")).toBe(false);
    expect(normalizeTimeZone("Etc/Unknown")).toBe("UTC");
    expect(normalizeTimeZone("not a zone")).toBe("UTC");
    expect(normalizeTimeZone("")).toBe("UTC");
    expect(normalizeTimeZone(undefined)).toBe("UTC");
  });
});

describe("days in a time zone", () => {
  const evening = new Date("2026-12-31T23:30:00Z");

  it("reads the calendar day and clock where the person is", () => {
    expect(dayInTimeZone(evening, "America/Los_Angeles")).toBe("2026-12-31");
    expect(dayInTimeZone(evening, "Pacific/Auckland")).toBe("2027-01-01");
    expect(dateTimeInTimeZone(evening, "Pacific/Auckland")).toBe(
      "2027-01-01 12:30:00",
    );
    expect(dateTimeInTimeZone(evening, "Asia/Kolkata")).toBe(
      "2027-01-01 05:00:00",
    );
  });

  it("starts a day at the person's midnight", () => {
    const start = (day: string, zone: string): string =>
      startOfDayInTimeZone(day, zone).toISOString();
    expect(start("2026-12-27", "UTC")).toBe("2026-12-27T00:00:00.000Z");
    expect(start("2026-12-27", "America/Los_Angeles")).toBe(
      "2026-12-27T08:00:00.000Z",
    );
    expect(start("2026-12-27", "Pacific/Auckland")).toBe(
      "2026-12-26T11:00:00.000Z",
    );
    expect(start("2026-12-27", "Asia/Kathmandu")).toBe(
      "2026-12-26T18:15:00.000Z",
    );
    expect(start("2026-12-27", "Pacific/Kiritimati")).toBe(
      "2026-12-26T10:00:00.000Z",
    );
    expect(start("2026-12-27", "Etc/GMT+12")).toBe("2026-12-27T12:00:00.000Z");
  });

  it("follows clock changes, also where midnight itself is skipped", () => {
    const hours = (day: string, zone: string): number =>
      (startOfDayInTimeZone(nextDay(day), zone).getTime() -
        startOfDayInTimeZone(day, zone).getTime()) /
      3_600_000;
    expect(hours("2026-03-29", "Europe/Vienna")).toBe(23);
    expect(hours("2026-10-25", "Europe/Vienna")).toBe(25);
    expect(hours("2026-09-06", "America/Santiago")).toBe(23);
  });

  it("steps over month and year ends", () => {
    expect(nextDay("2026-12-31")).toBe("2027-01-01");
    expect(nextDay("2028-02-28")).toBe("2028-02-29");
  });
});
