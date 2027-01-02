import { describe, expect, it } from "bun:test";
import { CronExpressionParser } from "cron-parser";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { createEndpointLogger } from "next-vibe/logger/server";

import { isCronTaskDue, previousSlot, upcomingRuns } from "../cron-formatter";
import { cronInZone, ruleFromCron, ruleInZone } from "./from-cron";
import { completeRepeatRule, parseRepeatRule, writeRepeatRule } from "./rule";
import { describeRule } from "./sentence";
import { catchUpFrom, nearestCron, scheduleColumns, scheduleOf } from "./stored";

const logger = createEndpointLogger(false, defaultLocale);
const ZONE = "Europe/Vienna";
const NOW = new Date("2027-01-02T00:40:00Z");

function runs(text: string, count: number, from = NOW): string[] {
  const rule = completeRepeatRule(text, ZONE, from);
  expect(rule).not.toBeNull();
  return rule
    ? upcomingRuns(writeRepeatRule(rule), count, ZONE, from).map((at) =>
        at
          .toLocaleString("sv-SE", { timeZone: ZONE, dateStyle: "short", timeStyle: "short" }),
      )
    : [];
}

describe("runs of a rule", () => {
  it("keeps two weeks apart over New Year", () => {
    expect(
      runs("every 2 weeks on sunday at 02:17", 3, new Date("2026-12-19T12:00:00Z")),
    ).toEqual(["2026-12-20 02:17", "2027-01-03 02:17", "2027-01-17 02:17"]);
  });

  it("keeps the clock time over both changes of the clock", () => {
    expect(
      runs("every 2 weeks on saturday at 09:00 from 2027-03-20", 2),
    ).toEqual(["2027-03-20 09:00", "2027-04-03 09:00"]);
    // 02:17 does not exist on March 28 and exists twice on October 31.
    expect(runs("every 1 day at 02:17 from 2027-03-27", 3)).toEqual([
      "2027-03-27 02:17",
      "2027-03-28 03:17",
      "2027-03-29 02:17",
    ]);
    const autumn = completeRepeatRule("every 1 day at 02:17 from 2027-10-31", ZONE, NOW);
    expect(
      autumn &&
        upcomingRuns(writeRepeatRule(autumn), 2, ZONE, NOW).map((at) => at.toISOString()),
    ).toEqual(["2027-10-31T00:17:00.000Z", "2027-11-01T01:17:00.000Z"]);
  });

  it("leaves out months without a 31st, and runs on every last day", () => {
    expect(runs("every month on day 31 at 08:00", 3)).toEqual([
      "2027-01-31 08:00",
      "2027-03-31 08:00",
      "2027-05-31 08:00",
    ]);
    expect(runs("every month on the last day at 08:00", 3)).toEqual([
      "2027-01-31 08:00",
      "2027-02-28 08:00",
      "2027-03-31 08:00",
    ]);
  });

  it("finds the first and the last Monday", () => {
    expect(runs("every month on first monday at 08:00", 2)).toEqual([
      "2027-01-04 08:00",
      "2027-02-01 08:00",
    ]);
    expect(runs("every 3 months on last monday at 08:00", 2)).toEqual([
      "2027-01-25 08:00",
      "2027-04-26 08:00",
    ]);
  });

  it("runs on several weekdays, at several times, and ends", () => {
    expect(
      runs("every week on mon, wed and friday at 08:00, 17:30 until 2027-01-06", 9),
    ).toEqual(["2027-01-04 08:00", "2027-01-04 17:30", "2027-01-06 08:00", "2027-01-06 17:30"]);
  });

  it("starts an interval again every day", () => {
    expect(runs("every 4 hours on monday-friday between 08:00 and 18:00", 4)).toEqual([
      "2027-01-04 08:00",
      "2027-01-04 12:00",
      "2027-01-04 16:00",
      "2027-01-05 08:00",
    ]);
  });

  it("counts years from the month it starts in", () => {
    expect(runs("every year on day 24 at 18:00 from 2027-12-01", 2)).toEqual([
      "2027-12-24 18:00",
      "2028-12-24 18:00",
    ]);
  });

  it("finds the run before as the mirror of the run after", () => {
    for (const text of [
      "every 3 days at 02:17, 14:05",
      "every 2 weeks on sunday at 02:17",
      "every 2 months on last friday at 23:59",
      "every 90 minutes between 07:00 and 21:00",
    ]) {
      const rule = completeRepeatRule(text, ZONE, NOW);
      const line = rule ? writeRepeatRule(rule) : "";
      const list = upcomingRuns(line, 40, ZONE, NOW);
      expect(list).toHaveLength(40);
      for (const [index, run] of list.entries()) {
        expect(previousSlot(line, new Date(run.getTime() + 1))).toEqual(run);
        expect(previousSlot(line, run)).toEqual(list[index - 1] ?? null);
      }
    }
  });
});

