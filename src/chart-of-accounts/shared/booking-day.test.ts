import { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, expect, mock, setSystemTime, test } from "bun:test";
import { drizzle } from "drizzle-orm/pglite";
import { looseTable } from "next-vibe/tooling/testing/testing-suite/loose-table";

import { accountingPeriods } from "@/chart-of-accounts/db";
import { PeriodStatus } from "@/chart-of-accounts/enum";

import { bookingDay } from "./booking-day";

const pg = new PGlite();
const db = drizzle(pg);
mock.module("next-vibe/database", () => ({ db }));

const german = crypto.randomUUID();
const other = crypto.randomUUID();

const on = (at: string, country: string | null): string =>
  bookingDay(new Date(at), country).toISOString();

beforeAll(async () => {
  await pg.exec(`
    CREATE TABLE companies (id uuid PRIMARY KEY, currency text, country text);
    ${looseTable(accountingPeriods)}
    INSERT INTO companies (id, country) VALUES ('${german}', 'DE'), ('${other}', 'US');
  `);
});

afterAll(async () => {
  setSystemTime();
  await pg.close();
});

test("winter: the local day turns at 23:00Z", () => {
  expect(on("2026-11-30T22:59:59.999Z", "DE")).toBe("2026-11-30T00:00:00.000Z");
  expect(on("2026-11-30T23:00:00.000Z", "DE")).toBe("2026-12-01T00:00:00.000Z");
});

test("summer time: the local day turns at 22:00Z", () => {
  expect(on("2026-06-30T21:59:59.999Z", "DE")).toBe("2026-06-30T00:00:00.000Z");
  expect(on("2026-06-30T22:00:00.000Z", "SK")).toBe("2026-07-01T00:00:00.000Z");
  // The nights of the clock change in March and October.
  expect(on("2026-03-29T22:30:00Z", "AT")).toBe("2026-03-30T00:00:00.000Z");
  expect(on("2026-10-25T22:30:00Z", "DE")).toBe("2026-10-25T00:00:00.000Z");
});

test("year end belongs to the new year in Germany, not in a UTC company", () => {
  expect(on("2026-12-31T23:30:00Z", "DE")).toBe("2027-01-01T00:00:00.000Z");
  expect(on("2026-12-31T23:30:00Z", "US")).toBe("2026-12-31T00:00:00.000Z");
  expect(on("2026-12-31T23:30:00Z", null)).toBe("2026-12-31T00:00:00.000Z");
});

test("a day stays the day", () => {
  expect(on("2026-12-31T00:00:00Z", "DE")).toBe("2026-12-31T00:00:00.000Z");
  expect(on("2026-12-31T12:00:00Z", "DE")).toBe("2026-12-31T00:00:00.000Z");
});

test("the period of a moment is the period of the company's day", async () => {
  const { companyBookingDay, findOpenPeriod } = await import("./ledger-write");
  const { db: ledger } = await import("next-vibe/database");
  setSystemTime(new Date("2027-01-01T00:00:00Z"));
  for (const companyId of [german, other]) {
    await db.insert(accountingPeriods).values({
      id: crypto.randomUUID(),
      companyId,
      name: "GJ 2026",
      startDate: new Date("2026-01-01T00:00:00Z"),
      endDate: new Date("2026-12-31T00:00:00Z"),
      status: PeriodStatus.OPEN,
    });
  }
  const sale = new Date("2026-12-31T23:30:00Z");
  expect((await findOpenPeriod(ledger, german, sale))?.name).toBe("GJ 2027");
  expect((await findOpenPeriod(ledger, other, sale))?.name).toBe("GJ 2026");
  expect((await companyBookingDay(ledger, german, sale)).toISOString()).toBe(
    "2027-01-01T00:00:00.000Z",
  );
});
