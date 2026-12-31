/**
 * Client overview (r1394) on isolated PGlite: only companies the user is an
 * active member of, each read with the user's own role, open items summed
 * from the attention counts, close state from the accounting periods, the
 * open-only filter and urgency sort. The attention counts themselves have
 * their own tests; here they are fixed per company.
 */

import { looseTable } from "next-vibe/tooling/testing/testing-suite/loose-table";
import { accountingPeriods } from "@/chart-of-accounts/db";
import { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, describe, expect, it, mock } from "bun:test";
import { drizzle } from "drizzle-orm/pglite";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import { UserRole } from "next-vibe/identity/roles/enum";
import { createEndpointLogger } from "next-vibe/logger/server";

import { PeriodStatus } from "@/chart-of-accounts/enum";
import type { AttentionItem } from "@/companies/attention/definition";
import { CompanyMemberRole } from "@/companies/enum";

import { ClientOverviewRepository } from "./repository";

const pg = new PGlite();
mock.module("next-vibe/database", () => ({ db: drizzle(pg) }));

const logger = createEndpointLogger(false, defaultLocale);
const locale = defaultLocale;
const accountant = crypto.randomUUID();
const bakery = crypto.randomUUID();
const garage = crypto.randomUUID();
const quiet = crypto.randomUUID();
const leftClient = crypto.randomUUID();
const foreign = crypto.randomUUID();

const accountantUser: JwtPrivatePayloadType = {
  id: accountant,
  leadId: crypto.randomUUID(),
  isPublic: false,
  roles: [UserRole.CUSTOMER],
};

const seen: { companyId: string; role: string }[] = [];
const counts = new Map<string, AttentionItem[]>([
  [
    bakery,
    [
      { key: "overdueInvoices", count: 2, amount: 840, currency: "EUR", alias: "payment-invoice-list" },
      { key: "bankLinesToBook", count: 14, alias: "bank-statement-lines" },
      { key: "documentsToReview", count: 3, alias: "supplier-document-review-inbox" },
      { key: "mailBillsToReview", count: 2, alias: "mail-bill-reviews" },
    ],
  ],
  [
    garage,
    [
      { key: "taxFilingsDue", count: 1, dueDate: "2026-12-10", alias: "tax-calendar" },
      { key: "billsToPay", count: 3, amount: 1290.5, currency: "EUR", alias: "payment-bill-list" },
    ],
  ],
]);
mock.module("@/companies/attention/repository", () => ({
  companyCandidates: async ({
    companyId,
    role,
  }: {
    companyId: string;
    role: string;
  }): Promise<AttentionItem[]> => {
    seen.push({ companyId, role });
    return counts.get(companyId) ?? [];
  },
}));

function monthEnd(back: number): string {
  const now = new Date();
  return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - back + 1, 0))
    .toISOString()
    .slice(0, 10);
}
function monthStart(back: number): string {
  const now = new Date();
  return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - back, 1))
    .toISOString()
    .slice(0, 10);
}

beforeAll(async () => {
  await pg.exec(`
    CREATE TABLE companies (id uuid PRIMARY KEY, owner_user_id uuid, currency text, country text, name text, is_active boolean NOT NULL DEFAULT true);
    CREATE TABLE company_members (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), company_id uuid, user_id uuid, role text, is_active boolean);
    ${looseTable(accountingPeriods)}
  `);
  await pg.query(
    `INSERT INTO companies (id, currency, country, name) VALUES
      ($1, 'EUR', 'DE', 'Bakery Müller'), ($2, 'EUR', 'AT', 'Garage Huber'),
      ($3, 'EUR', 'PL', 'Quiet Studio'), ($4, 'EUR', 'DE', 'Former Client'),
      ($5, 'EUR', 'DE', 'Not My Client')`,
    [bakery, garage, quiet, leftClient, foreign],
  );
  await pg.query(
    `INSERT INTO company_members (company_id, user_id, role, is_active) VALUES
      ($1, $5, $6, true), ($2, $5, $6, true), ($3, $5, $7, true), ($4, $5, $6, false)`,
    [bakery, garage, quiet, leftClient, accountant, CompanyMemberRole.ACCOUNTANT, CompanyMemberRole.VIEWER],
  );
  const periods: Array<[string, number, string]> = [
    [bakery, 2, PeriodStatus.CLOSED],
    [bakery, 1, PeriodStatus.OPEN],
    [bakery, 0, PeriodStatus.OPEN],
    [garage, 2, PeriodStatus.LOCKED],
    [garage, 1, PeriodStatus.CLOSED],
    [garage, 0, PeriodStatus.OPEN],
  ];
  for (const [companyId, back, status] of periods) {
    await pg.query(
      `INSERT INTO accounting_periods (company_id, name, start_date, end_date, status) VALUES ($1, $2, $3, $4, $5)`,
      [companyId, `M-${back}`, monthStart(back), `${monthEnd(back)}T23:59:59`, status],
    );
  }
});

