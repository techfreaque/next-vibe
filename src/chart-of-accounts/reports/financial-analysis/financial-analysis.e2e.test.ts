import { randomUUID } from "node:crypto";

import { and, eq } from "drizzle-orm";
import { createE2ECreditUser } from "next-vibe/agent/ai-stream/testing/e2e-credit-user";
import { db } from "next-vibe/database";
import { leadDb } from "next-vibe/identity/lead/db";
import { UserRole } from "next-vibe/identity/roles/enum";
import { E2E_LOCALE } from "next-vibe/tooling/testing/e2e/config";
import { useE2E } from "next-vibe/tooling/testing/e2e/harness";
import { describe, expect } from "vitest";
import { z } from "zod";

import { companyMembers } from "@/companies/db";
import { CompanyMemberRole } from "@/companies/enum";

import {
  accountingPeriods,
  accountNodes,
  journalEntries,
  journalEntryLines,
} from "../../db";
import {
  AccountSubtype,
  AccountType,
  JournalEntryStatus,
  JournalSourceType,
  LineType,
  PeriodStatus,
} from "../../enum";
import ledgerDefinition from "../../ledger/[accountId]/definition";
import {
  getAtlasFixture,
  prepareAtlasCompany,
} from "../../tests/atlas-workflow-fixture";
import financialAnalysisDefinition from "./definition";
import { scopedTranslation } from "./i18n";

const from = "2026-01-01";
const to = "2026-12-31";

