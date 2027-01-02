/**
 * Cron due-selection (catch-up semantics).
 *
 * Guards the fix for the prod bug where `finance-balances-hourly` missed most
 * of its hourly ticks: the old fixed 60-second due window required a pulse to
 * land in the first minute of every scheduled period, so pulse drift silently
 * skipped whole hours/days. Due-selection is now based on `lastExecutedAt`, so a
 * missed tick is picked up on the next pulse and never lost.
 */

import { CronExpressionParser as cronParser } from "cron-parser";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { createEndpointLogger } from "next-vibe/logger/server";
import { describe, expect, it } from "vitest";

import { formatCronSchedule, isCronTaskDue } from "./cron-formatter";

const logger = createEndpointLogger(false, defaultLocale);

const HOURLY = "0 * * * *";
const EVERY_MINUTE = "* * * * *";
const DAILY_6AM = "0 6 * * *";

describe("Fixed-time schedule descriptions", () => {
  it("reads the hour and minute together in a task's time zone", () => {
    expect(formatCronSchedule("45 17 1 1 *", "Europe/Vienna", "de-DE", logger)).toBe(
      "Um 17:45 am 1. im Januar in Europe/Vienna",
    );
    expect(formatCronSchedule("45 17 * * *", "UTC", "en-US", logger)).toMatch(/^At 5:45\sPM$/u);
    expect(formatCronSchedule("45 17 * * *", "UTC", "sk-SK", logger)).toBe("O 17:45");
    // Day of the month and weekday: it runs on either.
    expect(formatCronSchedule("0 9 1-7 * 1", "UTC", "de-DE", logger)).toMatch(/ oder /u);
  });
});

describe("Slovak schedule descriptions", () => {
  for (const locale of ["sk-SK", "sk-GLOBAL"] as const) {
    it(`uses a 24-hour clock and resolves range boundaries for ${locale}`, () => {
      expect(formatCronSchedule("0 14-16 * * *", "UTC", locale, logger)).toBe("Od 14:00 do 16:00");
      expect(formatCronSchedule("5-9 * * * *", "UTC", locale, logger)).toBe("Od 5. do 9. minúty");
    });
  }
});

describe("Hindi schedule descriptions", () => {
  for (const locale of ["hi-IN", "hi-GLOBAL"] as const) {
    it(`renders ${locale} with Western digits`, () => {
      const text = formatCronSchedule("45 17 * * *", "Asia/Kolkata", locale, logger);
      expect(text).toContain("45");
      expect(text).not.toMatch(/[\u0966-\u096F]/u);
    });
  }
});

