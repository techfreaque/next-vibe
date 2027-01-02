/**
 * A working day from its recorded begin, end and breaks, held against the
 * country's rules. Client-safe: the time forms show the same numbers.
 */

import type { WorkingTimeRules } from "./country-rules";

const DAY_MINUTES = 24 * 60;

/** "7:30" or "07:30:00" as "07:30"; null for anything that is no time. */
export function clockTime(value: string | null | undefined): string | null {
  const match = /^([01]?\d|2[0-3]):([0-5]\d)(?::00)?$/.exec(
    value?.trim() ?? "",
  );
  return match?.[1] && match[2]
    ? `${match[1].padStart(2, "0")}:${match[2]}`
    : null;
}

function minuteOf(time: string): number {
  return Number(time.slice(0, 2)) * 60 + Number(time.slice(3, 5));
}

/** One stretch of work. An end at or before the begin is on the next day. */
export interface Shift {
  startTime: string;
  endTime: string;
  breakMinutes: number;
}

/** Begin and end as minutes from the day's midnight. */
export function shiftSpan({ startTime, endTime }: Shift): [number, number] {
  const start = minuteOf(startTime);
  const end = minuteOf(endTime);
  return [start, end > start ? end : end + DAY_MINUTES];
}

/** Minutes worked: from begin to end without the breaks. */
export function workedMinutes(shift: Shift): number {
  const [start, end] = shiftSpan(shift);
  return end - start - shift.breakMinutes;
}

/** Minutes as hours, at the two decimals an entry stores. */
export function hoursFromMinutes(minutes: number): number {
  return Math.round(minutes / 0.6) / 100;
}

/** Whether two shifts, the second `dayOffset` days later, share any time. */
export function shiftsOverlap(
  first: Shift,
  second: Shift,
  dayOffset: number,
): boolean {
  const [start, end] = shiftSpan(first);
  const [otherStart, otherEnd] = shiftSpan(second);
  const shifted = dayOffset * DAY_MINUTES;
  return start < otherEnd + shifted && otherStart + shifted < end;
}

export type DayFinding =
  | { kind: "breakShort"; taken: number; required: number; over: number }
  | { kind: "dayLong"; worked: number; max: number }
  | { kind: "restShort"; rested: number; required: number };

export interface WorkedDay {
  /** The day's entries with begin and end. */
  shifts: readonly Shift[];
  /** Hours of the day entered without begin and end. */
  untimedHours: number;
  /** The entries with times of the calendar day before. */
  previousShifts: readonly Shift[];
}

/** The break a day of this length owes under the country's rules. */
export function owedBreak(
  worked: number,
  rules: WorkingTimeRules,
): WorkingTimeRules["breaks"][number] | undefined {
  return rules.breaks.findLast((rule) =>
    rule.atLeast ? worked >= rule.hours * 60 : worked > rule.hours * 60,
  );
}

/** What a day with recorded times misses. Days without times are not judged. */
export function dayFindings(
  { shifts, untimedHours, previousShifts }: WorkedDay,
  rules: WorkingTimeRules,
): DayFinding[] {
  if (shifts.length === 0) {
    return [];
  }
  const spans = shifts
    .map((shift) => ({ shift, span: shiftSpan(shift) }))
    .toSorted((a, b) => a.span[0] - b.span[0]);
  let worked = Math.round(untimedHours * 60);
  let breaks = 0;
  let lastEnd: number | undefined;
  for (const { shift, span } of spans) {
    worked += workedMinutes(shift);
    breaks += shift.breakMinutes;
    // A pause between two entries is a break as well.
    const gap = lastEnd === undefined ? 0 : span[0] - lastEnd;
    if (gap >= (rules.breakPartMinutes ?? 1)) {
      breaks += gap;
    }
    lastEnd = Math.max(lastEnd ?? span[1], span[1]);
  }
  const findings: DayFinding[] = [];
  const owed = owedBreak(worked, rules);
  if (owed && breaks < owed.minutes) {
    findings.push({
      kind: "breakShort",
      taken: breaks,
      required: owed.minutes,
      over: owed.hours,
    });
  }
  if (rules.maxDayHours !== undefined && worked > rules.maxDayHours * 60) {
    findings.push({
      kind: "dayLong",
      worked: hoursFromMinutes(worked),
      max: rules.maxDayHours,
    });
  }
  if (previousShifts.length > 0 && spans[0]) {
    const previousEnd = Math.max(
      ...previousShifts.map((shift) => shiftSpan(shift)[1]),
    );
    const rested = spans[0].span[0] + DAY_MINUTES - previousEnd;
    if (rested < rules.restHours * 60) {
      findings.push({
        kind: "restShort",
        rested: hoursFromMinutes(rested),
        required: rules.restHours,
      });
    }
  }
  return findings;
}
