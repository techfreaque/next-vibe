import { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, expect, mock, spyOn, test } from "bun:test";
import { eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/pglite";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { ErrorResponseTypes } from "next-vibe/core/route/response.schema";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import { UserRole } from "next-vibe/identity/roles/enum";
import { createEndpointLogger } from "next-vibe/logger/server";

import { companies } from "@/companies/db";
import { CompanyMemberRole } from "@/companies/enum";

import { accountingPeriods } from "../../../db";
import {
  JournalEntryStatus,
  JournalSourceType,
  PeriodStatus,
} from "../../../enum";
import { migrateCloseReceiptFixture } from "../close/test-fixture";
import { accountingPeriodReopenings } from "./db";
import definitions from "./definition";

const pg = new PGlite();
const db = drizzle(pg);
mock.module("next-vibe/database", () => ({ db }));

const id = (n: number): string =>
  `00000000-0000-4000-8000-${n.toString().padStart(12, "0")}`;
const logger = createEndpointLogger(false, defaultLocale);
const genericCompany = id(1);
const finalizedCompany = id(2);
const statutoryJournalCompany = id(3);
const deactivatedCompany = id(4);
const lockedPeriod = id(11);
const finalizedYearPeriod = id(12);
const journalYearPeriod = id(13);
const unverifiedLockPeriod = id(14);
const deactivatedCompanyPeriod = id(17);
const admin = id(21);
const accountant = id(22);
const outsider = id(23);
const initialLockTime = new Date("2026-02-01T10:00:00Z");
const reopening = {
  closedAt: initialLockTime.toISOString(),
  confirmOrdinary: true,
  reason: " Record the late supplier invoice. ",
};
const adminUser: JwtPrivatePayloadType = {
  id: admin,
  leadId: id(31),
  isPublic: false,
  roles: [UserRole.ADMIN],
};

beforeAll(async () => {
  await pg.exec(`
    CREATE TABLE users (id uuid PRIMARY KEY, public_name text);
    CREATE TABLE companies (
      id uuid PRIMARY KEY, name text NOT NULL DEFAULT 'Example company',
      currency text NOT NULL DEFAULT 'EUR', country text, fiscal_year_start integer,
      is_active boolean NOT NULL DEFAULT true
    );
    CREATE TABLE company_members (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(), company_id uuid NOT NULL,
      user_id uuid NOT NULL, role text NOT NULL, is_active boolean NOT NULL DEFAULT true,
      invited_by_user_id uuid, joined_at timestamp DEFAULT now(),
      created_at timestamp DEFAULT now(), updated_at timestamp DEFAULT now()
    );
    CREATE TABLE accounting_periods (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(), company_id uuid NOT NULL,
      name text NOT NULL DEFAULT 'Accounting period',
      start_date timestamp NOT NULL, end_date timestamp NOT NULL, status text NOT NULL,
      closed_at timestamp, closed_by_user_id uuid,
      created_at timestamp DEFAULT now(), updated_at timestamp DEFAULT now()
    );
    CREATE TABLE bank_statement_lines (id uuid, company_id uuid, matched_journal_line_id uuid,
      matched_at timestamp, booked_date date, transaction_id text);
    CREATE TABLE payment_bills (id uuid, company_id uuid, status text, bill_date timestamp, bill_number text, vendor_id uuid, purchase_order_id uuid);
    CREATE TABLE journal_entries (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(), company_id uuid NOT NULL,
      period_id uuid NOT NULL, date timestamp NOT NULL, status text NOT NULL, source_type text NOT NULL, entry_number text
    );
  `);
  await migrateCloseReceiptFixture(pg);
  const migration = new URL(
    "../../../../../drizzle/20261206221106_accounting_period_reopenings.sql",
    import.meta.url,
  );
  for (const statement of (await Bun.file(migration).text()).split(
    "--> statement-breakpoint",
  )) {
    await pg.exec(statement);
  }
  await pg.exec(`
    INSERT INTO companies (id, country, fiscal_year_start) VALUES
      ('${genericCompany}', 'NL', NULL),
      ('${finalizedCompany}', 'SK', 7),
      ('${statutoryJournalCompany}', 'SK', 7),
      ('${deactivatedCompany}', 'NL', NULL);
    INSERT INTO company_members (company_id, user_id, role) VALUES
      ('${genericCompany}', '${admin}', '${CompanyMemberRole.ADMIN}'),
      ('${genericCompany}', '${accountant}', '${CompanyMemberRole.ACCOUNTANT}'),
      ('${finalizedCompany}', '${admin}', '${CompanyMemberRole.ADMIN}'),
      ('${finalizedCompany}', '${outsider}', '${CompanyMemberRole.OWNER}'),
      ('${statutoryJournalCompany}', '${admin}', '${CompanyMemberRole.ADMIN}'),
      ('${deactivatedCompany}', '${admin}', '${CompanyMemberRole.ADMIN}');
    INSERT INTO accounting_periods (
      id, company_id, start_date, end_date, status, closed_at, closed_by_user_id
    ) VALUES
      ('${lockedPeriod}', '${genericCompany}', '2026-01-01', '2026-01-31',
        '${PeriodStatus.CLOSED}', '${initialLockTime.toISOString()}', '${admin}'),
      ('${unverifiedLockPeriod}', '${genericCompany}', '2026-02-01', '2026-02-28',
        '${PeriodStatus.CLOSED}', '${initialLockTime.toISOString()}', NULL),
      ('${finalizedYearPeriod}', '${finalizedCompany}', '2026-01-01', '2026-01-31',
        '${PeriodStatus.CLOSED}', '${initialLockTime.toISOString()}', '${admin}'),
      ('${id(15)}', '${finalizedCompany}', '2025-11-01', '2025-11-30',
        '${PeriodStatus.LOCKED}', '${initialLockTime.toISOString()}', '${admin}'),
      ('${journalYearPeriod}', '${statutoryJournalCompany}', '2026-01-01', '2026-01-31',
        '${PeriodStatus.CLOSED}', '${initialLockTime.toISOString()}', '${admin}'),
      ('${id(16)}', '${statutoryJournalCompany}', '2025-12-01', '2025-12-31',
        '${PeriodStatus.CLOSED}', '${initialLockTime.toISOString()}', '${admin}'),
      ('${deactivatedCompanyPeriod}', '${deactivatedCompany}', '2026-01-01', '2026-01-31',
        '${PeriodStatus.CLOSED}', '${initialLockTime.toISOString()}', '${admin}');
    INSERT INTO journal_entries (company_id, period_id, date, status, source_type) VALUES
      ('${statutoryJournalCompany}', '${id(16)}', '2025-12-31',
        '${JournalEntryStatus.POSTED}', '${JournalSourceType.PERIOD_CLOSE}');
  `);
});

afterAll(async () => {
  await pg.close();
});

test("requires AI approval and validates the reason, lock timestamp and explicit confirmation", () => {
  expect(definitions.POST.requiresConfirmation).toBe(true);
  expect(definitions.POST.requestSchema.safeParse(reopening).success).toBe(
    true,
  );
  for (const input of [
    { ...reopening, reason: "   " },
    { ...reopening, reason: "x".repeat(1001) },
    { ...reopening, confirmOrdinary: false },
    { ...reopening, closedAt: "yesterday" },
  ]) {
    expect(definitions.POST.requestSchema.safeParse(input).success).toBe(false);
  }
});

test("requires active admin membership in the specific company", async () => {
  const { CoaPeriodReopenRepository } = await import("./repository");
  for (const user of [accountant, outsider]) {
    expect(
      await CoaPeriodReopenRepository.reopenPeriod(
        lockedPeriod,
        reopening,
        user,
        logger,
        defaultLocale,
      ),
    ).toMatchObject({
      success: false,
      errorType: ErrorResponseTypes.FORBIDDEN,
    });
  }
});

test("refuses to reopen when the company is deactivated before the ledger lock is acquired", async () => {
  const { CoaPeriodReopenRepository } = await import("./repository");
  const ledger = await import("../../../shared/ledger-write");
  const lockCompany = ledger.lockLedgerCompany;
  // PGlite uses one connection, so apply the competing change at the lock boundary.
  const lock = spyOn(ledger, "lockLedgerCompany").mockImplementationOnce(
    async (tx, companyId): ReturnType<typeof lockCompany> => {
      await tx
        .update(companies)
        .set({ isActive: false })
        .where(eq(companies.id, companyId));
      return await lockCompany(tx, companyId);
    },
  );

  try {
    expect(
      await CoaPeriodReopenRepository.reopenPeriod(
        deactivatedCompanyPeriod,
        reopening,
        admin,
        logger,
        defaultLocale,
      ),
    ).toMatchObject({ success: false, errorType: ErrorResponseTypes.FORBIDDEN });
    expect(lock).toHaveBeenCalledTimes(1);
  } finally {
    lock.mockRestore();
  }

  const [period] = await db
    .select()
    .from(accountingPeriods)
    .where(eq(accountingPeriods.id, deactivatedCompanyPeriod));
  expect(period).toMatchObject({
    status: PeriodStatus.CLOSED,
    closedAt: initialLockTime,
    closedByUserId: admin,
  });
  expect(
    await db
      .select({ id: accountingPeriodReopenings.id })
      .from(accountingPeriodReopenings)
      .where(eq(accountingPeriodReopenings.periodId, deactivatedCompanyPeriod)),
  ).toEqual([]);
});

test("holds unverified, legally locked and statutory-close periods", async () => {
  const { CoaPeriodReopenRepository } = await import("./repository");
  for (const periodId of [
    unverifiedLockPeriod,
    finalizedYearPeriod,
    id(15),
    journalYearPeriod,
  ]) {
    expect(
      await CoaPeriodReopenRepository.reopenPeriod(
        periodId,
        reopening,
        admin,
        logger,
        defaultLocale,
      ),
    ).toMatchObject({ success: false, errorType: ErrorResponseTypes.CONFLICT });
  }
});

test("reopens a generic company's ordinary lock once and preserves both cycles", async () => {
  const { CoaPeriodReopenRepository } = await import("./repository");
  const { CoaPeriodCloseRepository } = await import("../close/repository");
  const { CoaPeriodGetRepository } = await import("../get/repository");
  const { findOpenPeriod } = await import("../../../shared/ledger-write");
  const { db: ledgerDb } = await import("next-vibe/database");
  const run = (
    input: typeof reopening,
  ): ReturnType<typeof CoaPeriodReopenRepository.reopenPeriod> =>
    CoaPeriodReopenRepository.reopenPeriod(
      lockedPeriod,
      input,
      admin,
      logger,
      defaultLocale,
    );

  const observed = await CoaPeriodGetRepository.getPeriod(
    lockedPeriod,
    admin,
    logger,
    defaultLocale,
  );
  expect(observed).toMatchObject({
    success: true,
    data: {
      result: {
        reopenableClosedAt: initialLockTime.toISOString(),
        reopeningHistory: [],
      },
    },
  });
  const results = await Promise.all([run(reopening), run(reopening)]);
  expect(results.filter((result) => result.success)).toHaveLength(1);
  expect(results.filter((result) => !result.success)).toMatchObject([
    { errorType: ErrorResponseTypes.CONFLICT },
  ]);
  const [period] = await db
    .select()
    .from(accountingPeriods)
    .where(eq(accountingPeriods.id, lockedPeriod));
  expect(period).toMatchObject({
    status: PeriodStatus.OPEN,
    closedAt: null,
    closedByUserId: null,
  });
  const originalDay = new Date("2026-01-15T00:00:00Z");
  expect(
    await ledgerDb.transaction(
      async (tx) => await findOpenPeriod(tx, genericCompany, originalDay),
    ),
  ).toMatchObject({ id: lockedPeriod });

  expect(
    await CoaPeriodCloseRepository.closePeriod(
      lockedPeriod,
      { revision: period.updatedAt.toISOString(), accrualEvidence: "Reviewed the updated accrual schedule" },
      adminUser,
      logger,
      defaultLocale,
    ),
  ).toMatchObject({ success: true });
  const [newLock] = await db
    .select()
    .from(accountingPeriods)
    .where(eq(accountingPeriods.id, lockedPeriod));
  expect(newLock?.closedAt).not.toEqual(initialLockTime);
  expect(await run(reopening)).toMatchObject({
    success: false,
    errorType: ErrorResponseTypes.CONFLICT,
  });
  expect(
    await run({
      ...reopening,
      closedAt: newLock?.closedAt?.toISOString() ?? "",
      reason: "Reverse the duplicate accrual.",
    }),
  ).toMatchObject({ success: true });

  const events = await db
    .select()
    .from(accountingPeriodReopenings)
    .where(eq(accountingPeriodReopenings.periodId, lockedPeriod));
  expect(events).toHaveLength(2);
  expect(events).toEqual(
    expect.arrayContaining([
      expect.objectContaining({
        closedAt: initialLockTime,
        closedByUserId: admin,
        reopenedByUserId: admin,
        reopenedAt: expect.any(Date),
        reason: "Record the late supplier invoice.",
      }),
      expect.objectContaining({ reason: "Reverse the duplicate accrual." }),
    ]),
  );
  const nonAdminView = await CoaPeriodGetRepository.getPeriod(
    lockedPeriod,
    accountant,
    logger,
    defaultLocale,
  );
  expect(nonAdminView).toMatchObject({
    success: true,
    data: {
      result: {
        reopenableClosedAt: null,
        reopeningHistory: [],
      },
    },
  });
  const adminView = await CoaPeriodGetRepository.getPeriod(
    lockedPeriod,
    admin,
    logger,
    defaultLocale,
  );
  expect(adminView).toMatchObject({
    success: true,
    data: {
      result: {
        reopenableClosedAt: null,
        reopeningHistory: [
          expect.objectContaining({ reason: "Reverse the duplicate accrual." }),
          expect.objectContaining({
            reason: "Record the late supplier invoice.",
          }),
        ],
      },
    },
  });
});

test("rejects edits, deletion and truncation of reopening history", async () => {
  for (const statement of [
    "UPDATE accounting_period_reopenings SET reason = 'Edited'",
    "DELETE FROM accounting_period_reopenings",
    "TRUNCATE accounting_period_reopenings",
  ]) {
    await expect(pg.exec(statement)).rejects.toThrow("append-only");
  }
});