describe("Financial Analysis & Ratios E2E", () => {
  const e2e = useE2E("accounting/financial-analysis");

  e2e.it(
    "renders financial ratios, DuPont tree, draft risk disclaimer for an ordinary CUSTOMER with ACCOUNTANT role and drills from vertical analysis into account ledger",
    async (fixtures) => {
      const actor = await createE2ECreditUser("financial-analysis-e2e", 0);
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
        "Financial Analysis E2E Fixture Co",
        {
          ...actor.user,
          leadId: link.leadId,
        },
      );

      // Assign ACCOUNTANT role (not OWNER/ADMIN) to prove standard accountant access works
      await db
        .update(companyMembers)
        .set({ role: CompanyMemberRole.ACCOUNTANT })
        .where(
          and(
            eq(companyMembers.companyId, companyId),
            eq(companyMembers.userId, actor.user.id),
          ),
        );

      const period2025Id = randomUUID();
      const period2026Id = randomUUID();
      await db.insert(accountingPeriods).values([
        {
          id: period2025Id,
          companyId,
          name: "FY 2025 Fixture",
          startDate: new Date("2025-01-01T00:00:00.000Z"),
          endDate: new Date("2025-12-31T00:00:00.000Z"),
          status: PeriodStatus.OPEN,
        },
        {
          id: period2026Id,
          companyId,
          name: "FY 2026 Fixture",
          startDate: new Date("2026-01-01T00:00:00.000Z"),
          endDate: new Date("2026-12-31T00:00:00.000Z"),
          status: PeriodStatus.OPEN,
        },
      ]);

      const bankId = randomUUID();
      const arId = randomUUID();
      const inventoryId = randomUUID();
      const apId = randomUUID();
      const loanId = randomUUID();
      const capitalId = randomUUID();
      const revenueId = randomUUID();
      const cogsId = randomUUID();
      const payrollId = randomUUID();
      const interestId = randomUUID();

      await db.insert(accountNodes).values([
        {
          id: bankId,
          companyId,
          code: "1010",
          name: "Fixture Operating Bank",
          type: AccountType.ASSET,
          subtype: AccountSubtype.BANK,
        },
        {
          id: arId,
          companyId,
          code: "1100",
          name: "Fixture Trade Receivables",
          type: AccountType.ASSET,
          subtype: AccountSubtype.ACCOUNTS_RECEIVABLE,
        },
        {
          id: inventoryId,
          companyId,
          code: "1200",
          name: "Fixture Merchandise Inventory",
          type: AccountType.ASSET,
          subtype: AccountSubtype.INVENTORY,
        },
        {
          id: apId,
          companyId,
          code: "2010",
          name: "Fixture Trade Payables",
          type: AccountType.LIABILITY,
          subtype: AccountSubtype.ACCOUNTS_PAYABLE,
        },
        {
          id: loanId,
          companyId,
          code: "2500",
          name: "Fixture Term Loan",
          type: AccountType.LIABILITY,
          subtype: AccountSubtype.LONG_TERM_DEBT,
        },
        {
          id: capitalId,
          companyId,
          code: "3000",
          name: "Fixture Share Capital",
          type: AccountType.EQUITY,
          subtype: AccountSubtype.SHARE_CAPITAL,
        },
        {
          id: revenueId,
          companyId,
          code: "4000",
          name: "Fixture Enterprise Sales",
          type: AccountType.REVENUE,
          subtype: AccountSubtype.REVENUE_SALES,
        },
        {
          id: cogsId,
          companyId,
          code: "5000",
          name: "Fixture Cost of Goods",
          type: AccountType.EXPENSE,
          subtype: AccountSubtype.COGS,
        },
        {
          id: payrollId,
          companyId,
          code: "5100",
          name: "Fixture Payroll Expense",
          type: AccountType.EXPENSE,
          subtype: AccountSubtype.PAYROLL,
        },
        {
          id: interestId,
          companyId,
          code: "562",
          name: "Fixture Loan Interest",
          type: AccountType.EXPENSE,
          subtype: AccountSubtype.FINANCIAL_EXPENSE,
        },
      ]);

      const post = async (params: {
        entryNumber: string;
        date: string;
        periodId: string;
        description: string;
        lines: ReadonlyArray<{
          accountId: string;
          type: (typeof LineType)[keyof typeof LineType];
          amount: number;
          description?: string;
        }>;
      }): Promise<void> => {
        const entryId = randomUUID();
        await db.insert(journalEntries).values({
          id: entryId,
          companyId,
          periodId: params.periodId,
          entryNumber: params.entryNumber,
          date: new Date(`${params.date}T00:00:00.000Z`),
          description: params.description,
          status: JournalEntryStatus.POSTED,
          sourceType: JournalSourceType.MANUAL,
        });
        await db.insert(journalEntryLines).values(
          params.lines.map((line, sortOrder) => ({
            journalEntryId: entryId,
            accountId: line.accountId,
            type: line.type,
            amount: line.amount,
            currency: "EUR",
            description: line.description ?? params.description,
            sortOrder,
          })),
        );
      };

      // FY 2025 base
      await post({
        entryNumber: "FA-25-01",
        date: "2025-02-01",
        periodId: period2025Id,
        description: "2025 capital and term loan",
        lines: [
          { accountId: bankId, type: LineType.DEBIT, amount: 40_000 },
          { accountId: capitalId, type: LineType.CREDIT, amount: 30_000 },
          { accountId: loanId, type: LineType.CREDIT, amount: 10_000 },
        ],
      });
      await post({
        entryNumber: "FA-25-02",
        date: "2025-06-01",
        periodId: period2025Id,
        description: "2025 sales and inventory",
        lines: [
          { accountId: arId, type: LineType.DEBIT, amount: 50_000 },
          { accountId: revenueId, type: LineType.CREDIT, amount: 50_000 },
          { accountId: inventoryId, type: LineType.DEBIT, amount: 20_000 },
          { accountId: apId, type: LineType.CREDIT, amount: 20_000 },
          { accountId: cogsId, type: LineType.DEBIT, amount: 15_000 },
          { accountId: inventoryId, type: LineType.CREDIT, amount: 15_000 },
          { accountId: payrollId, type: LineType.DEBIT, amount: 15_000 },
          { accountId: bankId, type: LineType.CREDIT, amount: 15_000 },
          { accountId: interestId, type: LineType.DEBIT, amount: 1000 },
          { accountId: bankId, type: LineType.CREDIT, amount: 1000 },
        ],
      });

      // FY 2026 activity
      await post({
        entryNumber: "FA-26-01",
        date: "2026-04-15",
        periodId: period2026Id,
        description: "2026 enterprise software sales",
        lines: [
          { accountId: bankId, type: LineType.DEBIT, amount: 80_000 },
          {
            accountId: revenueId,
            type: LineType.CREDIT,
            amount: 80_000,
            description: "Enterprise annual contract posting",
          },
        ],
      });
      await post({
        entryNumber: "FA-26-02",
        date: "2026-05-20",
        periodId: period2026Id,
        description: "2026 operating and interest costs",
        lines: [
          { accountId: cogsId, type: LineType.DEBIT, amount: 20_000 },
          { accountId: bankId, type: LineType.CREDIT, amount: 20_000 },
          { accountId: payrollId, type: LineType.DEBIT, amount: 20_000 },
          { accountId: bankId, type: LineType.CREDIT, amount: 20_000 },
          { accountId: interestId, type: LineType.DEBIT, amount: 1000 },
          { accountId: bankId, type: LineType.CREDIT, amount: 1000 },
        ],
      });

      const { page, capture } = fixtures;
      const { t } = scopedTranslation.scopedT(E2E_LOCALE);

      await page.setViewportSize({ width: 1440, height: 900 });
      await fixtures.open(financialAnalysisDefinition.GET, {
        query: { companyId, from, to },
        ready: async () => {
          await page
            .getByText(t("widget.sectionDupont"), { exact: false })
            .filter({ visible: true })
            .first()
            .waitFor();
        },
      });

      // Verify exact API payload via getAtlasFixture (NOT capture on SSR initial GET)
      const apiResponse = await getAtlasFixture(
        `${fixtures.baseUrl}/api/${E2E_LOCALE}/chart-of-accounts/reports/financial-analysis`,
        { companyId, from, to },
        headers,
      );
      expect(apiResponse.ok).toBe(true);
      const reportData = z
        .object({
          success: z.literal(true),
          data: financialAnalysisDefinition.GET.responseSchema,
        })
        .parse(await apiResponse.json()).data;

      expect(reportData.baseTotals.current.revenue).toBe(80_000);
      expect(reportData.profitability.grossMargin.current).toBeCloseTo(0.75, 10);
      expect(reportData.riskScores.isDraftModel).toBe(true);
      expect(reportData.riskScores.altmanZPrime.score).not.toBeNull();
      expect(reportData.riskScores.in05.score).not.toBeNull();
      expect(reportData.riskScores.taffler.score).not.toBeNull();
      expect(
        reportData.view?.blocks.find(({ id }) => id === "financialVerticalPnl")
          ?.result?.kind,
      ).toBe("records");

      // Verify visible ratio cards, DuPont section, and draft risk score disclaimer
      await page
        .getByText(t("widget.sectionLiquidity"), { exact: false })
        .filter({ visible: true })
        .first()
        .waitFor();
      await page
        .getByText(t("widget.dupontIdentityHint"), { exact: false })
        .filter({ visible: true })
        .first()
        .waitFor();
      await page
        .getByText(t("widget.riskDisclaimerBody"), { exact: false })
        .filter({ visible: true })
        .first()
        .waitFor();

      // Click the vertical-analysis revenue account line to drill into the ledger
      const drillCapture = await capture(ledgerDefinition.GET, async () => {
        await page
          .getByRole("button", {
            name: "Fixture Enterprise Sales",
            exact: false,
          })
          .filter({ visible: true })
          .first()
          .click();
      });

      expect(drillCapture.response.success).toBe(true);
      if (drillCapture.response.success) {
        expect(drillCapture.response.data.totalCount).toBe(1);
        expect(drillCapture.response.data.lines[0]?.entryNumber).toBe(
          "FA-26-01",
        );
      }
      await page
        .getByText("Enterprise annual contract posting", { exact: false })
        .filter({ visible: true })
        .first()
        .waitFor();
    },
  );
});
