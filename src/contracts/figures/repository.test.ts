import { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, expect, mock, test } from "bun:test";
import { drizzle } from "drizzle-orm/pglite";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { createEndpointLogger } from "next-vibe/logger/server";

import { CompanyMemberRole } from "@/companies/enum";

import { ContractKind, ContractStatus } from "../enum";

const pg = new PGlite();
mock.module("next-vibe/database", () => ({ db: drizzle(pg) }));

const companyId = crypto.randomUUID();
const otherCompany = crypto.randomUUID();
const userId = crypto.randomUUID();
const logger = createEndpointLogger(false, defaultLocale);
const { ACTIVE, DRAFT, EXPIRED, TERMINATED } = ContractStatus;
const { VENDOR, CUSTOMER } = ContractKind;

beforeAll(async () => {
  await pg.exec(`
    create table companies(id uuid primary key, is_active boolean, currency text, country text);
    create table company_members(id uuid, company_id uuid, user_id uuid, role text, is_active boolean, invited_by_user_id uuid, joined_at timestamp, created_at timestamp, updated_at timestamp);
    create table contracts(company_id uuid, kind text, status text, end_date date, currency text, monthly_amount numeric(14,2));
    insert into companies values ('${companyId}', true, 'EUR', 'DE'), ('${otherCompany}', true, 'EUR', 'DE');
    insert into company_members(company_id, user_id, role, is_active)
      values ('${companyId}', '${userId}', '${CompanyMemberRole.VIEWER}', true);
    insert into contracts values
      ('${companyId}', '${VENDOR}', '${ACTIVE}', null, 'EUR', 100.10),
      ('${companyId}', '${VENDOR}', '${ACTIVE}', current_date, 'EUR', 20.25),
      ('${companyId}', '${VENDOR}', '${ACTIVE}', null, 'EUR', null),
      ('${companyId}', '${VENDOR}', '${DRAFT}', null, 'EUR', 35),
      ('${companyId}', '${VENDOR}', '${DRAFT}', null, 'EUR', null),
      ('${companyId}', '${VENDOR}', '${ACTIVE}', null, 'USD', 0),
      ('${companyId}', '${VENDOR}', '${DRAFT}', null, 'GBP', null),
      ('${companyId}', '${VENDOR}', '${ACTIVE}', current_date - 1, 'EUR', 900),
      ('${companyId}', '${VENDOR}', '${EXPIRED}', null, 'EUR', 900),
      ('${companyId}', '${VENDOR}', '${TERMINATED}', null, 'EUR', 900),
      ('${companyId}', '${CUSTOMER}', '${ACTIVE}', null, 'EUR', 900),
      ('${otherCompany}', '${VENDOR}', '${ACTIVE}', null, 'EUR', 900);
  `);
});
afterAll(() => pg.close());

const contractFiguresModule = import("./repository");

test("monthly supplier costs keep currencies, active commitments and drafts separate", async () => {
  const { ContractFiguresRepository } = await contractFiguresModule;
  const result = await ContractFiguresRepository.read(
    { companyId },
    userId,
    logger,
    defaultLocale,
  );
  expect(result.success && result.data.monthlyOutgoingCosts?.rows).toMatchObject([
    {
      key: "EUR",
      cells: {
        currencyName: "Euro",
        active: "120.35",
        draft: "35.00",
        activeMissing: 1,
        draftMissing: 1,
      },
    },
    { key: "GBP", cells: { active: null, draft: null, draftMissing: 1 } },
    { key: "USD", cells: { active: "0.00", draft: null, activeMissing: 0 } },
  ]);
  if (result.success) {
    expect(result.data.monthlyOutgoingCosts?.note).toContain("whole company");
    expect(result.data.monthlyOutgoingCosts?.columns.map(({ id }) => id)).toEqual([
      "currencyName", "active", "draft", "activeMissing", "draftMissing",
    ]);
  }
});

test("a viewer cannot read costs for another company", async () => {
  const { ContractFiguresRepository } = await contractFiguresModule;
  const result = await ContractFiguresRepository.read(
    { companyId: otherCompany },
    userId,
    logger,
    defaultLocale,
  );
  expect(result.success).toBe(false);
});
