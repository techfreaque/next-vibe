import { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, expect, mock, test } from "bun:test";
import { drizzle } from "drizzle-orm/pglite";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { createEndpointLogger } from "next-vibe/logger/server";

import { CompanyMemberRole } from "@/companies/enum";

import { JournalEntryStatus, JournalSourceType, LineType } from "../../enum";
import definitions from "./definition";
import { CoaJournalListRepository } from "./repository";

const pg = new PGlite();
mock.module("next-vibe/database", () => ({ db: drizzle(pg) }));

const companyId = crypto.randomUUID();
const userId = crypto.randomUUID();
const outsiderId = crypto.randomUUID();
const logger = createEndpointLogger(false, defaultLocale);
const PAYMENTS = 120;

beforeAll(async () => {
  await pg.exec(`
    CREATE TABLE companies (
      id uuid PRIMARY KEY, name text NOT NULL DEFAULT 'Fixture company',
      currency text, country text, is_active boolean NOT NULL DEFAULT true
    );
    CREATE TABLE company_members (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(), company_id uuid NOT NULL,
      user_id uuid NOT NULL, role text NOT NULL, is_active boolean NOT NULL DEFAULT true,
      invited_by_user_id uuid, joined_at timestamp DEFAULT now(),
      created_at timestamp DEFAULT now(), updated_at timestamp DEFAULT now()
    );
    CREATE TABLE journal_entries (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(), company_id uuid NOT NULL,
      period_id uuid, entry_number text NOT NULL, date timestamp NOT NULL,
      description text NOT NULL DEFAULT '', memo text, status text NOT NULL,
      reversal_of_id uuid, reversed_by_id uuid, posted_at timestamp,
      posted_by_user_id uuid, source_type text NOT NULL, source_id uuid,
      created_at timestamp DEFAULT now(), updated_at timestamp DEFAULT now()
    );
    CREATE TABLE journal_entry_lines (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(), journal_entry_id uuid NOT NULL,
      type text NOT NULL, amount numeric(14,4) NOT NULL, currency text NOT NULL
    );
    INSERT INTO companies (id, currency) VALUES ('${companyId}', 'EUR');
    INSERT INTO company_members (company_id, user_id, role)
      VALUES ('${companyId}', '${userId}', '${CompanyMemberRole.VIEWER}');
    INSERT INTO journal_entries (company_id, entry_number, date, status, source_type)
      SELECT '${companyId}', 'P-' || n, '2026-11-10', '${JournalEntryStatus.POSTED}', '${JournalSourceType.AR_PAYMENT}'
      FROM generate_series(1, ${PAYMENTS}) n;
    INSERT INTO journal_entries (company_id, entry_number, date, status, source_type) VALUES
      ('${companyId}', 'M-1', '2026-11-11', '${JournalEntryStatus.POSTED}', '${JournalSourceType.MANUAL}'),
      ('${companyId}', 'M-2', '2026-11-12', '${JournalEntryStatus.DRAFT}', '${JournalSourceType.MANUAL}'),
      ('${companyId}', 'M-3', '2025-11-12', '${JournalEntryStatus.POSTED}', '${JournalSourceType.MANUAL}');
  `);
});

afterAll(async () => pg.close());

test("counts every matching entry by source, however small the page", async () => {
  const request = definitions.GET.requestSchema.parse({
    companyId,
    dateFrom: "2026-01-01",
    dateTo: "2026-12-31",
    page: 1,
    pageSize: 1,
  });
  const result = await CoaJournalListRepository.listEntries(
    request,
    userId,
    logger,
    defaultLocale,
  );
  expect(result.success).toBe(true);
  if (!result.success) {
    return;
  }
  expect(result.data.entries).toHaveLength(1);
  expect(result.data.totalCount).toBe(PAYMENTS + 2);
  const counts = result.data.countsBySource ?? [];
  expect(counts).toHaveLength(3);
  expect(counts).toContainEqual({
    sourceType: JournalSourceType.AR_PAYMENT,
    status: JournalEntryStatus.POSTED,
    count: PAYMENTS,
  });
  expect(counts).toContainEqual({
    sourceType: JournalSourceType.MANUAL,
    status: JournalEntryStatus.DRAFT,
    count: 1,
  });
});

test("a chip that adds up several kinds opens exactly those entries", async () => {
  const result = await CoaJournalListRepository.listEntries(
    definitions.GET.requestSchema.parse({
      companyId,
      dateFrom: "2026-01-01",
      dateTo: "2026-12-31",
      sourceTypes: [JournalSourceType.MANUAL, JournalSourceType.TAX_PAYMENT],
    }),
    userId,
    logger,
    defaultLocale,
  );
  expect(result.success && result.data.totalCount).toBe(2);
});

