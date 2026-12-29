import { randomUUID } from "node:crypto";

import { and, eq } from "drizzle-orm";
import { createE2ECreditUser } from "next-vibe/agent/ai-stream/testing/e2e-credit-user";
import { db } from "next-vibe/database";
import { leadDb } from "next-vibe/identity/lead/db";
import { UserRole } from "next-vibe/identity/roles/enum";
import { E2E_LOCALE } from "next-vibe/tooling/testing/e2e/config";
import { scopedTranslation as collectionTranslation } from "next-vibe/unified-ui/templates/collection/i18n";
import { useE2E } from "next-vibe/tooling/testing/e2e/harness";
import { formatMoney } from "next-vibe/unified-ui/_shared/format-money";
import { describe, expect } from "vitest";
import { z } from "zod";

import {
  accountingPeriods,
  accountNodes,
  journalEntries,
  journalEntryLines,
} from "@/chart-of-accounts/db";
import {
  accountingDimensionRules,
  accountingDimensions,
  journalLineDimensions,
} from "@/chart-of-accounts/dimensions/db";
import { scopedTranslation as dimensionsTranslation } from "@/chart-of-accounts/dimensions/i18n";
import dimensionsManageDef from "@/chart-of-accounts/dimensions/manage/definition";
import dimensionReportDef from "@/chart-of-accounts/dimensions/report/definition";
import {
  AccountSubtype,
  AccountType,
  JournalEntryStatus,
  JournalSourceType,
  LineType,
  PeriodStatus,
} from "@/chart-of-accounts/enum";
import ledgerDefinition from "@/chart-of-accounts/ledger/[accountId]/definition";
import {
  authAtlas,
  getAtlasFixture,
  postAtlas,
  prepareAtlasCompany,
} from "@/chart-of-accounts/tests/atlas-workflow-fixture";
import { companies, companyMembers } from "@/companies/db";
import { CompanyMemberRole } from "@/companies/enum";

import { financeBudgetLines, financeBudgets } from "./db";
import { scopedTranslation as budgetsTranslation } from "./i18n";
import budgetManageDef from "./manage/definition";
import budgetVarianceDef from "./variance/definition";

