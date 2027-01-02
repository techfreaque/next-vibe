import { describe, expect, it } from "bun:test";

import { workingTimeRules } from "./country-rules";
import {
  clockTime,
  dayFindings,
  type Shift,
  shiftsOverlap,
  workedMinutes,
} from "./working-time";

const german = workingTimeRules({ country: "DE", region: null });
const shift = (
  startTime: string,
  endTime: string,
  breakMinutes = 0,
): Shift => ({ startTime, endTime, breakMinutes });
const day = (
  shifts: Shift[],
  previousShifts: Shift[] = [],
): ReturnType<typeof dayFindings> =>
  german
    ? dayFindings({ shifts, previousShifts, untimedHours: 0 }, german)
    : [];

describe("working time", () => {
  it("reads clock times and counts a night shift over midnight", () => {
    expect(clockTime("7:05")).toBe("07:05");
    expect(clockTime("07:05:00")).toBe("07:05");
    expect(clockTime("24:00")).toBeNull();
    expect(workedMinutes(shift("22:00", "06:00", 30))).toBe(450);
    expect(
      shiftsOverlap(shift("22:00", "06:00"), shift("05:00", "09:00"), 1),
    ).toBe(true);
    expect(
      shiftsOverlap(shift("07:00", "12:00"), shift("12:00", "16:00"), 0),
    ).toBe(false);
  });

  it("asks for the German breaks, counting a gap between entries", () => {
    expect(day([shift("07:00", "13:00")])).toEqual([]);
    expect(day([shift("07:00", "13:15")])).toEqual([
      { kind: "breakShort", taken: 0, required: 30, over: 6 },
    ]);
    expect(day([shift("07:00", "17:15", 30)])).toEqual([
      { kind: "breakShort", taken: 30, required: 45, over: 9 },
    ]);
    expect(day([shift("07:00", "12:00"), shift("12:45", "16:00")])).toEqual([]);
  });

  it("notes a long day and a short night", () => {
    expect(day([shift("06:00", "17:30", 45)])).toEqual([
      { kind: "dayLong", worked: 10.75, max: 10 },
    ]);
    expect(
      day([shift("06:00", "10:00")], [shift("12:00", "20:00", 30)]),
    ).toEqual([{ kind: "restShort", rested: 10, required: 11 }]);
  });

  it("has no rule for a country it does not know", () => {
    expect(workingTimeRules({ country: "CH", region: null })).toBeUndefined();
  });
});