test("a person outside every company gets no counts", async () => {
  const result = await CoaJournalListRepository.listEntries(
    definitions.GET.requestSchema.parse({}),
    outsiderId,
    logger,
    defaultLocale,
  );
  expect(result.success && result.data.countsBySource).toEqual([]);
});

test("a corrected expense keeps its new amount even when searching for the original booking", async () => {
  const original = crypto.randomUUID();
  const reversal = crypto.randomUUID();
  const replacement = crypto.randomUUID();
  await pg.exec(`
    INSERT INTO journal_entries
      (id, company_id, entry_number, date, description, status, source_type, reversal_of_id, reversed_by_id, source_id)
    VALUES
      ('${original}', '${companyId}', 'PARK-1', '2026-12-01', 'Parking test', '${JournalEntryStatus.REVERSED}', '${JournalSourceType.MANUAL}', null, '${reversal}', null),
      ('${reversal}', '${companyId}', 'PARK-2', '2026-12-02', 'Reversal', '${JournalEntryStatus.POSTED}', '${JournalSourceType.MANUAL}', '${original}', null, null),
      ('${replacement}', '${companyId}', 'PARK-3', '2026-12-02', 'Parking corrected', '${JournalEntryStatus.POSTED}', '${JournalSourceType.MANUAL}', null, null, '${original}');
    INSERT INTO journal_entry_lines (journal_entry_id, type, amount, currency)
    VALUES ('${original}', '${LineType.DEBIT}', 12, 'EUR'),
           ('${reversal}', '${LineType.DEBIT}', 12, 'EUR'),
           ('${replacement}', '${LineType.DEBIT}', 10, 'EUR');
  `);
  const select = (search: string, dateFrom?: string): ReturnType<typeof CoaJournalListRepository.listEntries> =>
    CoaJournalListRepository.listEntries(
      definitions.GET.requestSchema.parse({ companyId, search, dateFrom }),
      userId,
      logger,
      defaultLocale,
    );

  for (const search of ["Parking", "PARK-1", "PARK-2"]) {
    const result = await select(search);
    expect(result.success && result.data.totalCount).toBe(1);
    expect(result.success && result.data.entries.map(({ id, amount }) => ({ id, amount })))
      .toEqual([{ id: replacement, amount: 10 }]);
  }

  const all = await select("Parking");
  expect(all.success && all.data.entries[0]?.corrected).toBe(true);
  expect(all.success && all.data.entries[0]?.previousAmount).toBe(12);
  expect(all.success && all.data.totalsByCurrency).toEqual([
    { currency: "EUR", amount: "10.0000" },
  ]);

  const later = await select("PARK", "2026-12-02");
  expect(later.success && later.data.entries.map(({ amount }) => amount).sort())
    .toEqual([-12, 10]);
});

test("the summary keeps currencies apart and is empty for outsiders", async () => {
  const entry = crypto.randomUUID();
  await pg.exec(`
    INSERT INTO journal_entries (id, company_id, entry_number, date, status, source_type)
      VALUES ('${entry}', '${companyId}', 'USD-1', '2026-12-03', '${JournalEntryStatus.POSTED}', '${JournalSourceType.MANUAL}');
    INSERT INTO journal_entry_lines (journal_entry_id, type, amount, currency)
      VALUES ('${entry}', '${LineType.DEBIT}', 7, 'USD');
  `);
  const summary = async (
    id: string,
    dateFrom: string,
  ): Promise<(string | number | boolean | null | undefined)[][] | undefined> => {
    const result = await CoaJournalListRepository.open(
      definitions.GET.requestSchema.parse({
        ...(id === userId ? { companyId } : {}),
        dateFrom,
        figures: ["collectionSummary"],
      }),
      {
        id,
        leadId: crypto.randomUUID(),
        isPublic: false,
        roles: [UserPermissionRole.CUSTOMER],
      },
      logger,
      defaultLocale,
    );
    return result.success
      ? result.data.collectionSummary?.rows
          .map(({ cells }) => [cells.currency, Number(cells["sum.amount"])])
          .toSorted()
      : undefined;
  };
  // 10 for the replacement, 12 taken back by the reversal of an older entry.
  expect(await summary(userId, "2026-12-02")).toEqual([
    ["EUR", -2],
    ["USD", 7],
  ]);
  expect(await summary(userId, "2027-06-01")).toEqual([]);
  expect(await summary(outsiderId, "2026-12-02")).toEqual([]);
});
