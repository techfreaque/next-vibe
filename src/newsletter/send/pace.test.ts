import { describe, expect, it } from "vitest";

import {
  mailsDue,
  minutesLeft,
  openNow,
  planSending,
  sendingLimits,
  type WaitingReaders,
} from "./pace";

const limits = { maxPerHour: 600, firstHour: 200 };
const at = (time: string): Date => new Date(`2026-12-31T${time}:00Z`);

describe("newsletter pace", () => {
  it("opens from 10:00 to 18:00 where the reader lives", () => {
    expect(minutesLeft("DE", at("08:59"))).toBeNull();
    expect(minutesLeft("DE", at("09:00"))).toBe(480);
    expect(minutesLeft("DE", at("16:59"))).toBe(1);
    expect(minutesLeft("DE", at("17:00"))).toBeNull();
    expect(minutesLeft("IN", at("04:30"))).toBe(480);
    // Los Angeles is up, New York has not closed yet.
    expect(minutesLeft("US", at("17:59"))).toBeNull();
    expect(minutesLeft("US", at("18:00"))).toBe(300);
    expect(minutesLeft("US", at("23:00"))).toBeNull();
    expect(minutesLeft(null, at("10:00"))).toBe(480);
  });

  it("takes its pace from the mail login and leaves room for journey mails", () => {
    expect(sendingLimits({ firstHour: 200 }, 300)).toEqual({
      maxPerHour: 240,
      firstHour: 200,
    });
    expect(
      sendingLimits({ maxPerHour: 600, firstHour: 200 }, 300).maxPerHour,
    ).toBe(240);
    expect(
      sendingLimits({ maxPerHour: 100, firstHour: 200 }, 300).maxPerHour,
    ).toBe(100);
  });

  /** Runs the job at these seconds after the start; each mail takes a second. */
  const play = (seconds: number[], pace = limits): number[] => {
    const start = at("09:07").getTime() + 30_000;
    const sent: Date[] = [];
    for (const second of seconds) {
      const now = new Date(start + second * 1000);
      const quota = mailsDue(sent[0] ?? now, sent, now, pace);
      for (let index = 0; index < quota; index++) {
        sent.push(new Date(now.getTime() + index * 1000));
      }
    }
    return sent.map((mail) => (mail.getTime() - start) / 1000);
  };
  const between = (sent: number[], from: number, to: number): number =>
    sent.filter((second) => second >= from && second < to).length;
  const fullestHour = (sent: number[]): number =>
    Math.max(...sent.map((second) => between(sent, second, second + 3600)));
  const every = (minutes: number, hours = 4): number[] =>
    Array.from(
      { length: (hours * 60) / minutes },
      (_, index) => index * minutes * 60,
    );

  it.each([1, 2, 3, 4])(
    "keeps the hourly pace when the scheduler looks every %i minutes",
    (minutes) => {
      const sent = play(every(minutes));
      expect(between(sent, 0, 3600)).toBeLessThanOrEqual(200);
      expect(between(sent, 0, 3600)).toBeGreaterThanOrEqual(180);
      expect(fullestHour(sent)).toBeLessThanOrEqual(600);
      expect(between(sent, 3600, 4 * 3600)).toBeGreaterThanOrEqual(1650);
    },
  );

  it("never passes a limit with skipped, late and doubled runs of two servers", () => {
    const runs = every(1, 6).flatMap((second, index) => {
      if (index % 7 === 3 || (index > 100 && index < 140)) {
        return [];
      }
      const late = (index * 37) % 55;
      return index % 5 ? [second + late] : [second + late, second + late + 1];
    });
    const sent = play(runs.toSorted((a, b) => a - b));
    expect(between(sent, 0, 3600)).toBeLessThanOrEqual(200);
    expect(fullestHour(sent)).toBeLessThanOrEqual(600);
    expect(sent.length).toBeGreaterThan(2000);
  });

  it("gives a second run in the same minute nothing and a pause no flood", () => {
    const start = at("09:07");
    const run = (time: string, sent: string[]): number =>
      mailsDue(start, sent.map(at), at(time), limits);
    expect(run("09:07", [])).toBe(3);
    const first = ["09:07", "09:07", "09:07"];
    expect(run("09:07", first)).toBe(0);
    expect(run("09:10", first)).toBe(10);
    // Hours without a run make up for four minutes, not for all.
    expect(run("12:07", [])).toBe(40);
  });

  it("takes over from a run every three minutes that sent a third", () => {
    const start = at("08:32");
    const slow = every(3, 1).map((second) =>
      Array.from(
        { length: 4 },
        () => new Date(start.getTime() + second * 1000),
      ),
    );
    // Within the first hour, and right after it: nothing of the missed rest.
    expect(mailsDue(start, slow.slice(0, 5).flat(), at("08:47"), limits)).toBe(
      13,
    );
    expect(mailsDue(start, slow.flat(), at("09:32"), limits)).toBeLessThan(25);
  });

  it("counts the mails of an older newsletter against the same hour", () => {
    const older = Array.from({ length: 590 }, () => at("08:50"));
    expect(mailsDue(at("09:00"), older, at("09:10"), limits)).toBe(10);
  });

  it("takes paying readers first, then the window that closes first", () => {
    const order = openNow(
      [
        { country: "PT", group: "never" },
        { country: "DE", group: "never" },
        { country: "PT", group: "churned" },
        { country: "PT", group: "active" },
        { country: "US", group: "active" },
      ],
      at("12:00"),
    );
    expect(order.map(({ country, group }) => `${country} ${group}`)).toEqual([
      "PT active",
      "PT churned",
      "DE never",
      "PT never",
    ]);
  });

  it("plans everyone once, never above the limit, and the rest next day", () => {
    const readers: WaitingReaders[] = [
      { country: "DE", language: "de", group: "never", count: 5000 },
      { country: "DE", language: "en", group: "active", count: 20 },
      { country: "JP", language: "en", group: "never", count: 30 },
    ];
    const plan = planSending(readers, at("09:00"), limits);
    const totals = plan.map(
      ({ counts }) => counts.active + counts.churned + counts.never,
    );
    expect(totals[0]).toBe(200);
    expect(plan[0]?.counts.active).toBe(20);
    expect(Math.max(...totals)).toBe(600);
    expect(totals.reduce((a, b) => a + b, 0)).toBe(5050);
    // Nothing between the evening here and 10:00 in Tokyo.
    expect(plan.map(({ hour }) => hour.toISOString().slice(5, 13))).toEqual([
      ...["09", "10", "11", "12", "13", "14", "15", "16"].map(
        (hour) => `12-31T${hour}`,
      ),
      "01-01T01",
      "01-01T09",
      "01-01T10",
    ]);
    expect(readers[0]?.count).toBe(5000);
  });
});
