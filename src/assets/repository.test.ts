import { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, expect, mock, test } from "bun:test";
import { getTableConfig, PgDialect } from "drizzle-orm/pg-core";
import { drizzle } from "drizzle-orm/pglite";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { ErrorResponseTypes } from "next-vibe/core/route/response.schema";
import { createEndpointLogger } from "next-vibe/logger/server";

import { CompanyMemberRole } from "@/companies/enum";

import type { AssetCommissionRequest } from "./[assetId]/commission/definition";
import { fixedAssets } from "./db";
import { AssetStatus, TaxVerification } from "./enum";
import { AssetRepository } from "./repository";

const pg = new PGlite();
const db = drizzle(pg);
mock.module("next-vibe/database", () => ({ db }));
const logger = createEndpointLogger(false, defaultLocale);
type TestActor = Parameters<typeof AssetRepository.create>[1];
const actor = (userId = crypto.randomUUID()): TestActor => ({
  userId,
  logger,
  locale: defaultLocale,
});
const conflict = { success: false, errorType: ErrorResponseTypes.CONFLICT };
const invalid = {
  success: false,
  errorType: ErrorResponseTypes.VALIDATION_ERROR,
};
const forbidden = { success: false, errorType: ErrorResponseTypes.FORBIDDEN };
const notFound = { success: false, errorType: ErrorResponseTypes.NOT_FOUND };

beforeAll(async () => {
  const { columns, checks } = getTableConfig(fixedAssets);
  const dialect = new PgDialect();
  const defaults = new Map([
    ["id", "gen_random_uuid()"],
    ["revision", "1"],
    ["status", "'status.acquired'"],
    ["created_at", "now()"],
    ["updated_at", "now()"],
  ]);
  const columnDefinitions = columns.map((column) => {
    const defaultValue = defaults.get(column.name);
    return [
      `"${column.name}" ${column.getSQLType()}`,
      column.primary ? "PRIMARY KEY" : "",
      column.notNull ? "NOT NULL" : "",
      defaultValue ? `DEFAULT ${defaultValue}` : "",
    ]
      .filter(Boolean)
      .join(" ");
  });
  const constraints = checks.map(
    (check) =>
      `CONSTRAINT "${check.name}" CHECK (${dialect.sqlToQuery(check.value).sql})`,
  );
  await pg.exec(`
    CREATE TABLE companies (
      id uuid PRIMARY KEY, is_active boolean NOT NULL DEFAULT true,
      country text, fiscal_year_start integer
    );
    CREATE TABLE company_members (
      company_id uuid NOT NULL REFERENCES companies(id), user_id uuid NOT NULL,
      role text NOT NULL, is_active boolean NOT NULL DEFAULT true
    );
    CREATE TABLE fixed_assets (${[...columnDefinitions, ...constraints].join(", ")});
    CREATE UNIQUE INDEX fixed_assets_company_inventory_unique
      ON fixed_assets (company_id, lower(inventory_number));
    CREATE TABLE fixed_asset_lifecycle_events (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      company_id uuid NOT NULL, asset_id uuid NOT NULL, event_type text NOT NULL,
      journal_entry_id uuid
    );
    CREATE TABLE journal_entries (id uuid PRIMARY KEY, status text);
    CREATE TABLE fixed_asset_assignments (
      asset_id uuid PRIMARY KEY, company_id uuid NOT NULL, department_id uuid,
      custodian_employee_id uuid, updated_at timestamp NOT NULL DEFAULT now()
    );
    CREATE TABLE fixed_asset_transfers (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      company_id uuid NOT NULL, asset_id uuid NOT NULL, transfer_date date NOT NULL,
      source text NOT NULL, from_location text NOT NULL, to_location text NOT NULL,
      from_responsible text NOT NULL, to_responsible text NOT NULL,
      from_department_id uuid, to_department_id uuid, from_employee_id uuid,
      to_employee_id uuid, reason text NOT NULL, count_id uuid,
      created_by_user_id uuid, created_at timestamp NOT NULL DEFAULT now()
    );
  `);
});

afterAll(() => pg.close());

async function company(
  country = "SK",
): Promise<{ companyId: string; accountant: TestActor; viewer: TestActor }> {
  const companyId = crypto.randomUUID();
  const accountant = actor();
  const viewer = actor();
  await pg.query(
    "INSERT INTO companies (id, country, fiscal_year_start) VALUES ($1, $2, 4)",
    [companyId, country],
  );
  await pg.query(
    "INSERT INTO company_members (company_id, user_id, role) VALUES ($1, $2, $3), ($1, $4, $5)",
    [
      companyId,
      accountant.userId,
      CompanyMemberRole.ACCOUNTANT,
      viewer.userId,
      CompanyMemberRole.VIEWER,
    ],
  );
  return { companyId, accountant, viewer };
}

