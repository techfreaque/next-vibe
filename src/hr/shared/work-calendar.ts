import { WorkWeekday, type WorkWeekdayCode } from "../enum";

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

/** The next calendar week, Monday through Sunday, in stored calendar days. */
export function nextWeekBounds(today: Date = new Date()): {
  start: string;
  end: string;
} {
  const utcDay = Date.UTC(
    today.getUTCFullYear(),
    today.getUTCMonth(),
    today.getUTCDate(),
  );
  const weekday = (today.getUTCDay() + 6) % 7;
  const monday = utcDay + (7 - weekday) * DAY_MS;
  const sunday = monday + 6 * DAY_MS;
  return {
    start: new Date(monday).toISOString().slice(0, 10),
    end: new Date(sunday).toISOString().slice(0, 10),
  };
}

export interface WorkCalendar {
  workWeek: readonly WorkWeekdayCode[] | null;
  extraWorkDays: readonly string[];
  daysOff: readonly string[];
}

/** Count calendar days on duty. A specific date takes priority over the recurring week. */
export function countWorkingDays(
  startDate: string,
  endDate: string,
  calendar?: WorkCalendar,
): number {
  const start = Date.parse(`${startDate}T00:00:00Z`);
  const end = Date.parse(`${endDate}T00:00:00Z`);
  if (!Number.isFinite(start) || !Number.isFinite(end) || end < start) {
    return 0;
  }
  const recurring = new Set(calendar?.workWeek ?? DEFAULT_WORK_WEEK);
  const isRecurringDay = (time: number): boolean =>
    recurring.has(UTC_WEEKDAYS[new Date(time).getUTCDay()]);
  const span = (end - start) / DAY_MS + 1;
  let days = Math.floor(span / 7) * recurring.size;
  for (let offset = 0; offset < span % 7; offset += 1) {
    if (isRecurringDay(start + offset * DAY_MS)) {
      days += 1;
    }
  }

  const daysOff = new Set(calendar?.daysOff);
  for (const date of daysOff) {
    if (
      date >= startDate &&
      date <= endDate &&
      isRecurringDay(Date.parse(date))
    ) {
      days -= 1;
    }
  }
  for (const date of new Set(calendar?.extraWorkDays)) {
    if (
      date >= startDate &&
      date <= endDate &&
      !daysOff.has(date) &&
      !isRecurringDay(Date.parse(date))
    ) {
      days += 1;
    }
  }
  return days;
}