describe("what is no rule", () => {
  it("refuses it", () => {
    for (const text of [
      "every 0 days at 02:17",
      "every 2 weeks on sunday",
      "every 2 weeks on someday at 02:17",
      "every day on monday at 02:17",
      "every month on monday at 02:17",
      "every 2 hours at 02:17",
      "every 2 hours between 18:00 and 08:00",
      "every day at 25:00",
      "every day at 02:17 until 2020-01-01",
      "every 12 months on day 30 at 02:17 from 2027-02-30",
      "every year on day 31 at 02:17 from 2027-02-31",
      "every day at 02:17 in Mars/Base",
      "every 99999 days at 02:17",
      "61 * * * *",
      "",
    ]) {
      expect([text, scheduleColumns(text, ZONE, NOW)]).toEqual([text, null]);
    }
  });
});

describe("how a schedule is stored", () => {
  const line = "every 2 weeks on sunday at 02:17";
  const columns = scheduleColumns(line, ZONE, NOW);

  it("keeps a cron line for a build from before", () => {
    expect(columns).toEqual({
      schedule: "17 1 * * 0",
      repeatRule: "every 2 weeks on sunday at 02:17 from 2027-01-03 in Europe/Vienna",
    });
    for (const text of [
      "every day at 02:17",
      "every 3 days at 00:30",
      "every 10 days at 00:30",
      "every 40 days at 00:30",
      "every 6 weeks on monday-friday at 00:30, 12:45",
      "every month on last day at 00:30",
      "every 5 months on last friday at 08:00",
      "every 3 months on second tuesday at 08:00, 20:00",
      "every 2 years on day 1, 15 at 08:00",
      "every 7 minutes",
      "every 5 hours on sat between 06:00 and 23:00",
    ]) {
      const stored = scheduleColumns(text, ZONE, NOW);
      expect(stored?.repeatRule).toBeTruthy();
      expect(() => CronExpressionParser.parse(stored?.schedule ?? "").next()).not.toThrow();
      expect(stored && scheduleOf(stored)).toBe(stored?.repeatRule ?? "");
      // Writing it again changes nothing.
      expect(stored && scheduleColumns(scheduleOf(stored), "UTC", NOW)).toEqual(stored);
    }
  });

  it("follows whoever writes only the cron line", () => {
    expect(columns && scheduleOf({ ...columns, schedule: "5 5 * * *" })).toBe("5 5 * * *");
  });

  it("never stores every day as the former default that is moved to weekly", () => {
    expect(scheduleColumns("every day at 02:17", "UTC", NOW)?.schedule).toBe("17 2 * * 0-6");
  });
});

describe("the scheduler", () => {
  const at = (text: string): Date => new Date(text);
  const saved = (text: string, now: Date): { schedule: string; repeatRule: string | null } => {
    const stored = scheduleColumns(text, ZONE, now);
    expect(stored).not.toBeNull();
    return stored ?? { schedule: "manual", repeatRule: null };
  };
  const task = (text: string, now: Date, lastExecutedAt: Date | null) => ({
    ...saved(text, now),
    lastExecutedAt,
    runOnce: false,
    createdAt: at("2026-01-01T00:00:00Z"),
    scheduleValidFrom: now,
  });
  const due = (row: ReturnType<typeof task>, now: string): boolean =>
    isCronTaskDue(logger, scheduleOf(row), at(now), catchUpFrom(row));

  it("runs once per slot, also after a restart that slept over it", () => {
    const row = task("every 2 weeks on sunday at 02:17", NOW, null);
    expect(due(row, "2027-01-02T12:00:00Z")).toBe(false);
    expect(due(row, "2027-01-03T01:16:59Z")).toBe(false);
    expect(due(row, "2027-01-03T01:17:01Z")).toBe(true);
    // Down from Saturday to Tuesday: still the same run, and only one.
    expect(due(row, "2027-01-05T09:00:00Z")).toBe(true);
    const ran = { ...row, lastExecutedAt: at("2027-01-05T09:00:00Z") };
    expect(due(ran, "2027-01-05T09:01:00Z")).toBe(false);
    expect(due(ran, "2027-01-10T01:18:00Z")).toBe(false);
    expect(due(ran, "2027-01-17T01:18:00Z")).toBe(true);
  });

  it("does not run because the rhythm was changed", () => {
    const changed = at("2027-01-04T10:00:00Z");
    const row = task("every 3 days at 09:00", changed, at("2027-01-03T01:17:05Z"));
    expect(due(row, "2027-01-04T10:01:00Z")).toBe(false);
    expect(due(row, "2027-01-05T08:00:01Z")).toBe(true);
    const old = {
      ...row,
      ...saved("every day at 09:00 from 2026-12-01", changed),
    };
    expect(due(old, "2027-01-04T10:01:00Z")).toBe(false);
  });
});