function acquisition(
  companyId: string,
): Parameters<typeof AssetRepository.create>[0] {
  return {
    companyId,
    inventoryNumber: "FA-1",
    name: "Drill",
    acquisitionCost: "100.0000",
    currency: "EUR",
    acquiredOn: "2024-02-26",
    location: "Workshop",
    responsiblePerson: "Alex Novak",
  };
}

function commission(companyId: string): AssetCommissionRequest {
  return {
    companyId,
    revision: 1,
    commissionedOn: "2024-02-28",
    depreciationStartOn: "2024-02-29",
    usefulLifeMonths: 12,
    residualValue: "3.0001",
  };
}

test("scopes the register by company, rejects duplicate inventory numbers and enforces member roles", async () => {
  const first = await company();
  const second = await company("DE");
  const input = acquisition(first.companyId);
  const results = await Promise.all([
    AssetRepository.create(input, first.accountant),
    AssetRepository.create(
      { ...input, inventoryNumber: "fa-1" },
      first.accountant,
    ),
  ]);
  const created = results.find((result) => result.success);
  expect(results.filter((result) => result.success)).toHaveLength(1);
  expect(results.filter((result) => !result.success)).toMatchObject([conflict]);
  if (!created?.success) {
    return;
  }
  expect(
    await AssetRepository.create(
      acquisition(second.companyId),
      second.accountant,
    ),
  ).toMatchObject({ success: true });
  expect(
    await AssetRepository.create(
      { ...input, inventoryNumber: "FA-2" },
      first.viewer,
    ),
  ).toMatchObject(forbidden);
  expect(
    await AssetRepository.detail(
      first.companyId,
      created.data.id,
      second.accountant,
    ),
  ).toMatchObject(forbidden);
  expect(
    await AssetRepository.detail(
      second.companyId,
      created.data.id,
      second.accountant,
    ),
  ).toMatchObject(notFound);
  expect(
    await AssetRepository.change(
      created.data.id,
      {
        kind: "commission",
        input: commission(second.companyId),
      },
      second.accountant,
    ),
  ).toMatchObject(notFound);
  expect(
    await AssetRepository.list(
      { companyId: first.companyId, page: 1, pageSize: 1, search: "dril" },
      first.viewer,
    ),
  ).toMatchObject({
    success: true,
    data: { total: 1, canManage: false, assets: [{ id: created.data.id }] },
  });
  expect(
    await AssetRepository.list(
      { companyId: first.companyId, page: 1, pageSize: 1, search: "%" },
      first.viewer,
    ),
  ).toMatchObject({ success: true, data: { total: 0, assets: [] } });
  expect(
    await AssetRepository.list(
      { companyId: first.companyId, page: 1, pageSize: 1 },
      actor(),
    ),
  ).toMatchObject(forbidden);
  await pg.query("UPDATE companies SET is_active = false WHERE id = $1", [
    first.companyId,
  ]);
  expect(
    await AssetRepository.detail(
      first.companyId,
      created.data.id,
      first.accountant,
    ),
  ).toMatchObject(forbidden);
});

