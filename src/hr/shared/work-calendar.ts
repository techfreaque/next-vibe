import { WorkWeekday, type WorkWeekdayCode } from "../enum";
import { publicHolidays, type Workplace } from "./country-rules";

export const DEFAULT_WORK_WEEK = [
  WorkWeekday.MONDAY,
  WorkWeekday.TUESDAY,
  WorkWeekday.WEDNESDAY,
  WorkWeekday.THURSDAY,
  WorkWeekday.FRIDAY,
];

const UTC_WEEKDAYS = [
  WorkWeekday.SUNDAY,
  ...DEFAULT_WORK_WEEK,
  WorkWeekday.SATURDAY,
];

const DAY_MS = 86_400_000;

function timeOf(day: string): number {
  return Date.parse(`${day}T00:00:00Z`);
}

/** The calendar day `days` after `day`. */
export function addDays(day: string, days: number): string {
  return new Date(timeOf(day) + days * DAY_MS).toISOString().slice(0, 10);
}

/** The seven days, Monday first, of the week `day` lies in. */
export function weekOf(day: string): string[] {
  const weekday = (new Date(timeOf(day)).getUTCDay() + 6) % 7;
  return [0, 1, 2, 3, 4, 5, 6].map((index) => addDays(day, index - weekday));
}

/** The next calendar week, Monday through Sunday, in stored calendar days. */
export function nextWeekBounds(today: Date = new Date()): {
  start: string;
  end: string;
} {
  const week = weekOf(addDays(today.toISOString().slice(0, 10), 7));
  return { start: week[0], end: week[6] };
}

/** The dates and weekdays an employee record carries. */
export interface WorkSchedule {
  workWeek: readonly WorkWeekdayCode[] | null;
  extraWorkDays: readonly string[];
  daysOff: readonly string[];
}

export type DayDuty = "WORK" | "HOLIDAY" | "FREE";

/**
 * Whether somebody is on duty on each day of a period. A dated day off wins
 * over a dated shift, that wins over a public holiday, and that over the
 * usual week.
 */
export function dutyOn(
  startDate: string,
  endDate: string,
  schedule: WorkSchedule,
  workplace: Workplace,
): (day: string) => DayDuty {
  const holidays = new Set(publicHolidays(workplace, startDate, endDate));
  const recurring = new Set(schedule.workWeek ?? DEFAULT_WORK_WEEK);
  const daysOff = new Set(schedule.daysOff);
  const shifts = new Set(schedule.extraWorkDays);
  return (day) => {
    if (daysOff.has(day)) {
      return "FREE";
    }
    if (shifts.has(day)) {
      return "WORK";
    }
    if (!recurring.has(UTC_WEEKDAYS[new Date(timeOf(day)).getUTCDay()])) {
      return "FREE";
    }
    return holidays.has(day) ? "HOLIDAY" : "WORK";
  };
}

/** Longest leave that can be entered, and so counted: ten years. */
const LONGEST_PERIOD = 3660;

/** The workdays of a period, and the public holidays that are none. */
export function countLeaveDays(
  startDate: string,
  endDate: string,
  schedule: WorkSchedule,
  workplace: Workplace,
): { days: number; holidays: string[] } {
  const span = (timeOf(endDate) - timeOf(startDate)) / DAY_MS + 1;
  const counted: { days: number; holidays: string[] } = {
    days: 0,
    holidays: [],
  };
  if (!Number.isFinite(span) || span < 1 || span > LONGEST_PERIOD) {
    return counted;
  }
  const duty = dutyOn(startDate, endDate, schedule, workplace);
  for (let index = 0; index < span; index += 1) {
    const day = addDays(startDate, index);
    const state = duty(day);
    if (state === "WORK") {
      counted.days += 1;
    } else if (state === "HOLIDAY") {
      counted.holidays.push(day);
    }
  }
  return counted;
}
