import { applyTestMigrations } from "next-vibe/tooling/testing/testing-suite/test-database";
import { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, expect, it, mock } from "bun:test";
import { looseTable } from "next-vibe/tooling/testing/testing-suite/loose-table";
import { installationModuleSettings } from "next-vibe/core/installation-modules/db";
import { drizzle } from "drizzle-orm/pglite";
import { makeHeadlessContext } from "next-vibe/core/execution-context";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { ErrorResponseTypes } from "next-vibe/core/route/response.schema";
import { runEndpoint } from "next-vibe/execute-tool/repository/run-endpoint";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { createEndpointLogger } from "next-vibe/logger/server";
import { Platform } from "next-vibe/platforms/platforms";

import assetDefinition from "@/assets/[assetId]/definition";
import { CompanyMemberRole } from "@/companies/enum";

import { CapitalGoodKind } from "../enum";
import worksheetDefinition from "./definition";

const pg = new PGlite();
mock.module("next-vibe/database", () => ({
  db: drizzle(pg),
  runOnLongRunningPool: <T>(fn: () => Promise<T>): Promise<T> => fn(),
}));

let worksheetHandler: (typeof import("./route"))["tools"]["POST"];
let assetDetailHandler: (typeof import("@/assets/[assetId]/route"))["tools"]["GET"];
const companyId = crypto.randomUUID();
const otherCompanyId = crypto.randomUUID();
const assetId = crypto.randomUUID();
const buildingId = crypto.randomUUID();
const uncommissionedId = crypto.randomUUID();
const otherAssetId = crypto.randomUUID();
const user: JwtPrivatePayloadType = {
  id: crypto.randomUUID(),
  leadId: crypto.randomUUID(),
  isPublic: false,
  roles: [UserPermissionRole.CUSTOMER],
};
const context = {
  user,
  locale: defaultLocale,
  logger: createEndpointLogger(false, defaultLocale),
  platform: Platform.CLI,
  toolExecutionContext: makeHeadlessContext(undefined, undefined, "UTC"),
};
const request = {
  companyId,
  kind: CapitalGoodKind.MOVABLE,
  initialInputVat: 23_000,
  initialDeductionPercent: 100,
  adjustmentYear: 2026,
  currentDeductionPercent: 60,
};

beforeAll(async () => {
  worksheetHandler = (await import("./route")).tools.POST;
  assetDetailHandler = (await import("@/assets/[assetId]/route")).tools.GET;

  await pg.exec(`
    ${looseTable(installationModuleSettings)}
    CREATE TABLE companies (
      id uuid PRIMARY KEY, country text, currency text DEFAULT 'EUR',
      is_active boolean NOT NULL DEFAULT true, fiscal_year_start integer DEFAULT 1
    );
    CREATE TABLE company_members (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(), company_id uuid, user_id uuid,
      role text, is_active boolean DEFAULT true, invited_by_user_id uuid,
      joined_at timestamp, created_at timestamp, updated_at timestamp
    );
  `);
  await applyTestMigrations(pg, "20261206223246_fixed_asset_register");
  await pg.query(
    "INSERT INTO companies (id, country) VALUES ($1, 'SK'), ($2, 'SK')",
    [companyId, otherCompanyId],
  );
  await pg.query(
    "INSERT INTO company_members (company_id, user_id, role) VALUES ($1, $2, $3)",
    [companyId, user.id, CompanyMemberRole.VIEWER],
  );
  await pg.query(
    `INSERT INTO fixed_assets (
       id, company_id, inventory_number, name, acquisition_cost, currency,
       acquired_on, location, responsible_person, status, commissioned_on,
       depreciation_start_on, useful_life_months, residual_value,
       fiscal_start_month, book_policy
     ) VALUES
       ($1, $4, 'FA-0014', 'Packaging machine', 100000, 'EUR',
        '2024-12-18', 'Workshop', 'Asset team', 'status.commissioned', '2025-01-15',
        '2025-02-01', 120, 0, 1, 'daily-straight-line-v1'),
       ($2, $4, 'FA-0015', 'Spare machine', 100000, 'EUR',
        '2024-12-18', 'Workshop', 'Asset team', 'status.acquired', NULL,
        NULL, NULL, NULL, NULL, NULL),
       ($3, $5, 'FA-0014', 'Other company asset', 100000, 'EUR',
        '2024-12-18', 'Workshop', 'Asset team', 'status.commissioned', '2025-01-15',
        '2025-02-01', 120, 0, 1, 'daily-straight-line-v1'),
       ($6, $4, 'FA-0016', 'Warehouse', 100000, 'EUR',
        '2024-12-18', 'Industrial estate', 'Asset team', 'status.commissioned',
        '2025-01-15', '2025-02-01', 240, 0, 1, 'daily-straight-line-v1')`,
    [
      assetId,
      uncommissionedId,
      otherAssetId,
      companyId,
      otherCompanyId,
      buildingId,
    ],
  );
});