test("protects the book plan across invalid transitions, corrections, commissioning and retirement", async () => {
  const { companyId, accountant, viewer } = await company();
  const input = acquisition(companyId);
  const created = await AssetRepository.create(input, accountant);
  expect(created.success).toBe(true);
  if (!created.success) {
    return;
  }
  const { id } = created.data;
  const retire = {
    companyId,
    revision: 1,
    retiredOn: "2024-04-10",
    retirementReason: "Sold",
  };
  expect(
    await AssetRepository.change(
      id,
      { kind: "retire", input: retire },
      accountant,
    ),
  ).toMatchObject(conflict);
  expect(
    await AssetRepository.change(
      id,
      { kind: "commission", input: commission(companyId) },
      viewer,
    ),
  ).toMatchObject(forbidden);
  expect(
    await AssetRepository.change(
      id,
      {
        kind: "commission",
        input: { ...commission(companyId), commissionedOn: "2024-02-25" },
      },
      accountant,
    ),
  ).toMatchObject(invalid);
  expect(
    await AssetRepository.change(
      id,
      {
        kind: "commission",
        input: { ...commission(companyId), residualValue: "100.0001" },
      },
      accountant,
    ),
  ).toMatchObject(invalid);
  expect(
    await AssetRepository.change(
      id,
      {
        kind: "commission",
        input: { ...commission(companyId), depreciationStartOn: "2024-02-27" },
      },
      accountant,
    ),
  ).toMatchObject(invalid);

  expect(
    await AssetRepository.change(
      id,
      {
        kind: "edit",
        input: {
          ...input,
          revision: 1,
          acquisitionCost: "101.0020",
          currency: "KWD",
        },
      },
      accountant,
    ),
  ).toMatchObject({ success: true });
  expect(
    await AssetRepository.change(
      id,
      { kind: "commission", input: commission(companyId) },
      accountant,
    ),
  ).toMatchObject(conflict);
  const ready = {
    kind: "commission" as const,
    input: { ...commission(companyId), revision: 2 },
  };
  const racing = await Promise.all([
    AssetRepository.change(id, ready, accountant),
    AssetRepository.change(id, ready, accountant),
  ]);
  expect(racing.filter((result) => result.success)).toHaveLength(1);
  expect(racing.filter((result) => !result.success)).toMatchObject([conflict]);

  const inService = await AssetRepository.detail(companyId, id, viewer);
  expect(inService).toMatchObject({
    success: true,
    data: {
      status: AssetStatus.COMMISSIONED,
      depreciableBase: "98.0019",
      terminalNetBookValue: "3.0001",
      revision: 3,
      countryProfile: "SK",
      currency: "KWD",
      taxVerification: TaxVerification.NEEDS_VERIFICATION,
    },
  });
  if (!inService.success) {
    return;
  }

  expect(
    await AssetRepository.change(
      id,
      { kind: "edit", input: { ...input, revision: 3 } },
      accountant,
    ),
  ).toMatchObject(conflict);
  const assignment = {
    companyId,
    inventoryNumber: input.inventoryNumber,
    name: input.name,
    location: input.location,
    responsiblePerson: input.responsiblePerson,
  };
  expect(
    await AssetRepository.change(
      id,
      {
        kind: "edit",
        input: { ...assignment, revision: 3, name: "Bench drill" },
      },
      accountant,
    ),
  ).toMatchObject({ success: true });
  await pg.query("UPDATE companies SET fiscal_year_start = 1 WHERE id = $1", [
    companyId,
  ]);
  const edited = await AssetRepository.detail(companyId, id, accountant);
  expect(edited).toMatchObject({
    success: true,
    data: { name: "Bench drill", periods: inService.data.periods },
  });

  expect(
    await AssetRepository.change(
      id,
      {
        kind: "retire",
        input: { ...retire, revision: 4, retiredOn: "2024-02-27" },
      },
      accountant,
    ),
  ).toMatchObject(invalid);
  expect(
    await AssetRepository.change(
      id,
      { kind: "retire", input: { ...retire, revision: 4 } },
      accountant,
    ),
  ).toMatchObject({ success: true });
  const retired = await AssetRepository.detail(companyId, id, accountant);
  expect(retired).toMatchObject({
    success: true,
    data: {
      status: AssetStatus.RETIRED,
      retirementReason: "Sold",
      retiredOn: "2024-04-10",
    },
  });
  if (retired.success) {
    expect(retired.data.periods.slice(0, -1)).toEqual(
      inService.data.periods.slice(0, 2),
    );
    expect(retired.data.periods.at(-1)?.periodEnd).toBe("2024-04-09");
  }
  expect(
    await AssetRepository.change(
      id,
      {
        kind: "edit",
        input: { ...assignment, revision: 5 },
      },
      accountant,
    ),
  ).toMatchObject(conflict);
  expect(
    await AssetRepository.change(
      id,
      {
        kind: "retire",
        input: { ...retire, revision: 5 },
      },
      accountant,
    ),
  ).toMatchObject(conflict);
});

test("creates a purchase without requiring an invented location or custodian", async () => {
  const { companyId, accountant } = await company();
  const created = await AssetRepository.create(
    { ...acquisition(companyId), location: undefined, responsiblePerson: undefined },
    accountant,
  );
  expect(created.success).toBe(true);
  if (!created.success) {
    return;
  }
  expect(await AssetRepository.detail(companyId, created.data.id, accountant))
    .toMatchObject({ success: true, data: { location: "", responsiblePerson: "" } });
});