afterAll(() => pg.close());

describe("client overview", () => {
  it("shows every company the user is an active member of, with their role", async () => {
    const result = await ClientOverviewRepository.overview(
      { onlyOpen: false },
      accountant,
      logger,
      locale,
    );
    expect(result.success).toBe(true);
    if (!result.success) {
      return;
    }
    const names = result.data.clients.map((row) => row.companyName);
    // Tax filing due leads, then most open items, then name.
    expect(names).toEqual(["Garage Huber", "Bakery Müller", "Quiet Studio"]);
    expect(seen.map((row) => row.companyId).toSorted()).toEqual(
      [bakery, garage, quiet].toSorted(),
    );
    expect(seen.find((row) => row.companyId === quiet)?.role).toBe(
      CompanyMemberRole.VIEWER,
    );

    const bakeryRow = result.data.clients.find((row) => row.companyId === bakery);
    expect(bakeryRow?.documentsToReview).toBe(5);
    expect(bakeryRow?.overdueInvoices).toEqual({ count: 2, amount: 840, currency: "EUR" });
    expect(bakeryRow?.lastClosedPeriod?.name).toBe("M-2");
    expect(bakeryRow?.periodsToClose).toBe(1);
    expect(bakeryRow?.openItems).toBe(2 + 14 + 5 + 1);

    const garageRow = result.data.clients.find((row) => row.companyId === garage);
    expect(garageRow?.nextTaxDueDate).toBe("2026-12-10");
    expect(garageRow?.lastClosedPeriod?.name).toBe("M-1");
    expect(garageRow?.periodsToClose).toBe(0);
    expect(garageRow?.openItems).toBe(4);

    const quietRow = result.data.clients.find((row) => row.companyId === quiet);
    expect(quietRow?.lastClosedPeriod).toBeNull();
    expect(quietRow?.openItems).toBe(0);

    expect(result.data.totals).toEqual({
      companies: 3,
      withOpenItems: 2,
      overdueInvoices: 2,
      documentsToBook: 19,
      taxFilingsDue: 1,
      periodsToClose: 1,
    });
  });

  it("fills every block from one read", async () => {
    seen.length = 0;
    const user = { ...accountantUser, id: accountant };
    const answer = await ClientOverviewRepository.open(
      { onlyOpen: false, figures: ["companies", "taxFilingsDue", "documentsToBook", "periodsToClose", "clients"] },
      user,
      logger,
      locale,
    );
    expect(seen).toHaveLength(3);
    expect(answer.success && answer.data).toMatchObject({
      companies: { current: { value: 3 }, note: "2 with open items" },
      taxFilingsDue: { current: { value: 1 } },
      documentsToBook: { current: { value: 19 } },
      periodsToClose: { current: { value: 1 } },
      clients: {
        rows: [
          { key: garage, tone: "warning", cells: { openItems: 4, bills: "3 · €1,290.50", overdue: "0" }, link: { data: { companyId: garage } } },
          { key: bakery, cells: { openItems: 22, toBook: 19, overdue: "2 · €840.00", close: "1 past months open" } },
          { key: quiet, cells: { openItems: 0, close: "No month closed yet" } },
        ],
      },
    });
    const only = await ClientOverviewRepository.open({ onlyOpen: true, figures: ["taxFilingsDue"] }, user, logger, locale);
    expect(only.success && [only.data.taxFilingsDue?.current.value, only.data.clients]).toEqual([1, undefined]);
  });

  it("filters by name and to companies with open items", async () => {
    const open = await ClientOverviewRepository.overview(
      { onlyOpen: true },
      accountant,
      logger,
      locale,
    );
    expect(open.success && open.data.clients.length).toBe(2);
    const search = await ClientOverviewRepository.overview(
      { onlyOpen: false, search: "bAkErY" },
      accountant,
      logger,
      locale,
    );
    expect(
      search.success && search.data.clients.map((row) => row.companyName),
    ).toEqual(["Bakery Müller"]);
    const wildcard = await ClientOverviewRepository.overview(
      { onlyOpen: false, search: "%" },
      accountant,
      logger,
      locale,
    );
    expect(wildcard.success && wildcard.data.clients.length).toBe(0);
  });

  it("is empty for a user without memberships", async () => {
    const result = await ClientOverviewRepository.overview(
      { onlyOpen: false },
      crypto.randomUUID(),
      logger,
      locale,
    );
    expect(result.success && result.data.totals.companies).toBe(0);
  });
});