afterAll(() => pg.close());

function worksheet(input: typeof worksheetDefinition.POST.types.RequestInput) {
  return runEndpoint({
    ...context,
    definition: worksheetDefinition.POST,
    handler: worksheetHandler,
    input,
  });
}

it("uses the registered first-use year and returns the canonical asset detail reference", async () => {
  const result = await worksheet({
    ...request,
    assetId,
    acquisitionYear: 2024,
  });
  expect(result).toMatchObject({
    success: true,
    data: {
      asset: {
        id: assetId,
        companyId,
        acquiredOn: "2024-12-18",
        commissionedOn: "2025-01-15",
      },
      profileId: "SK_ADVANCED_TAX_DRAFT_2026",
      periodYears: 5,
      yearNumber: 2,
      annualShare: 4_600,
      adjustment: -1_840,
      remainingYears: [
        { year: 2027, yearNumber: 3 },
        { year: 2028, yearNumber: 4 },
        { year: 2029, yearNumber: 5 },
      ],
    },
  });
  if (!result.success || !result.data.asset) {
    return;
  }
  const asset = result.data.asset;
  expect(
    await runEndpoint({
      ...context,
      definition: assetDefinition.GET,
      handler: assetDetailHandler,
      urlPathParams: { assetId: asset.id },
      input: { companyId: asset.companyId },
    }),
  ).toMatchObject({
    success: true,
    data: {
      id: assetId,
      name: "Packaging machine",
      acquiredOn: "2024-12-18",
      commissionedOn: "2025-01-15",
    },
  });
});

it("uses the existing immovable period for an asset-linked worksheet", async () => {
  const result = await worksheet({
    ...request,
    assetId: buildingId,
    kind: CapitalGoodKind.IMMOVABLE,
  });
  expect(result).toMatchObject({
    success: true,
    data: {
      asset: { id: buildingId, name: "Warehouse" },
      periodYears: 20,
      yearNumber: 2,
      annualShare: 1_150,
      adjustment: -460,
    },
  });
});

it("preserves standalone calculation and requires a first-use source", async () => {
  expect(await worksheet({ ...request, acquisitionYear: 2024 })).toMatchObject({
    success: true,
    data: { yearNumber: 3, adjustment: -1_840 },
  });
  expect(await worksheet(request)).toMatchObject({
    success: false,
    errorType: ErrorResponseTypes.VALIDATION_ERROR,
  });
});

it("rejects foreign, missing and uncommissioned assets", async () => {
  for (const id of [otherAssetId, crypto.randomUUID()]) {
    expect(await worksheet({ ...request, assetId: id })).toMatchObject({
      success: false,
      errorType: ErrorResponseTypes.NOT_FOUND,
    });
  }
  expect(
    await worksheet({
      ...request,
      assetId: uncommissionedId,
      acquisitionYear: 2024,
    }),
  ).toMatchObject({
    success: false,
    errorType: ErrorResponseTypes.VALIDATION_ERROR,
  });
});
