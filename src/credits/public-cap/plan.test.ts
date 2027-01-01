import { describe, expect, it } from "bun:test";

import { dayPlan, eveningOpensAt, runsOutAt } from "./plan";

const at = (hour: number, minute = 0): Date =>
  new Date(Date.UTC(2027, 0, 8, hour, minute));

describe("the plan of the day", () => {
  it("opens the daily limit as far as the day is ahead of its spending", () => {
    const room = (spent: number): number => dayPlan(1000, spent, at(12)).room;
    expect(room(500)).toBeCloseTo(0.5, 6);
    expect(room(525)).toBeCloseTo(0, 6);
    expect(room(700)).toBe(0);
    expect(room(487.5)).toBeCloseTo(0.75, 6);
    expect(room(475)).toBeCloseTo(1, 6);
    expect(room(0)).toBe(1);
  });

  it("starts the day like any other moment that is on plan", () => {
    expect(dayPlan(1000, 0, at(0)).room).toBeCloseTo(0.5, 6);
    expect(dayPlan(1000, 250, at(6)).room).toBeCloseTo(0.5, 6);
    expect(dayPlan(1000, 0, at(1, 12)).room).toBe(1);
    expect(dayPlan(0, 0, at(12))).toMatchObject({ left: 0, open: 0, room: 0 });
  });

  it("leaves people who come back room from the first hour of a recorded busy day", () => {
    // Free credits an hour on 2026-12-20, production ledger.
    const hours = [326, 382, 381, 428, 343, 398, 555, 403, 475, 511, 408, 410, 630, 649, 562, 624, 1078, 1118, 1155, 1208, 1163, 1182, 496, 196];
    let spent = 0;
    const rooms = hours.map((credits, hour) => {
      const { room } = dayPlan(15_000, spent, at(hour));
      spent += credits;
      return room;
    });
    expect(rooms[0]).toBeCloseTo(0.5, 6);
    // More was spent than the day has: the room closes before the money ends.
    expect(spent).toBeGreaterThan(15_000);
    expect(rooms.at(-1)).toBe(0);
  });

  it("keeps 15 % for the evening and gives it out from 18:00 UTC", () => {
    expect(dayPlan(1000, 850, at(12)).open).toBeCloseTo(0, 6);
    expect(dayPlan(1000, 850, at(12)).left).toBe(150);
    expect(dayPlan(1000, 850, at(21)).open).toBeCloseTo(75, 6);
    expect(dayPlan(1000, 990, at(23, 59)).open).toBeCloseTo(9.58, 1);
    // 30 of the 150 are out after a fifth of the six hours.
    expect(eveningOpensAt(1000, 150, 30, at(12))).toEqual(at(19, 12));
  });

  it("warns only when the last hours would empty the day", () => {
    const warn = (spent: number, recentPerHour: number, now: Date) =>
      runsOutAt({ capAmount: 1000, spent, recentPerHour, now });
    expect(warn(700, 60, at(12))).toEqual(at(17));
    expect(warn(700, 20, at(12))).toBeNull();
    expect(warn(500, 80, at(12))).toBeNull();
    expect(warn(300, 100, at(2))).toBeNull();
    expect(warn(700, 0, at(12))).toBeNull();
  });
});
