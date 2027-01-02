import type { CountryLanguage } from "next-vibe/core/i18n/core/config";

import { TeamDayState, TimeOffRequestStatus } from "@/hr/enum";
import { publicHolidays } from "@/hr/shared/country-rules";
import { nextWeekBounds, weekOf } from "@/hr/shared/work-calendar";
import { PlanClash } from "@/projects/enum";
import type { WeekPlanResponseOutput } from "@/projects/plan/week/definition";

import { companySamples, PEOPLE, PROJECTS } from "./app-samples";
import { companyTexts } from "./company-texts";
import type { SamplesT } from "./i18n";
import { samplePlace } from "./place";

/** The usual day on a building site. */
export const SITE_DAY = { start: "07:00", end: "15:30", breakMinutes: 30 };

type Work = Parameters<SamplesT>[0];
type Job = readonly [
  days: readonly number[],
  person: keyof typeof PEOPLE,
  customer: "lindner" | "berger" | "sommer" | "krone" | "huber",
  task: Extract<Work, `tasks.${string}`>,
  times?: readonly [start: string, end: string],
];

/** Who is where from Monday (0) to Friday (4). Jonas is needed twice on one day. */
const JOBS: readonly Job[] = [
  [[0, 1, 2, 3, 4], "aydin", "lindner", "tasks.hall"],
  [[0, 1, 2, 3, 4], "richter", "lindner", "tasks.hall"],
  [[0, 1], "weber", "berger", "tasks.wallbox"],
  [[3], "weber", "sommer", "tasks.check"],
  [[3], "weber", "krone", "tasks.signOff", ["14:00", "15:00"]],
  [[4], "weber", "sommer", "tasks.check"],
  [[0, 1, 2, 3], "novak", "huber", "tasks.lights"],
  [[4], "novak", "sommer", "tasks.cabinet"],
];

/** Where the customers of the German company live. */
const BAVARIA = "BY";

const SHOWN = ["aydin", "richter", "weber", "novak", "hofer"] as const;

/** The plan of next week at the electrician, with the absences of its staff. */
export function sampleWeek(locale: CountryLanguage): WeekPlanResponseOutput {
  const t = companyTexts("trade", locale);
  const { timeOff } = companySamples("trade", locale);
  const { country } = samplePlace(locale);
  const week = weekOf(nextWeekBounds().start);
  const holidays = publicHolidays(
    { country, region: country === "DE" ? BAVARIA : null },
    week[0] ?? "",
    week[6] ?? "",
  );
  const stateOn = (
    person: (typeof SHOWN)[number],
    date: string,
  ): WeekPlanResponseOutput["people"][number]["days"][number]["state"] => {
    if (week.indexOf(date) > 4) {
      return TeamDayState.FREE;
    }
    if (holidays.includes(date)) {
      return TeamDayState.HOLIDAY;
    }
    return timeOff?.requests.some(
      ({ employeeId, startDate, endDate, status }) =>
        employeeId === PEOPLE[person] &&
        status === TimeOffRequestStatus.APPROVED &&
        startDate <= date &&
        date <= endDate,
    )
      ? TeamDayState.AWAY
      : TeamDayState.THERE;
  };
  const planned = JOBS.flatMap(([days, person, customer, task, times], row) =>
    days.flatMap((day) => {
      const date = week[day] ?? "";
      const [startTime, endTime] = times ?? [SITE_DAY.start, SITE_DAY.end];
      return holidays.includes(date)
        ? []
        : [
            {
              id: `00000000-0000-4000-8000-0000000${String(92_000 + row * 10 + day)}`,
              employeeId: PEOPLE[person],
              employeeName: t(`names.${person}`),
              date,
              startTime,
              endTime,
              projectId: PROJECTS[customer],
              projectName: t(`names.${customer}`),
              taskId: null,
              taskTitle: t(task),
              note: null,
            },
          ];
    }),
  );
  const assignments = planned.map((job) => ({
    ...job,
    clashes: planned.some(
      (other) =>
        other.id !== job.id &&
        other.employeeId === job.employeeId &&
        other.date === job.date,
    )
      ? [PlanClash.DOUBLE_BOOKED]
      : [],
  }));
  return {
    selectedCompanyId: null,
    canWrite: false,
    // A phone shows one day: the one that needs a decision.
    dayApplied:
      assignments.find(({ clashes }) => clashes.length > 0)?.date ??
      week.find((date) => !holidays.includes(date)) ??
      "",
    clashCount: assignments.filter(({ clashes }) => clashes.length > 0).length,
    people: SHOWN.map((person) => ({
      employeeId: PEOPLE[person],
      employeeName: t(`names.${person}`),
      days: week.map((date) => ({ date, state: stateOn(person, date) })),
    })),
    assignments,
  };
}
