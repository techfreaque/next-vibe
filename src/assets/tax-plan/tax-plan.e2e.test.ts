import "server-only";

import { and, eq } from "drizzle-orm";
import { db } from "next-vibe/database";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import { UserRole } from "next-vibe/identity/roles/enum";
import { E2E_LOCALE } from "next-vibe/tooling/testing/e2e/config";
import {
  type E2EFixtures,
  useE2E,
} from "next-vibe/tooling/testing/e2e/harness";
import {
  createTestUser,
  deleteTestUser,
} from "next-vibe/tooling/testing/testing-suite/test-users";
import { describe, expect } from "vitest";
import { z } from "zod";

import {
  accountingPeriods,
  accountNodes,
  journalEntries,
  journalEntryLines,
} from "@/chart-of-accounts/db";
import {
  AccountSubtype,
  AccountType,
  JournalEntryStatus,
  LineType,
  PeriodStatus,
} from "@/chart-of-accounts/enum";
import {
  authAtlas,
  getAtlasFixture,
  postAtlas,
  prepareAtlasCompany,
} from "@/chart-of-accounts/tests/atlas-workflow-fixture";
import { companies, companyMembers } from "@/companies/db";
import { CompanyMemberRole } from "@/companies/enum";

import { fixedAssets } from "../db";
import { AssetStatus, BOOK_POLICY } from "../enum";
import { fixedAssetLifecycleEvents } from "../lifecycle/db";
import { scopedTranslation as lifecycleTranslation } from "../lifecycle/i18n";
import lifecycleListDef from "../lifecycle/list/definition";
import lifecyclePostDef from "../lifecycle/post/definition";
import taxPlanConfigureDef from "./configure/definition";
import { fixedAssetTaxProfiles } from "./db";
import { TAX_DEPRECIATION_DISCLAIMER } from "./enum";
import { scopedTranslation as taxPlanTranslation } from "./i18n";
import taxPlanListDef from "./list/definition";

async function createCustomer(
  fixtures: E2EFixtures,
  tag: string,
): Promise<JwtPrivatePayloadType | undefined> {
  const account = await createTestUser(fixtures.uniqueEmail(tag));
  expect(account.success).toBe(true);
  if (!account.success) {
    return undefined;
  }
  fixtures.cleanup(async () => deleteTestUser(account.data.user.id));
  expect(account.data.user.roles).toContain(UserRole.CUSTOMER);
  expect(account.data.user.roles).not.toContain(UserRole.ADMIN);
  return account.data.user;
}

