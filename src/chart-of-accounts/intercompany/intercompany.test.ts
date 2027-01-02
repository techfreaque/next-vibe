import { applyTestMigrationStatements } from "next-vibe/tooling/testing/testing-suite/test-database";
/**
 * Intercompany accounting (r964) on isolated PGlite with the real migration
 * SQL for intercompany_links / _transactions: partner mapping inside one
 * owner's group, the mirrored due-from / due-to posting, the pair check and
 * elimination lines, reversal of both sides and the permission rules.
 */

import { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, describe, expect, it, mock } from "bun:test";
import { drizzle } from "drizzle-orm/pglite";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { createEndpointLogger } from "next-vibe/logger/server";

import {
  AccountSubtype,
  AccountType,
  PeriodStatus,
} from "@/chart-of-accounts/enum";
import { bookingDay } from "@/chart-of-accounts/shared/booking-day";
import { CompanyMemberRole } from "@/companies/enum";
import {
  LEDGER_BALANCES_SQL,
  LEDGER_TEST_TABLES_SQL,
  UNBALANCED_ENTRIES_SQL,
} from "@/inventory/stock/ledger-test-schema";

import { balanceEliminations, pairPositions } from "./model";
import { IntercompanyRepository } from "./repository";

const pg = new PGlite();
mock.module("next-vibe/database", () => ({ db: drizzle(pg) }));

const logger = createEndpointLogger(false, defaultLocale);
const locale = defaultLocale;

const owner = crypto.randomUUID();
const accountant = crypto.randomUUID();
const viewerOnPartner = crypto.randomUUID();
const parent = crypto.randomUUID();
const sub = crypto.randomUUID();
const hiddenSister = crypto.randomUUID();
const stranger = crypto.randomUUID();
const acc = {
  parentReceivable: crypto.randomUUID(),
  parentPayable: crypto.randomUUID(),
  parentRevenue: crypto.randomUUID(),
  subReceivable: crypto.randomUUID(),
  subPayable: crypto.randomUUID(),
  subExpense: crypto.randomUUID(),
  strangerAsset: crypto.randomUUID(),
};
// The German companies' day: after 22:00 UTC it is a day ahead, on Dec 31 a
// year ahead.
const today = bookingDay(new Date(), "DE").toISOString().slice(0, 10);
const year = Number(today.slice(0, 4));

describe("pair math, pure", () => {
  it("matches mirrored balances and flags differences", () => {
    const pairs = pairPositions([
      {
        companyId: "a",
        partnerCompanyId: "b",
        currency: "EUR",
        netCents: 10_000,
      },
      {
        companyId: "b",
        partnerCompanyId: "a",
        currency: "EUR",
        netCents: -10_000,
      },
      { companyId: "a", partnerCompanyId: "c", currency: "EUR", netCents: 500 },
      {
        companyId: "c",
        partnerCompanyId: "a",
        currency: "EUR",
        netCents: -400,
      },
    ]);
    expect(pairs.map((pair) => pair.status)).toEqual(["matched", "mismatch"]);
    expect(pairs[1]?.differenceCents).toBe(100);
    const lines = balanceEliminations([
      { companyId: "a", accountId: "r", balanceCents: 10_000 },
      { companyId: "b", accountId: "p", balanceCents: -10_000 },
    ]);
    expect(lines).toEqual([
      { companyId: "a", accountId: "r", debitCents: 0, creditCents: 10_000 },
      { companyId: "b", accountId: "p", debitCents: 10_000, creditCents: 0 },
    ]);
  });
});

