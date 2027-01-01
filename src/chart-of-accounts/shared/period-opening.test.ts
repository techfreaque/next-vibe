import { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, expect, mock, setSystemTime, test } from "bun:test";
import { asc, eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/pglite";
import { looseTable } from "next-vibe/tooling/testing/testing-suite/loose-table";

import { accountingPeriods } from "@/chart-of-accounts/db";
import { PeriodStatus } from "@/chart-of-accounts/enum";

const pg = new PGlite();
const db = drizzle(pg);
mock.module("next-vibe/database", () => ({ db }));

const calendarYear = crypto.randomUUID();
const aprilYear = crypto.randomUUID();
const closedYear = crypto.randomUUID();

const day = (iso: string): Date => new Date(`${iso}T00:00:00Z`);

async function names(companyId: string): Promise<string[]> {
  const rows = await db
    .select({ name: accountingPeriods.name })
    .from(accountingPeriods)
    .where(eq(accountingPeriods.companyId, companyId))
    .orderBy(asc(accountingPeriods.startDate));
  return rows.map(({ name }) => name);
}

beforeAll(async () => {
  await pg.exec(`
    CREATE TABLE companies (id uuid PRIMARY KEY, currency text, country text);
    ${looseTable(accountingPeriods)}
    INSERT INTO companies (id) VALUES ('${calendarYear}'), ('${aprilYear}'), ('${closedYear}');
  `);
  await db.insert(accountingPeriods).values(
    (
      [
        [calendarYear, "GJ 2026", "2026-01-01", "2026-12-31", PeriodStatus.OPEN],
        [aprilYear, "FY 2025/26", "2025-04-01", "2026-03-31", PeriodStatus.OPEN],
        [closedYear, "GJ 2026", "2026-01-01", "2026-12-31", PeriodStatus.CLOSED],
      ] as const
    ).map(([companyId, name, from, to, status]) => ({
      id: crypto.randomUUID(),
      companyId,
      name,
      startDate: day(from),
      endDate: day(to),
      status,
    })),
  );
});

afterAll(async () => {
  setSystemTime();
  await pg.close();
});

test("the first booking of a year opens it, once", async () => {
  const { findOpenPeriod } = await import("./ledger-write");
  setSystemTime(new Date("2027-01-01T00:00:05Z"));

  const last = await findOpenPeriod(
    db,
    calendarYear,
    new Date("2026-12-31T23:59:59Z"),
  );
  expect(last?.name).toBe("GJ 2026");
  expect(await names(calendarYear)).toEqual(["GJ 2026"]);

  const moment = new Date("2027-01-01T00:00:00Z");
  const found = await db.transaction(async (tx) => [
    await findOpenPeriod(tx, calendarYear, moment),
    await findOpenPeriod(tx, calendarYear, moment),
  ]);
  expect(found.map((period) => period?.name)).toEqual(["GJ 2027", "GJ 2027"]);
  expect(await names(calendarYear)).toEqual(["GJ 2026", "GJ 2027"]);
});

test("a fiscal year from April turns in April", async () => {
  const { findOpenPeriod } = await import("./ledger-write");
  setSystemTime(new Date("2026-04-01T08:00:00Z"));

  const opened = await findOpenPeriod(db, aprilYear, day("2026-04-01"));
  expect(opened?.startDate).toEqual(day("2026-04-01"));
  expect(opened?.endDate).toEqual(day("2027-03-31"));
  expect(await names(aprilYear)).toEqual(["FY 2025/26", "FY 2026/27"]);
});

test("a closed year stays closed while the next one opens", async () => {
  const { ledgerPeriodState } = await import("./ledger-write");
  setSystemTime(new Date("2027-01-02T00:00:00Z"));

  expect(await ledgerPeriodState(db, closedYear, day("2026-12-31"))).toBe(
    "closed",
  );
  expect(await names(closedYear)).toEqual(["GJ 2026"]);
  expect(await ledgerPeriodState(db, closedYear, day("2027-01-02"))).toBe("open");
  expect(await ledgerPeriodState(db, closedYear, day("2026-12-31"))).toBe(
    "closed",
  );
  expect(await ledgerPeriodState(db, closedYear, day("2025-12-31"))).toBe(
    "missing",
  );
});