describe("Accounting Dimensions & Budget-vs-Actuals Variance E2E", () => {
  const e2e = useE2E("finance/dimensions-and-budget-variance");

  e2e.it(
    "renders dimensions management, reconciled Cost Centre P&L, and Budget Variance with ledger drill-down for ordinary CUSTOMER + ACCOUNTANT role",
    async (fixtures) => {
      const actor = await createE2ECreditUser("dims-budgets-e2e", 0);
      fixtures.cleanup(actor.remove);
      expect(actor.user.roles).toContain(UserRole.CUSTOMER);
      expect(actor.user.roles).not.toContain(UserRole.ADMIN);

      const link = await leadDb.query.userLeadLinks.findFirst({
        where: (lead, { eq: equals }) => equals(lead.userId, actor.user.id),
      });
      expect(link).toBeDefined();
      if (!link) {
        return;
      }

      const { companyId, headers } = await prepareAtlasCompany(
        fixtures,
        "Dimensions & Budgets E2E Co",
        {
          ...actor.user,
          leadId: link.leadId,
        },
      );

      // LIFO cleanup before prepareAtlasCompany removes journal/accounts/company
      fixtures.cleanup(async () => {
        await db
          .delete(financeBudgetLines)
          .where(eq(financeBudgetLines.companyId, companyId));
        await db
          .delete(financeBudgets)
          .where(eq(financeBudgets.companyId, companyId));
        await db
          .delete(journalLineDimensions)
          .where(eq(journalLineDimensions.companyId, companyId));
        await db
          .delete(accountingDimensionRules)
          .where(eq(accountingDimensionRules.companyId, companyId));
        await db
          .delete(accountingDimensions)
          .where(eq(accountingDimensions.companyId, companyId));
      });

      await db
        .update(companies)
        .set({ country: "SK", currency: "EUR" })
        .where(eq(companies.id, companyId));

      // Assign ACCOUNTANT role (not OWNER/ADMIN)
      await db
        .update(companyMembers)
        .set({ role: CompanyMemberRole.ACCOUNTANT })
        .where(
          and(
            eq(companyMembers.companyId, companyId),
            eq(companyMembers.userId, actor.user.id),
          ),
        );

      const periodId = randomUUID();
      await db.insert(accountingPeriods).values({
        id: periodId,
        companyId,
        name: "FY 2026 E2E",
        startDate: new Date("2026-01-01T00:00:00.000Z"),
        endDate: new Date("2026-12-31T00:00:00.000Z"),
        status: PeriodStatus.OPEN,
      });

      const bankId = randomUUID();
      const revenueId = randomUUID();
      const cloudExpId = randomUUID();
      const officeExpId = randomUUID();

      await db.insert(accountNodes).values([
        {
          id: bankId,
          companyId,
          code: "221",
          name: "E2E Bank EUR",
          type: AccountType.ASSET,
          subtype: AccountSubtype.BANK,
        },
        {
          id: revenueId,
          companyId,
          code: "602",
          name: "E2E Consulting Revenue",
          type: AccountType.REVENUE,
          subtype: AccountSubtype.REVENUE_SERVICE,
        },
        {
          id: cloudExpId,
          companyId,
          code: "518",
          name: "E2E Cloud Hosting",
          type: AccountType.EXPENSE,
          subtype: AccountSubtype.OPEX,
        },
        {
          id: officeExpId,
          companyId,
          code: "519",
          name: "E2E Office Overhead",
          type: AccountType.EXPENSE,
          subtype: AccountSubtype.OPEX,
        },
      ]);

      // Seed cost centres & rule
      const engDimId = randomUUID();
      const salesDimId = randomUUID();
      await db.insert(accountingDimensions).values([
        {
          id: engDimId,
          companyId,
          dimensionType: "COST_CENTRE",
          code: "CC-ENG",
          name: "Engineering Centre",
          description: "Platform engineering",
          isActive: true,
          createdByUserId: actor.user.id,
        },
        {
          id: salesDimId,
          companyId,
          dimensionType: "COST_CENTRE",
          code: "CC-SALES",
          name: "Sales Centre",
          description: "Revenue operations",
          isActive: true,
          createdByUserId: actor.user.id,
        },
      ]);

      await db.insert(accountingDimensionRules).values({
        companyId,
        dimensionId: engDimId,
        accountId: cloudExpId,
        keywordPattern: "Cloud",
        priority: 10,
        isActive: true,
      });

      // Seed posted GL entries in Q1 2026
      const jeRevId = randomUUID();
      const revLineId = randomUUID();
      await db.insert(journalEntries).values({
        id: jeRevId,
        companyId,
        periodId,
        entryNumber: "E2E-DB-001",
        date: new Date("2026-02-10T00:00:00.000Z"),
        description: "E2E client retainer",
        status: JournalEntryStatus.POSTED,
        sourceType: JournalSourceType.MANUAL,
      });
      await db.insert(journalEntryLines).values([
        {
          journalEntryId: jeRevId,
          accountId: bankId,
          type: LineType.DEBIT,
          amount: 10_000,
          currency: "EUR",
          sortOrder: 0,
        },
        {
          id: revLineId,
          journalEntryId: jeRevId,
          accountId: revenueId,
          type: LineType.CREDIT,
          amount: 10_000,
          currency: "EUR",
          sortOrder: 1,
        },
      ]);

      const jeCloudId = randomUUID();
      const cloudLineId = randomUUID();
      await db.insert(journalEntries).values({
        id: jeCloudId,
        companyId,
        periodId,
        entryNumber: "E2E-DB-002",
        date: new Date("2026-02-20T00:00:00.000Z"),
        description: "E2E Cloud cluster invoice",
        status: JournalEntryStatus.POSTED,
        sourceType: JournalSourceType.MANUAL,
      });
      await db.insert(journalEntryLines).values([
        {
          id: cloudLineId,
          journalEntryId: jeCloudId,
          accountId: cloudExpId,
          type: LineType.DEBIT,
          amount: 2400,
          currency: "EUR",
          description: "Production cloud hosting line",
          sortOrder: 0,
        },
        {
          journalEntryId: jeCloudId,
          accountId: bankId,
          type: LineType.CREDIT,
          amount: 2400,
          currency: "EUR",
          sortOrder: 1,
        },
      ]);

      // Unallocated office expense 600 EUR
      const jeOfficeId = randomUUID();
      await db.insert(journalEntries).values({
        id: jeOfficeId,
        companyId,
        periodId,
        entryNumber: "E2E-DB-003",
        date: new Date("2026-03-05T00:00:00.000Z"),
        description: "E2E general office supplies",
        status: JournalEntryStatus.POSTED,
        sourceType: JournalSourceType.MANUAL,
      });
      await db.insert(journalEntryLines).values([
        {
          journalEntryId: jeOfficeId,
          accountId: officeExpId,
          type: LineType.DEBIT,
          amount: 600,
          currency: "EUR",
          sortOrder: 0,
        },
        {
          journalEntryId: jeOfficeId,
          accountId: bankId,
          type: LineType.CREDIT,
          amount: 600,
          currency: "EUR",
          sortOrder: 1,
        },
      ]);

      // Allocate revenue 50/50 and cloud 100% to CC-ENG
      await db.insert(journalLineDimensions).values([
        {
          companyId,
          journalEntryLineId: revLineId,
          dimensionId: engDimId,
          amount: 5000,
          percentage: 50,
          assignedBy: "MANUAL",
          assignedByUserId: actor.user.id,
        },
        {
          companyId,
          journalEntryLineId: revLineId,
          dimensionId: salesDimId,
          amount: 5000,
          percentage: 50,
          assignedBy: "MANUAL",
          assignedByUserId: actor.user.id,
        },
        {
          companyId,
          journalEntryLineId: cloudLineId,
          dimensionId: engDimId,
          amount: 2400,
          percentage: 100,
          assignedBy: "RULE",
          assignedByUserId: actor.user.id,
        },
      ]);

      // Seed active FY 2026 budget (Revenue target 12,000 -> under-target; Cloud cap 2,000 -> over-budget)
      const budgetId = randomUUID();
      await db.insert(financeBudgets).values({
        id: budgetId,
        companyId,
        name: "E2E Operating Budget 2026",
        fiscalYear: 2026,
        currency: "EUR",
        status: "ACTIVE",
        dimensionId: null,
        createdByUserId: actor.user.id,
      });
      await db.insert(financeBudgetLines).values([
        {
          budgetId,
          companyId,
          accountId: revenueId,
          month: 2,
          budgetAmount: 12_000,
        },
        {
          budgetId,
          companyId,
          accountId: cloudExpId,
          month: 2,
          budgetAmount: 2000,
        },
      ]);

      // Verify DB state directly
      const storedDims = await db
        .select({ id: accountingDimensions.id })
        .from(accountingDimensions)
        .where(eq(accountingDimensions.companyId, companyId));
      expect(storedDims).toHaveLength(2);
      const storedBudgetLines = await db
        .select({ id: financeBudgetLines.id })
        .from(financeBudgetLines)
        .where(eq(financeBudgetLines.budgetId, budgetId));
      expect(storedBudgetLines).toHaveLength(2);

      const { page, capture } = fixtures;
      const { t: tDim } = dimensionsTranslation.scopedT(E2E_LOCALE);
      const { t: collection } = collectionTranslation.scopedT(E2E_LOCALE);
      const { t: tBud } = budgetsTranslation.scopedT(E2E_LOCALE);

      await page.setViewportSize({ width: 1440, height: 900 });

      // 1. Visit Accounting Dimensions Management (no capture on SSR GET)
      await fixtures.open(dimensionsManageDef.GET, {
        query: { companyId },
        ready: async () => {
          await page
            .getByText("Engineering Centre", { exact: true })
            .filter({ visible: true })
            .first()
            .waitFor();
        },
      });
      await page
        .getByText("CC-ENG", { exact: true })
        .filter({ visible: true })
        .first()
        .waitFor();

      await page.getByRole("button", { name: collection("openNamed", { name: "Engineering Centre" }), exact: true }).filter({ visible: true }).first().click();
      await page.getByText("Platform engineering", { exact: true }).filter({ visible: true }).first().waitFor();

      // 2. Visit Cost Centre P&L Report & verify API tie-out
      await fixtures.open(dimensionReportDef.GET, {
        query: { companyId, from: "2026-01-01", to: "2026-03-31" },
        ready: async () => {
          await page
            .getByText(tDim("widget.reconciled"), { exact: true })
            .filter({ visible: true })
            .first()
            .waitFor();
        },
      });

      const dimApi = await getAtlasFixture(
        `${fixtures.baseUrl}/api/${E2E_LOCALE}/chart-of-accounts/dimensions/report`,
        { companyId, from: "2026-01-01", to: "2026-03-31" },
        headers,
      );
      expect(dimApi.ok).toBe(true);
      const dimReport = z
        .object({
          success: z.literal(true),
          data: dimensionReportDef.GET.responseSchema,
        })
        .parse(await dimApi.json()).data;

      expect(dimReport.reconciles).toBe(true);
      expect(dimReport.totalRevenue).toBe(10_000);
      expect(dimReport.totalExpenses).toBe(3000);
      expect(dimReport.unallocated.expenses).toBe(600);

      await fixtures.open(budgetManageDef.GET, {
        query: { companyId },
        ready: () => page.getByText("E2E Operating Budget 2026", { exact: true }).filter({ visible: true }).first().waitFor(),
      });
      await page.getByRole("button", { name: collection("openNamed", { name: "E2E Operating Budget 2026" }), exact: true }).filter({ visible: true }).first().click();
      await page.getByText(tBud("widget.overBudgetBadge"), { exact: true }).filter({ visible: true }).first().waitFor();

      const archive = await postAtlas(
        fixtures,
        `finance/budgets/manage/${budgetId}/archive`,
        { companyId },
      );
      expect(archive.ok).toBe(true);
      const [archived] = await db.select({ status: financeBudgets.status })
        .from(financeBudgets).where(eq(financeBudgets.id, budgetId));
      expect(archived?.status).toBe("ARCHIVED");
      const use = await postAtlas(
        fixtures,
        `finance/budgets/manage/${budgetId}/use`,
        { companyId },
      );
      expect(use.ok).toBe(true);
      const [active] = await db.select({ status: financeBudgets.status })
        .from(financeBudgets).where(eq(financeBudgets.id, budgetId));
      expect(active?.status).toBe("ACTIVE");

      // 3. Visit Budget vs. Actuals Variance Report (no capture on SSR GET)
      await fixtures.open(budgetVarianceDef.GET, {
        query: { companyId, budgetId, fromMonth: "1", toMonth: "3" },
        ready: async () => {
          await page
            .getByText("E2E Operating Budget 2026", { exact: true })
            .filter({ visible: true })
            .first()
            .waitFor();
        },
      });

      const varApi = await getAtlasFixture(
        `${fixtures.baseUrl}/api/${E2E_LOCALE}/finance/budgets/variance`,
        { companyId, budgetId, fromMonth: "1", toMonth: "3" },
        headers,
      );
      expect(varApi.ok).toBe(true);
      const varReport = z
        .object({
          success: z.literal(true),
          data: budgetVarianceDef.GET.responseSchema,
        })
        .parse(await varApi.json()).data;

      expect(varReport.totalBudgetRevenue).toBe(12_000);
      expect(varReport.totalActualRevenue).toBe(10_000);
      expect(varReport.revenueVariance).toBe(-2000);
      expect(varReport.totalBudgetExpenses).toBe(2000);
      expect(varReport.totalActualExpenses).toBe(3000);
      expect(varReport.overBudgetCount).toBe(2); // Cloud (2400 > 2000) & unbudgeted Office (600 > 0)
      expect(varReport.underTargetCount).toBe(1); // Consulting Revenue (10000 < 12000)

      await page
        .getByText(tBud("widget.overBudgetBadge"), { exact: true })
        .filter({ visible: true })
        .first()
        .waitFor();
      await page
        .getByText(tBud("widget.underTargetBadge"), { exact: true })
        .filter({ visible: true })
        .first()
        .waitFor();
      await page
        .getByText(formatMoney(2400, "EUR", E2E_LOCALE))
        .filter({ visible: true })
        .first()
        .waitFor();

      // 4. Drill down from Cloud Hosting variance line into account ledger
      const drillCapture = await capture(ledgerDefinition.GET, async () => {
        await page
          .getByRole("button", { name: "E2E Cloud Hosting", exact: true })
          .filter({ visible: true })
          .first()
          .click();
      });

      expect(drillCapture.response.success).toBe(true);
      if (drillCapture.response.success) {
        expect(drillCapture.response.data.totalCount).toBe(1);
        expect(drillCapture.response.data.lines[0]?.entryNumber).toBe(
          "E2E-DB-002",
        );
      }
      await page
        .getByText("Production cloud hosting line", { exact: false })
        .filter({ visible: true })
        .first()
        .waitFor();
      const outsider = await createE2ECreditUser("dimensions-outsider", 0);
      fixtures.cleanup(outsider.remove);
      const outsiderHeaders = await authAtlas(fixtures, outsider.user);
      const privateDimension = await getAtlasFixture(
        `${fixtures.baseUrl}/api/${E2E_LOCALE}/chart-of-accounts/dimensions/manage/${engDimId}`,
        { companyId, kind: "dimension" },
        outsiderHeaders,
      );
      expect(privateDimension.status).toBe(404);

    },
  );
});