beforeAll(async () => {
  await pg.exec(`
    CREATE TABLE users (id uuid PRIMARY KEY);
    CREATE TABLE companies (id uuid PRIMARY KEY, owner_user_id uuid, currency text, country text, name text, fiscal_year_start int NOT NULL DEFAULT 1, is_active boolean NOT NULL DEFAULT true);
    CREATE TABLE company_members (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), company_id uuid, user_id uuid, role text, is_active boolean, invited_by_user_id uuid, joined_at timestamp, created_at timestamp, updated_at timestamp);
    CREATE TABLE accounting_year_closings (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), company_id uuid NOT NULL, year_start date NOT NULL, year_end date NOT NULL, closing_period_id uuid NOT NULL, opening_period_id uuid NOT NULL, preview_token text NOT NULL, posted_by uuid NOT NULL, posted_at timestamp NOT NULL DEFAULT now(), evidence jsonb NOT NULL, snapshot jsonb NOT NULL, postings jsonb NOT NULL);
    ${LEDGER_TEST_TABLES_SQL}
  `);
  await applyTestMigrationStatements(
    pg,
    "20261211183258_ticket_assignee_status_intercompany",
    (statement) => statement.includes('"intercompany_'),
  );
  await pg.query(`INSERT INTO users (id) VALUES ($1), ($2), ($3)`, [
    owner,
    accountant,
    viewerOnPartner,
  ]);
  await pg.query(
    `INSERT INTO companies (id, owner_user_id, currency, country, name) VALUES
      ($1, $5, 'EUR', 'DE', 'Parent GmbH'),
      ($2, $5, 'EUR', 'AT', 'Sub GmbH'),
      ($3, $5, 'EUR', 'DE', 'Hidden Sister'),
      ($4, $6, 'EUR', 'DE', 'Stranger Ltd')`,
    [parent, sub, hiddenSister, stranger, owner, accountant],
  );
  await pg.query(
    `INSERT INTO company_members (company_id, user_id, role, is_active) VALUES
      ($1, $3, $5, true), ($2, $3, $5, true), ($4, $3, $6, true),
      ($1, $7, $5, true), ($2, $7, $8, true)`,
    [
      parent,
      sub,
      accountant,
      stranger,
      CompanyMemberRole.ACCOUNTANT,
      CompanyMemberRole.OWNER,
      viewerOnPartner,
      CompanyMemberRole.VIEWER,
    ],
  );
  const accounts: Array<[string, string, string, string, string]> = [
    [
      acc.parentReceivable,
      parent,
      "1310",
      AccountType.ASSET,
      AccountSubtype.OTHER,
    ],
    [
      acc.parentPayable,
      parent,
      "3310",
      AccountType.LIABILITY,
      AccountSubtype.OTHER,
    ],
    [
      acc.parentRevenue,
      parent,
      "4400",
      AccountType.REVENUE,
      AccountSubtype.OTHER,
    ],
    [acc.subReceivable, sub, "1310", AccountType.ASSET, AccountSubtype.OTHER],
    [acc.subPayable, sub, "3310", AccountType.LIABILITY, AccountSubtype.OTHER],
    [acc.subExpense, sub, "6300", AccountType.EXPENSE, AccountSubtype.OTHER],
    [
      acc.strangerAsset,
      stranger,
      "1310",
      AccountType.ASSET,
      AccountSubtype.OTHER,
    ],
  ];
  for (const [id, companyId, code, type, subtype] of accounts) {
    await pg.query(
      `INSERT INTO account_nodes (id, company_id, code, name, type, subtype) VALUES ($1, $2, $3, $3, $4, $5)`,
      [id, companyId, code, type, subtype],
    );
  }
  for (const companyId of [parent, sub]) {
    await pg.query(
      `INSERT INTO accounting_periods (company_id, start_date, end_date, status) VALUES ($1, $2, $3, $4)`,
      [companyId, `${year}-01-01`, `${year}-12-31T23:59:59`, PeriodStatus.OPEN],
    );
  }
});

afterAll(() => pg.close());