describe("isCronTaskDue - catch-up semantics", () => {
  it("manual schedule is never due", () => {
    expect(isCronTaskDue(logger, "manual", new Date(), null)).toBe(false);
  });

  it("a task that never ran is due on the next pulse (startup catch-up)", () => {
    expect(isCronTaskDue(logger, HOURLY, new Date("2026-11-09T14:37:00Z"), null)).toBe(true);
    expect(isCronTaskDue(logger, DAILY_6AM, new Date("2026-11-09T14:37:00Z"), null)).toBe(true);
  });

  describe("hourly task", () => {
    it("is due when the last run was in a previous hour", () => {
      expect(
        isCronTaskDue(
          logger,
          HOURLY,
          new Date("2026-11-09T14:00:30Z"),
          new Date("2026-11-09T13:00:10Z"),
        ),
      ).toBe(true);
    });

    it("REGRESSION: is due even when the pulse lands mid-hour (outside the old 60s window)", () => {
      // The pulse drifted and only fires at :37 past the hour. The old window
      // check (now - prevScheduled < 60s) returned false here and skipped the
      // whole hour. Catch-up must fire it.
      expect(
        isCronTaskDue(
          logger,
          HOURLY,
          new Date("2026-11-09T14:37:00Z"),
          new Date("2026-11-09T13:05:00Z"),
        ),
      ).toBe(true);
    });

    it("is NOT due again within the same hour after it already ran", () => {
      expect(
        isCronTaskDue(
          logger,
          HOURLY,
          new Date("2026-11-09T14:45:00Z"),
          new Date("2026-11-09T14:05:00Z"),
        ),
      ).toBe(false);
    });
  });

  describe("every-minute task (db-health parity)", () => {
    it("is due when the last run was in a previous minute", () => {
      expect(
        isCronTaskDue(
          logger,
          EVERY_MINUTE,
          new Date("2026-11-09T14:01:30Z"),
          new Date("2026-11-09T14:00:30Z"),
        ),
      ).toBe(true);
    });

    it("does not double-fire twice within the same minute", () => {
      expect(
        isCronTaskDue(
          logger,
          EVERY_MINUTE,
          new Date("2026-11-09T14:00:50Z"),
          new Date("2026-11-09T14:00:10Z"),
        ),
      ).toBe(false);
    });
  });

  describe("daily task", () => {
    it("is due once today's scheduled time has passed since yesterday's run", () => {
      expect(
        isCronTaskDue(
          logger,
          DAILY_6AM,
          new Date("2026-11-09T06:12:00Z"),
          new Date("2026-11-08T06:00:05Z"),
        ),
      ).toBe(true);
    });

    it("is not due before today's scheduled time", () => {
      expect(
        isCronTaskDue(
          logger,
          DAILY_6AM,
          new Date("2026-11-09T05:30:00Z"),
          new Date("2026-11-08T06:00:05Z"),
        ),
      ).toBe(false);
    });

    it("is not due again after today's run", () => {
      expect(
        isCronTaskDue(
          logger,
          DAILY_6AM,
          new Date("2026-11-09T18:00:00Z"),
          new Date("2026-11-09T06:00:05Z"),
        ),
      ).toBe(false);
    });
  });

  describe("runOnce (anchored on createdAt) - fire at schedule, never at boot", () => {
    const DAILY_8AM = "0 8 * * *";
    // Real prod incident: newsletter-nov-2026-blast row created at boot
    // 2026-11-09T22:05:53Z with schedule 08:00 UTC fired 10s later.
    const created = new Date("2026-11-09T22:05:53Z");

    it("REGRESSION: is NOT due right after boot/creation", () => {
      expect(
        isCronTaskDue(logger, DAILY_8AM, new Date("2026-11-09T22:06:03Z"), null, created),
      ).toBe(false);
    });

    it("stays not due until the next scheduled occurrence", () => {
      expect(
        isCronTaskDue(logger, DAILY_8AM, new Date("2026-11-10T07:59:30Z"), null, created),
      ).toBe(false);
    });

    it("is due once the first occurrence after creation has elapsed", () => {
      expect(
        isCronTaskDue(logger, DAILY_8AM, new Date("2026-11-10T08:00:20Z"), null, created),
      ).toBe(true);
      // Pulse drift / downtime past the slot still catches up.
      expect(
        isCronTaskDue(logger, DAILY_8AM, new Date("2026-11-10T13:00:00Z"), null, created),
      ).toBe(true);
    });

    it("every-minute one-shot (import jobs) still fires within a minute", () => {
      const at = new Date("2026-11-09T14:00:30Z");
      expect(isCronTaskDue(logger, EVERY_MINUTE, new Date("2026-11-09T14:00:45Z"), null, at)).toBe(
        false,
      );
      expect(isCronTaskDue(logger, EVERY_MINUTE, new Date("2026-11-09T14:01:05Z"), null, at)).toBe(
        true,
      );
    });

    it("unanchored never-ran tasks keep startup catch-up", () => {
      expect(isCronTaskDue(logger, DAILY_8AM, new Date("2026-11-09T22:06:03Z"), null, null)).toBe(
        true,
      );
    });
  });

  describe("UTC 5-field fast-path parity with cron-parser", () => {
    const schedules = [
      "* * * * *",
      "0 * * * *",
      "0 0 * * *",
      "0 */2 * * *",
      "20 */6 * * *",
      "2/5 * * * *",
      "7/10 * * * *",
      "12,27,42,57 * * * *",
      "17 9,17 * * *",
      "23 3 * * 0",
      "23 3 * * 7",
      "42 8 * * 1-5",
      "0 0 1 1 *",
      "30 23 29 2 *",
      "0 12 15 3-6 *",
    ];
    const probeDates = [
      new Date("2026-12-07T08:00:00.000Z"),
      new Date("2026-12-07T08:00:00.001Z"),
      new Date("2026-12-07T08:00:30.000Z"),
      new Date("2026-12-07T08:42:00.000Z"),
      new Date("2026-12-07T08:42:00.001Z"),
      new Date("2026-12-06T03:23:00.000Z"),
      new Date("2026-12-06T03:23:00.001Z"),
      new Date("2026-03-01T00:00:00.000Z"),
      new Date("2026-01-01T00:00:00.000Z"),
      new Date("2028-03-01T00:00:00.000Z"),
    ];

    it("matches cron-parser prev() exactly across schedules and boundary timestamps", () => {
      for (const schedule of schedules) {
        for (const now of probeDates) {
          const expectedPrevMs = cronParser
            .parse(schedule, { tz: "UTC", currentDate: now })
            .prev()
            .toDate()
            .getTime();
          // Strictly before expectedPrevMs => due
          expect(
            isCronTaskDue(logger, schedule, now, new Date(expectedPrevMs - 1)),
          ).toBe(true);
          // Exactly at expectedPrevMs => not due (strict `>`)
          expect(
            isCronTaskDue(logger, schedule, now, new Date(expectedPrevMs)),
          ).toBe(false);
          // After expectedPrevMs => not due
          expect(
            isCronTaskDue(logger, schedule, now, new Date(expectedPrevMs + 1)),
          ).toBe(false);
        }
      }
    });

    it("falls back to cron-parser for non-standard and invalid schedules", () => {
      // Both DOM and DOW restricted -> fallback path matches cron-parser
      const now = new Date("2026-12-07T10:00:00.000Z");
      const expectedPrevMs = cronParser
        .parse("0 9 1 * 1", { tz: "UTC", currentDate: now })
        .prev()
        .toDate()
        .getTime();
      expect(
        isCronTaskDue(logger, "0 9 1 * 1", now, new Date(expectedPrevMs - 1)),
      ).toBe(true);
      expect(
        isCronTaskDue(logger, "0 9 1 * 1", now, new Date(expectedPrevMs)),
      ).toBe(false);
      // Invalid schedule returns false without throwing
      expect(isCronTaskDue(logger, "99 * * * *", now, null)).toBe(false);
    });
  });
});
