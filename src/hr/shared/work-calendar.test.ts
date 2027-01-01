/** Public holidays per country and what leave over them costs. */

import { describe, expect, it } from "bun:test";

import { WorkWeekday } from "../enum";
import { holidayCoverage, publicHolidays, workplaceOf } from "./country-rules";
import {
  countLeaveDays,
  nextWeekBounds,
  weekOf,
  type WorkSchedule,
} from "./work-calendar";

const USUAL_WEEK: WorkSchedule = { workWeek: null, extraWorkDays: [], daysOff: [] };
const GERMANY = { country: "DE", region: null };

describe("public holidays", () => {
  it("finds the days that move with Easter", () => {
    expect(publicHolidays(GERMANY, "2026-03-01", "2026-06-30")).toEqual([
      "2026-04-03",
      "2026-04-06",
      "2026-05-01",
      "2026-05-14",
      "2026-05-25",
    ]);
    expect(publicHolidays(GERMANY, "2027-03-01", "2027-03-31")).toEqual([
      "2027-03-26",
      "2027-03-29",
    ]);
  });

  it("adds the days of the state the company names, in any spelling", () => {
    for (const region of ["Bayern", "bavaria", " BY "]) {
      const workplace = { country: "DE", region };
      expect(publicHolidays(workplace, "2027-01-02", "2027-01-31")).toEqual([
        "2027-01-06",
      ]);
      expect(holidayCoverage(workplace)).toBe("FULL");
    }
    expect(
      publicHolidays(
        { country: "DE", region: "Sachsen" },
        "2026-11-02",
        "2026-11-30",
      ),
    ).toEqual(["2026-11-18"]);
    expect(holidayCoverage(GERMANY)).toBe("REGION_UNKNOWN");
  });

  it("follows the years a law changed a day", () => {
    const slovakia = { country: "SK", region: null };
    expect(publicHolidays(slovakia, "2026-05-02", "2026-05-31")).toEqual([]);
    expect(publicHolidays(slovakia, "2027-05-02", "2027-05-31")).toEqual([
      "2027-05-08",
    ]);
    expect(publicHolidays(slovakia, "2026-11-02", "2026-11-30")).toEqual([]);
  });

  it("borrows no calendar for a country without one", () => {
    const unknown = { country: "US", region: null };
    expect(publicHolidays(unknown, "2027-01-01", "2027-12-31")).toEqual([]);
    expect(holidayCoverage(unknown)).toBe("MISSING");
  });

  it("uses the company's region only in the company's country", () => {
    const company = { country: "DE", region: "Bayern" };
    expect(workplaceOf(null, company)).toEqual(company);
    expect(workplaceOf("AT", company)).toEqual({ country: "AT", region: null });
  });
});

describe("leave days", () => {
  it("does not charge public holidays and weekends", () => {
    expect(
      countLeaveDays("2026-12-24", "2027-01-03", USUAL_WEEK, GERMANY),
    ).toEqual({ days: 5, holidays: ["2026-12-25", "2027-01-01"] });
  });

  it("lets a dated shift on a holiday win, and a dated day off over both", () => {
    const shift = { ...USUAL_WEEK, extraWorkDays: ["2027-01-01"] };
    const count = (schedule: WorkSchedule): number =>
      countLeaveDays("2027-01-01", "2027-01-01", schedule, GERMANY).days;
    expect(count(shift)).toBe(1);
    expect(count({ ...shift, daysOff: ["2027-01-01"] })).toBe(0);
  });

  it("counts a week of its own", () => {
    expect(
      countLeaveDays(
        "2027-01-04",
        "2027-01-17",
        { ...USUAL_WEEK, workWeek: [WorkWeekday.SATURDAY, WorkWeekday.SUNDAY] },
        GERMANY,
      ).days,
    ).toBe(4);
  });
});

describe("weeks", () => {
  it("runs from Monday to Sunday over a new year", () => {
    expect(weekOf("2027-01-01")).toEqual([
      "2026-12-28",
      "2026-12-29",
      "2026-12-30",
      "2026-12-31",
      "2027-01-01",
      "2027-01-02",
      "2027-01-03",
    ]);
    expect(nextWeekBounds(new Date("2027-01-03T12:00:00Z"))).toEqual({
      start: "2027-01-04",
      end: "2027-01-10",
    });
  });
});
