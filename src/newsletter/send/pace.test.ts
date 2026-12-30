import { describe, expect, it } from "vitest";

import {
  mailsInMinute,
  minutesLeft,
  openNow,
  planSending,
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

  it("spreads each hour evenly and starts slowly", () => {
    const start = at("09:07");
    const minutes = Array.from({ length: 120 }, (_, index) =>
      mailsInMinute(start, new Date(start.getTime() + index * 60_000), limits),
    );
    const sum = (part: number[]): number => part.reduce((a, b) => a + b, 0);
    expect(sum(minutes.slice(0, 60))).toBe(200);
    expect(sum(minutes.slice(60))).toBe(600);
    expect(Math.max(...minutes.slice(0, 60))).toBe(4);
    expect(Math.max(...minutes)).toBe(10);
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