/** Every kind of cron line the production tasks have, and the shipped ones. */
const LIVE_CRONS = [
  "* * * * *", "2/5 * * * *", "7/10 * * * *", "*/15 * * * *", "7,22,37,52 * * * *",
  "11,41 * * * *", "23 * * * *", "59 * * * *", "0 */2 * * *", "19 */4 * * *",
  "44 */6 * * *", "17 9,17 * * *", "0 0 * * *", "17 2 * * *", "38 0 * * *",
  "27 2 * * 0-6", "23 8 * * 1-5", "23 3 * * 0", "36 6 * * 1", "17 2 * * 2,5",
  "1 0 29 12 *", "0 0 1 * *", "0 6 1 */3 *", "0 12 L * *", "0 12 * * 1#1", "0 12 * * 5L",
  "0 9-17 * * 1-5", "0 9 1,15 * *", "0 9 31 * *", "*/1 7-15 * * 1-5",
];

describe("cron lines in the schedule field", () => {
  it("show as choices that mean exactly the same runs", () => {
    for (const cron of LIVE_CRONS) {
      const rule = ruleFromCron(cron, NOW);
      expect([cron, rule !== null]).toEqual([cron, true]);
      if (!rule) {
        continue;
      }
      const expected = upcomingRuns(cron, 60, "UTC", NOW);
      expect([cron, upcomingRuns(writeRepeatRule(rule), 60, "UTC", NOW)]).toEqual([cron, expected]);
      for (const zone of [ZONE, "America/New_York", "Asia/Kolkata", "Pacific/Auckland"]) {
        const local = ruleInZone(rule, zone, NOW);
        if (local) {
          const until = at31(NOW);
          const near = (list: Date[]): Date[] => list.filter((run) => run < until);
          expect([cron, zone, near(upcomingRuns(writeRepeatRule(local), 60, zone, NOW))]).toEqual([
            cron, zone, near(expected),
          ]);
        }
      }
    }
  });

  it("stay a cron line when no choice says the same", () => {
    for (const cron of ["0 9 13 * 5", "*/7 * * * *", "0 9 * 1-5 *", "0 0 9 * * *", "5 1,2,9 * 3 *x"]) {
      const rule = ruleFromCron(cron, NOW);
      expect([cron, rule]).toEqual([cron, null]);
    }
  });
});

function at31(from: Date): Date {
  return new Date(from.getTime() + 31 * 86_400_000);
}

describe("the sentence", () => {
  const say = (text: string, locale: Parameters<typeof describeRule>[1]): string => {
    const rule = completeRepeatRule(text, ZONE, NOW);
    return rule ? describeRule(rule, locale, ZONE, NOW).replaceAll(/\s/g, " ") : "";
  };
  it("reads like a person says it", () => {
    expect(say("every 2 weeks on sunday at 02:17", "en-GLOBAL")).toMatch(/^Every 2 weeks on Sunday at /);
    expect(say("every 2 weeks on sunday at 02:17", "de-DE")).toBe("Alle 2 Wochen am Sonntag um 02:17");
    expect(say("every week on monday-friday at 08:00", "de-DE")).toBe(
      "Jede Woche von Montag bis Freitag um 08:00",
    );
    expect(say("every 5 weeks on sunday at 02:17", "pl-PL")).toBe("Co 5 tygodni, niedziela, godz. 02:17");
    expect(say("every 15 minutes", "de-DE")).toBe("Alle 15 Minuten");
  });
  it("names no hours when it runs around the clock", () => {
    const rule = completeRepeatRule("every 7 minutes", ZONE, NOW);
    expect(rule && describeRule(rule, "en-US", ZONE, NOW)).toBe(
      "Every 7 minutes",
    );
  });

  it("tells a typed cron line in the clock of the reader", () => {
    const told = (cron: string, zone = ZONE): string | null =>
      cronInZone(cron, "UTC", zone, NOW);
    expect(told("0 9 1-7 * 1")).toBe("0 10 1-7 * 1");
    expect(told("0 9-17 1,15 * 1")).toBe("0 10-18 1,15 * 1");
    expect(told("30 9 1-7 * 1", "Asia/Kolkata")).toBe("0 15 1-7 * 1");
    // There it is the next day: the days of the line would be wrong.
    expect(told("30 23 1-7 * 1")).toBeNull();
  });

  it("names the zone when it is not the reader's", () => {
    const rule = parseRepeatRule("every 1 day at 09:00 from 2027-01-01 in Asia/Tokyo");
    expect(rule && describeRule(rule, "de-DE", ZONE, NOW)).toBe("Jeden Tag um 09:00 in Asia/Tokyo");
    expect(rule && nearestCron(rule)).toBe("0 0 * * 0-6");
  });
});
