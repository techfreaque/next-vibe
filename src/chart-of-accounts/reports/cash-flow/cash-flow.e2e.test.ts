import { randomUUID } from "node:crypto";

import { and, eq } from "drizzle-orm";
import { createE2ECreditUser } from "next-vibe/agent/ai-stream/testing/e2e-credit-user";
import { db } from "next-vibe/database";
import { leadDb } from "next-vibe/identity/lead/db";
import { UserRole } from "next-vibe/identity/roles/enum";
import { E2E_LOCALE } from "next-vibe/tooling/testing/e2e/config";
import { useE2E } from "next-vibe/tooling/testing/e2e/harness";
import { formatMoney } from "next-vibe/unified-ui/_shared/format-money";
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
import cashFlowDefinition from "./definition";
import { scopedTranslation } from "./i18n";

const from = "2026-01-01";
const to = "2026-12-31";

describe("A10 Cash Flow Statement (Indirect Method) E2E", () => {
  const e2e = useE2E("accounting/cash-flow-statement");

  e2e.it(
    "renders reconciled indirect cash flow for an ordinary CUSTOMER with ACCOUNTANT role and drills into account ledger",
    async (fixtures) => {
      const actor = await createE2ECreditUser("cash-flow-e2e", 0);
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
        "Cash Flow E2E Fixture Co",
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
      const equipmentId = randomUUID();
      const accumDeprId = randomUUID();
      const loanId = randomUUID();
      const capitalId = randomUUID();
      const revenueId = randomUUID();
      const deprExpId = randomUUID();

      await db.insert(accountNodes).values([
        {
          id: bankId,
          companyId,
          code: "1120",
          name: "Fixture Main Bank",
          type: AccountType.ASSET,
          subtype: AccountSubtype.BANK,
        },
        {
          id: arId,
          companyId,
          code: "1130",
          name: "Fixture Accounts Receivable",
          type: AccountType.ASSET,
          subtype: AccountSubtype.ACCOUNTS_RECEIVABLE,
        },
        {
          id: equipmentId,
          companyId,
          code: "1210",
          name: "Fixture Production Equipment",
          type: AccountType.ASSET,
          subtype: AccountSubtype.FIXED_ASSET,
        },
        {
          id: accumDeprId,
          companyId,
          code: "1290",
          name: "Fixture Accumulated Depreciation",
          type: AccountType.ASSET,
          subtype: AccountSubtype.FIXED_ASSET,
        },
        {
          id: loanId,
          companyId,
          code: "2210",
          name: "Fixture Bank Loan",
          type: AccountType.LIABILITY,
          subtype: AccountSubtype.LONG_TERM_DEBT,
        },
        {
          id: capitalId,
          companyId,
          code: "3100",
          name: "Fixture Share Capital",
          type: AccountType.EQUITY,
          subtype: AccountSubtype.SHARE_CAPITAL,
        },
        {
          id: revenueId,
          companyId,
          code: "4100",
          name: "Fixture Sales Revenue",
          type: AccountType.REVENUE,
          subtype: AccountSubtype.REVENUE_SALES,
        },
        {
          id: deprExpId,
          companyId,
          code: "5510",
          name: "Fixture Depreciation Expense",
          type: AccountType.EXPENSE,
          subtype: AccountSubtype.OTHER,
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

      // Opening cash: 10,000.00
      await post({
        entryNumber: "CF-OPEN-001",
        date: "2025-12-20",
        periodId: period2025Id,
        description: "Opening equity deposit",
        lines: [
          { accountId: bankId, type: LineType.DEBIT, amount: 10_000 },
          { accountId: capitalId, type: LineType.CREDIT, amount: 10_000 },
        ],
      });

      // Operating: cash sale +1,500, credit sale AR +500, depreciation 200 (net income 1,800, +200 non-cash, -500 AR => operating CF = +1,500)
      await post({
        entryNumber: "CF-SALE-001",
        date: "2026-02-10",
        periodId: period2026Id,
        description: "Cash consulting sale",
        lines: [
          { accountId: bankId, type: LineType.DEBIT, amount: 1500 },
          { accountId: revenueId, type: LineType.CREDIT, amount: 1500 },
        ],
      });
      await post({
        entryNumber: "CF-AR-001",
        date: "2026-03-10",
        periodId: period2026Id,
        description: "Credit customer invoice",
        lines: [
          { accountId: arId, type: LineType.DEBIT, amount: 500 },
          { accountId: revenueId, type: LineType.CREDIT, amount: 500 },
        ],
      });
      await post({
        entryNumber: "CF-DEPR-001",
        date: "2026-03-31",
        periodId: period2026Id,
        description: "Monthly equipment depreciation",
        lines: [
          { accountId: deprExpId, type: LineType.DEBIT, amount: 200 },
          { accountId: accumDeprId, type: LineType.CREDIT, amount: 200 },
        ],
      });

      // Investing: equipment purchase -3,000
      await post({
        entryNumber: "CF-CAPEX-001",
        date: "2026-04-15",
        periodId: period2026Id,
        description: "CNC machine purchase",
        lines: [
          {
            accountId: equipmentId,
            type: LineType.DEBIT,
            amount: 3000,
            description: "CNC machine acquisition line",
          },
          { accountId: bankId, type: LineType.CREDIT, amount: 3000 },
        ],
      });

      // Financing: bank loan +4,000
      await post({
        entryNumber: "CF-LOAN-001",
        date: "2026-05-01",
        periodId: period2026Id,
        description: "Working capital bank loan",
        lines: [
          { accountId: bankId, type: LineType.DEBIT, amount: 4000 },
          { accountId: loanId, type: LineType.CREDIT, amount: 4000 },
        ],
      });

      const { page, capture } = fixtures;
      const { t } = scopedTranslation.scopedT(E2E_LOCALE);

      await page.setViewportSize({ width: 1440, height: 900 });
      await fixtures.open(cashFlowDefinition.GET, {
        query: { companyId, from, to },
        ready: async () => {
          await page
            .getByText(t("widget.reconciled"), { exact: true })
            .filter({ visible: true })
            .last()
            .waitFor();
        },
      });

      const apiResponse = await getAtlasFixture(
        `${fixtures.baseUrl}/api/${E2E_LOCALE}/chart-of-accounts/reports/cash-flow`,
        { companyId, from, to },
        headers,
      );
      expect(apiResponse.ok).toBe(true);
      const reportData = z
        .object({
          success: z.literal(true),
          data: cashFlowDefinition.GET.responseSchema,
        })
        .parse(await apiResponse.json()).data;
      expect(reportData.openingCash).toBe(10_000);
      expect(reportData.operatingCashFlow).toBe(1500);
      expect(reportData.investingCashFlow).toBe(-3000);
      expect(reportData.financingCashFlow).toBe(4000);
      expect(reportData.closingCash).toBe(12_500);
      expect(reportData.reconciles).toBe(true);
      expect(reportData.difference).toBe(0);

      // Verify visible summary figures & reconciled status
      await page
        .getByText(formatMoney(12_500, "EUR", E2E_LOCALE))
        .filter({ visible: true })
        .first()
        .waitFor();
      await page
        .getByText(t("widget.reconciled"), { exact: true })
        .filter({ visible: true })
        .first()
        .waitFor();

      // Click the Equipment line to drill into the underlying account ledger
      const drillCapture = await capture(ledgerDefinition.GET, async () => {
        await page
          .getByRole("button", {
            name: "Fixture Production Equipment",
            exact: true,
          })
          .filter({ visible: true })
          .first()
          .click();
      });

      expect(drillCapture.response.success).toBe(true);
      if (drillCapture.response.success) {
        expect(drillCapture.response.data.totalCount).toBe(1);
        expect(drillCapture.response.data.lines[0]?.entryNumber).toBe(
          "CF-CAPEX-001",
        );
      }
      await page
        .getByText("CNC machine acquisition line", { exact: false })
        .filter({ visible: true })
        .first()
        .waitFor();
    },
  );
});
