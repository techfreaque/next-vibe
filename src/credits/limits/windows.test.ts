import { describe, expect, it } from "bun:test";

import { LimitWindow } from "./enum";
import { limitPeriod } from "./windows";

const iso = (
  window: Parameters<typeof limitPeriod>[0],
  now: string,
  zone: string,
): string[] => {
  const { startsAt, resetsAt } = limitPeriod(window, new Date(now), zone);
  return [startsAt.toISOString(), resetsAt.toISOString()];
};

describe("limit periods", () => {
  it("starts a day at midnight of the installation", () => {
    expect(
      iso(LimitWindow.DAY, "2026-12-30T23:30:00Z", "Europe/Berlin"),
    ).toEqual(["2026-12-30T23:00:00.000Z", "2026-12-31T23:00:00.000Z"]);
  });

  it("starts a week on Monday, also on a Sunday and over a new year", () => {
    expect(
      iso(LimitWindow.WEEK, "2027-01-03T12:00:00Z", "Europe/Berlin"),
    ).toEqual(["2026-12-27T23:00:00.000Z", "2027-01-03T23:00:00.000Z"]);
    expect(iso(LimitWindow.WEEK, "2027-01-04T00:00:00Z", "UTC")).toEqual([
      "2027-01-04T00:00:00.000Z",
      "2027-01-11T00:00:00.000Z",
    ]);
  });

  it("starts a month on the 1st, also on the 31st", () => {
    expect(
      iso(LimitWindow.MONTH, "2026-12-31T22:59:00Z", "Europe/Berlin"),
    ).toEqual(["2026-11-30T23:00:00.000Z", "2026-12-31T23:00:00.000Z"]);
    expect(iso(LimitWindow.MONTH, "2027-01-31T10:00:00Z", "UTC")).toEqual([
      "2027-01-01T00:00:00.000Z",
      "2027-02-01T00:00:00.000Z",
    ]);
  });

  it("keeps the day whole when the clocks change", () => {
    expect(
      iso(LimitWindow.DAY, "2027-03-28T12:00:00Z", "Europe/Berlin"),
    ).toEqual(["2027-03-27T23:00:00.000Z", "2027-03-28T22:00:00.000Z"]);
  });
});