describe("intercompany accounting on the ledger", () => {
  it("lists only same-owner companies the user belongs to", async () => {
    const result = await IntercompanyRepository.links(
      { companyId: parent },
      accountant,
      logger,
      locale,
    );
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.canManage).toBe(true);
      expect(result.data.partners.map((row) => row.partnerName)).toEqual([
        "Sub GmbH",
      ]);
    }
  });

  it("rejects a partner outside the group and a foreign account", async () => {
    const outside = await IntercompanyRepository.saveLink(
      {
        companyId: parent,
        partnerCompanyId: stranger,
        receivableAccountId: acc.parentReceivable,
        payableAccountId: acc.parentPayable,
      },
      accountant,
      logger,
      locale,
    );
    expect(outside.success).toBe(false);
    const foreign = await IntercompanyRepository.saveLink(
      {
        companyId: parent,
        partnerCompanyId: sub,
        receivableAccountId: acc.strangerAsset,
        payableAccountId: acc.parentPayable,
      },
      accountant,
      logger,
      locale,
    );
    expect(foreign.success).toBe(false);
    const wrongType = await IntercompanyRepository.saveLink(
      {
        companyId: parent,
        partnerCompanyId: sub,
        receivableAccountId: acc.parentRevenue,
        payableAccountId: acc.parentPayable,
      },
      accountant,
      logger,
      locale,
    );
    expect(wrongType.success).toBe(false);
  });

  it("needs the mapping on both sides before posting", async () => {
    const own = await IntercompanyRepository.saveLink(
      {
        companyId: parent,
        partnerCompanyId: sub,
        receivableAccountId: acc.parentReceivable,
        payableAccountId: acc.parentPayable,
      },
      accountant,
      logger,
      locale,
    );
    expect(own.success).toBe(true);
    const early = await IntercompanyRepository.post(
      {
        companyId: parent,
        partnerCompanyId: sub,
        date: today,
        amount: 1200,
        description: "Management fee",
        offsetAccountId: acc.parentRevenue,
        partnerOffsetAccountId: acc.subExpense,
      },
      accountant,
      logger,
      locale,
    );
    expect(early.success).toBe(false);
    const partnerSide = await IntercompanyRepository.saveLink(
      {
        companyId: sub,
        partnerCompanyId: parent,
        receivableAccountId: acc.subReceivable,
        payableAccountId: acc.subPayable,
      },
      accountant,
      logger,
      locale,
    );
    expect(partnerSide.success).toBe(true);
  });

  let transactionId = "";
  it("books both companies with mirrored, balanced entries", async () => {
    const result = await IntercompanyRepository.post(
      {
        companyId: parent,
        partnerCompanyId: sub,
        date: today,
        amount: 1200,
        description: "Management fee",
        offsetAccountId: acc.parentRevenue,
        partnerOffsetAccountId: acc.subExpense,
      },
      accountant,
      logger,
      locale,
    );
    expect(result.success).toBe(true);
    if (!result.success) {
      return;
    }
    transactionId = result.data.transactionId;
    expect(result.data.companyEntryNumber).not.toBe("");
    const parentBalances = await pg.query(LEDGER_BALANCES_SQL, [parent]);
    expect(parentBalances.rows).toEqual([
      { code: "1310", subtype: AccountSubtype.OTHER, balance: 1200 },
      { code: "4400", subtype: AccountSubtype.OTHER, balance: -1200 },
    ]);
    const subBalances = await pg.query(LEDGER_BALANCES_SQL, [sub]);
    expect(subBalances.rows).toEqual([
      { code: "3310", subtype: AccountSubtype.OTHER, balance: -1200 },
      { code: "6300", subtype: AccountSubtype.OTHER, balance: 1200 },
    ]);
    for (const companyId of [parent, sub]) {
      expect(
        (await pg.query(UNBALANCED_ENTRIES_SQL, [companyId])).rows,
      ).toEqual([]);
    }
    const list = await IntercompanyRepository.list(
      { companyId: sub },
      accountant,
      logger,
      locale,
    );
    expect(list.success).toBe(true);
    if (list.success) {
      expect(list.data.transactions[0]?.direction).toBe("payable");
      expect(list.data.transactions[0]?.partnerName).toBe("Parent GmbH");
    }
  });

  it("refuses posting without booking rights in the partner company", async () => {
    const result = await IntercompanyRepository.post(
      {
        companyId: parent,
        partnerCompanyId: sub,
        date: today,
        amount: 10,
        description: "Not allowed",
        offsetAccountId: acc.parentRevenue,
        partnerOffsetAccountId: acc.subExpense,
      },
      viewerOnPartner,
      logger,
      locale,
    );
    expect(result.success).toBe(false);
  });

  it("eliminates the matched balances, revenue and expense", async () => {
    const result = await IntercompanyRepository.elimination(
      { companyId: parent },
      accountant,
      logger,
      locale,
    );
    expect(result.success).toBe(true);
    if (!result.success) {
      return;
    }
    expect(result.data.hiddenCompanies).toBe(1);
    expect(result.data.openDifferences).toBe(0);
    expect(result.data.pairs).toHaveLength(1);
    expect(result.data.pairs[0]?.status).toBe("matched");
    const balance = result.data.balanceLines.map((line) => [
      line.companyName,
      line.accountCode,
      line.debit,
      line.credit,
    ]);
    expect(balance).toEqual([
      ["Parent GmbH", "1310", "0.00", "1200.00"],
      ["Sub GmbH", "3310", "1200.00", "0.00"],
    ]);
    const results = result.data.resultLines.map((line) => [
      line.accountCode,
      line.debit,
      line.credit,
    ]);
    expect(results).toEqual([
      ["4400", "1200.00", "0.00"],
      ["6300", "0.00", "1200.00"],
    ]);

    const asViewer = await IntercompanyRepository.elimination(
      { companyId: parent },
      viewerOnPartner,
      logger,
      locale,
    );
    expect(asViewer.success).toBe(true);
    if (asViewer.success) {
      expect(asViewer.data.pairs[0]?.status).toBe("matched");
    }
  });

  it("reverses both entries once", async () => {
    const reversed = await IntercompanyRepository.reverse(
      { transactionId },
      accountant,
      logger,
      locale,
    );
    expect(reversed.success).toBe(true);
    const again = await IntercompanyRepository.reverse(
      { transactionId },
      accountant,
      logger,
      locale,
    );
    expect(again.success).toBe(false);
    for (const companyId of [parent, sub]) {
      const rows = (
        await pg.query<{ balance: number }>(LEDGER_BALANCES_SQL, [companyId])
      ).rows;
      expect(rows.every((row) => row.balance === 0)).toBe(true);
    }
    const after = await IntercompanyRepository.elimination(
      { companyId: parent },
      accountant,
      logger,
      locale,
    );
    expect(after.success).toBe(true);
    if (after.success) {
      expect(after.data.balanceLines).toEqual([]);
      expect(after.data.resultLines).toEqual([]);
    }
  });
});