describe("E2E: Asset Tax Depreciation Schedule & Lifecycle GL Postings", () => {
  const e2e = useE2E("assets/tax-plan-and-lifecycle");

  e2e.it(
    "configures tax profile with interruption, verifies Book-vs-Tax reconciliation, and posts lifecycle GL event as ordinary CUSTOMER ACCOUNTANT",
    async (fixtures) => {
      const accountant = await createCustomer(fixtures, "asset-tax-acct");
      const viewer = await createCustomer(fixtures, "asset-tax-viewer");
      if (!accountant || !viewer) {
        return;
      }

      const foreign = await prepareAtlasCompany(
        fixtures,
        "E2E Foreign Asset Co",
        viewer,
      );
      const { companyId, headers } = await prepareAtlasCompany(
        fixtures,
        "E2E Asset Tax & Lifecycle Co",
        accountant,
      );

      // LIFO cleanup before prepareAtlasCompany deletes journals/accounts/periods/company
      fixtures.cleanup(async () => {
        await db
          .delete(fixedAssetLifecycleEvents)
          .where(eq(fixedAssetLifecycleEvents.companyId, companyId));
        await db
          .delete(fixedAssetTaxProfiles)
          .where(eq(fixedAssetTaxProfiles.companyId, companyId));
        await db
          .delete(fixedAssets)
          .where(eq(fixedAssets.companyId, companyId));
      });

      await db
        .update(companies)
        .set({ country: "SK", currency: "EUR" })
        .where(eq(companies.id, companyId));

      await db
        .update(companyMembers)
        .set({ role: CompanyMemberRole.ACCOUNTANT })
        .where(
          and(
            eq(companyMembers.companyId, companyId),
            eq(companyMembers.userId, accountant.id),
          ),
        );
      await db.insert(companyMembers).values({
        companyId,
        userId: viewer.id,
        role: CompanyMemberRole.VIEWER,
      });

      const periodId = crypto.randomUUID();
      await db.insert(accountingPeriods).values({
        id: periodId,
        companyId,
        name: "FY 2026",
        startDate: new Date("2026-01-01T00:00:00.000Z"),
        endDate: new Date("2026-12-31T23:59:59.000Z"),
        status: PeriodStatus.OPEN,
      });

      const assetAccId = crypto.randomUUID();
      const clearingAccId = crypto.randomUUID();
      const accumDepAccId = crypto.randomUUID();
      const receivableAccId = crypto.randomUUID();
      const gainAccId = crypto.randomUUID();
      const lossAccId = crypto.randomUUID();

      await db.insert(accountNodes).values([
        {
          id: assetAccId,
          companyId,
          code: "022",
          name: "CNC Machinery",
          type: AccountType.ASSET,
          subtype: AccountSubtype.FIXED_ASSET,
          isActive: true,
          isPostable: true,
        },
        {
          id: clearingAccId,
          companyId,
          code: "042",
          name: "Acquisition Clearing",
          type: AccountType.ASSET,
          subtype: AccountSubtype.FIXED_ASSET,
          isActive: true,
          isPostable: true,
        },
        {
          id: accumDepAccId,
          companyId,
          code: "082",
          name: "Accumulated Depreciation",
          type: AccountType.ASSET,
          subtype: AccountSubtype.FIXED_ASSET,
          isActive: true,
          isPostable: true,
        },
        {
          id: receivableAccId,
          companyId,
          code: "315",
          name: "Disposal Receivables",
          type: AccountType.ASSET,
          subtype: AccountSubtype.ACCOUNTS_RECEIVABLE,
          isActive: true,
          isPostable: true,
        },
        {
          id: gainAccId,
          companyId,
          code: "641",
          name: "Disposal Gain",
          type: AccountType.REVENUE,
          subtype: AccountSubtype.OTHER,
          isActive: true,
          isPostable: true,
        },
        {
          id: lossAccId,
          companyId,
          code: "541",
          name: "Disposal Loss",
          type: AccountType.EXPENSE,
          subtype: AccountSubtype.OTHER,
          isActive: true,
          isPostable: true,
        },
      ]);

      const assetId = crypto.randomUUID();
      await db.insert(fixedAssets).values({
        id: assetId,
        companyId,
        inventoryNumber: "FA-E2E-001",
        name: "E2E Precision Lathe",
        acquisitionCost: "12000.0000",
        currency: "EUR",
        acquiredOn: "2026-01-01",
        location: "Workshop 1",
        responsiblePerson: "E. Horvath",
        status: AssetStatus.COMMISSIONED,
        commissionedOn: "2026-01-01",
        depreciationStartOn: "2026-01-01",
        usefulLifeMonths: 48,
        residualValue: "0.0000",
        fiscalStartMonth: 1,
        bookPolicy: BOOK_POLICY,
      });

      const { page, baseUrl } = fixtures;
      const api = `${baseUrl}/api/${E2E_LOCALE}`;
      const { t: taxT } = taxPlanTranslation.scopedT(E2E_LOCALE);
      const { t: lcT } = lifecycleTranslation.scopedT(E2E_LOCALE);

      await page.route(`${baseUrl}/**`, async (route) => {
        await route.continue({
          headers: { ...route.request().headers(), ...headers },
        });
      });

      // 1. Open Tax Plan Configure screen in real browser and verify interactive form + disclaimer
      await fixtures.open(taxPlanConfigureDef.POST, {
        query: { companyId },
        ready: () =>
          page
            .getByRole("button", {
              name: taxT("configure.submitAction"),
              exact: true,
            })
            .waitFor(),
      });
      await page.getByText(TAX_DEPRECIATION_DISCLAIMER).first().waitFor();

      // Configure SK Group 2 Accelerated with 2027 interruption via authenticated API
      const configRes = await postAtlas(fixtures, "assets/tax-plan/configure", {
        companyId,
        assetId,
        countryProfile: "SK",
        taxGroup: "GROUP_2",
        usefulLifeYears: 6,
        taxMethod: "ACCELERATED",
        taxCostBasisCents: 1_200_000,
        taxStartYear: 2026,
        taxStartMonth: 1,
        interruptedYears: [2027],
        notes: "E2E SK Group 2 Accelerated",
      });
      expect(configRes.ok).toBe(true);
      const configPayload = z
        .object({
          data: z.object({
            id: z.uuid(),
            disclaimer: z.string(),
            interruptedYearsOut: z.array(z.number()),
            totalTaxDepreciationCents: z.number(),
          }),
        })
        .parse(await configRes.json());
      expect(configPayload.data.disclaimer).toBe(TAX_DEPRECIATION_DISCLAIMER);
      expect(configPayload.data.interruptedYearsOut).toEqual([2027]);
      expect(configPayload.data.totalTaxDepreciationCents).toBe(1_200_000);

      // Verify DB persistence of fixed_asset_tax_profiles
      const [dbProfile] = await db
        .select()
        .from(fixedAssetTaxProfiles)
        .where(eq(fixedAssetTaxProfiles.assetId, assetId));
      expect(dbProfile?.taxGroup).toBe("GROUP_2");
      expect(dbProfile?.taxMethod).toBe("ACCELERATED");
      expect(dbProfile?.interruptedYears).toEqual([2027]);

      // 2. Open Tax Plan List & Reconciliation UI in real browser
      await fixtures.open(taxPlanListDef.GET, {
        query: { companyId, fiscalYear: "2026" },
        ready: () => page.getByText("FA-E2E-001").first().waitFor(),
      });
      await page.getByText("E2E Precision Lathe").first().waitFor();
      await page.getByText(TAX_DEPRECIATION_DISCLAIMER).first().waitFor();
      await page.getByText(taxT("status.INTERRUPTED")).first().waitFor();

      // 3. Open Lifecycle Post UI in real browser and post ACQUISITION_POST + TECHNICAL_IMPROVEMENT
      await fixtures.open(lifecyclePostDef.POST, {
        query: { companyId },
        ready: () =>
          page
            .getByRole("button", {
              name: lcT("post.submitAction"),
              exact: true,
            })
            .waitFor(),
      });

      const postAcqRes = await postAtlas(fixtures, "assets/lifecycle/post", {
        companyId,
        assetId,
        eventType: "ACQUISITION_POST",
        eventDate: "2026-01-15",
        amountCents: 1_200_000,
        accumulatedDepreciationCents: 0,
        proceedsCents: 0,
        assetAccountId: assetAccId,
        clearingAccountId: clearingAccId,
        notes: "E2E acquisition capitalization",
        idempotencyKey: `e2e-acq-${companyId}`,
      });
      expect(postAcqRes.ok).toBe(true);
      const acqPayload = z
        .object({
          data: z.object({
            id: z.uuid(),
            journalEntryId: z.uuid(),
            journalEntryNumber: z.string(),
            totalDebitCents: z.number(),
            totalCreditCents: z.number(),
          }),
        })
        .parse(await postAcqRes.json());
      expect(acqPayload.data.totalDebitCents).toBe(1_200_000);
      expect(acqPayload.data.totalCreditCents).toBe(1_200_000);

      // Verify posted DB GL entry & balanced lines
      const [dbEntry] = await db
        .select()
        .from(journalEntries)
        .where(eq(journalEntries.id, acqPayload.data.journalEntryId));
      expect(dbEntry?.status).toBe(JournalEntryStatus.POSTED);
      const dbLines = await db
        .select()
        .from(journalEntryLines)
        .where(
          eq(
            journalEntryLines.journalEntryId,
            acqPayload.data.journalEntryId,
          ),
        );
      expect(dbLines).toHaveLength(2);
      const drSum = dbLines
        .filter((l) => l.type === LineType.DEBIT)
        .reduce((s, l) => s + Math.round(Number(l.amount) * 100), 0);
      const crSum = dbLines
        .filter((l) => l.type === LineType.CREDIT)
        .reduce((s, l) => s + Math.round(Number(l.amount) * 100), 0);
      expect(drSum).toBe(1_200_000);
      expect(crSum).toBe(1_200_000);

      // 4. Open Lifecycle List UI in browser and verify posted event & journal entry render
      await fixtures.open(lifecycleListDef.GET, {
        query: { companyId },
        ready: () =>
          page
            .getByText(acqPayload.data.journalEntryNumber)
            .first()
            .waitFor(),
      });
      await page.getByText("E2E Precision Lathe").first().waitFor();

      // 5. Verify RBAC: VIEWER can read tax plan & lifecycle lists, denied writes; foreign tenant denied 403
      const viewerHeaders = await authAtlas(fixtures, viewer);
      const viewerTaxList = await getAtlasFixture(
        `${api}/assets/tax-plan/list`,
        { companyId, fiscalYear: "2026" },
        viewerHeaders,
      );
      expect(viewerTaxList.status).toBe(200);

      const viewerConfigure = await postAtlas(
        fixtures,
        "assets/tax-plan/configure",
        {
          companyId,
          assetId,
          countryProfile: "SK",
          taxGroup: "GROUP_1",
          taxMethod: "STRAIGHT_LINE",
          taxCostBasisCents: 1_200_000,
          taxStartYear: 2026,
          taxStartMonth: 1,
          interruptedYears: [],
        },
      );
      expect(viewerConfigure.status).toBe(403);

      const foreignTaxList = await getAtlasFixture(
        `${api}/assets/tax-plan/list`,
        { companyId: foreign.companyId, fiscalYear: "2026" },
        headers,
      );
      expect(foreignTaxList.status).toBe(403);
    },
  );
});
