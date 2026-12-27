import { randomUUID } from "node:crypto";

import { and, eq, sql } from "drizzle-orm";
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
import { financialStatementNotes } from "../../statements/notes/db";
import statementNotesDefinition from "../../statements/notes/definition";
import { StatementNoteStatus } from "../../statements/notes/enum";
import { scopedTranslation as notesTranslation } from "../../statements/notes/i18n";
import { STATUTORY_DRAFT_DISCLAIMER } from "../../statements/notes/model";
import {
  getAtlasFixture,
  postAtlas,
  prepareAtlasCompany,
} from "../../tests/atlas-workflow-fixture";
import equityChangesDefinition from "./definition";
import { scopedTranslation } from "./i18n";

const from = "2026-01-01";
const to = "2026-12-31";

describe("Statement of Changes in Equity & Financial Statement Notes E2E", () => {
  const e2e = useE2E("accounting/equity-changes-and-notes");

  e2e.it(
    "renders reconciled equity roll-forward with ledger drill-down and auto-populated financial statement notes with profit disposition for an ordinary CUSTOMER with ACCOUNTANT role",
    async (fixtures) => {
      // Ensure additive table exists when running before schema migration generation
      await db.execute(sql`
        CREATE TABLE IF NOT EXISTS financial_statement_notes (
          id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
          company_id uuid NOT NULL REFERENCES companies(id) ON DELETE RESTRICT,
          fiscal_year integer NOT NULL,
          status text NOT NULL DEFAULT 'status.draft',
          accounting_policies_summary text NOT NULL DEFAULT '',
          going_concern_note text NOT NULL DEFAULT '',
          subsequent_events_note text,
          contingent_liabilities_note text,
          profit_disposition_resolution jsonb,
          revision integer NOT NULL DEFAULT 1,
          updated_by_user_id uuid NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
          created_at timestamp DEFAULT now() NOT NULL,
          updated_at timestamp DEFAULT now() NOT NULL,
          UNIQUE (company_id, fiscal_year)
        )
      `);

      const actor = await createE2ECreditUser("equity-notes-e2e", 0);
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
        "Equity Notes E2E Fixture Co",
        {
          ...actor.user,
          leadId: link.leadId,
        },
      );
      fixtures.cleanup(async () => {
        await db
          .delete(financialStatementNotes)
          .where(eq(financialStatementNotes.companyId, companyId));
      });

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
      const capitalId = randomUUID();
      const reserveId = randomUUID();
      const retainedId = randomUUID();
      const revenueId = randomUUID();
      const expenseId = randomUUID();

      await db.insert(accountNodes).values([
        {
          id: bankId,
          companyId,
          code: "221",
          name: "Fixture Main Bank",
          type: AccountType.ASSET,
          subtype: AccountSubtype.BANK,
        },
        {
          id: capitalId,
          companyId,
          code: "411",
          name: "Fixture Share Capital",
          type: AccountType.EQUITY,
          subtype: AccountSubtype.SHARE_CAPITAL,
        },
        {
          id: reserveId,
          companyId,
          code: "421",
          name: "Fixture Legal Reserve",
          type: AccountType.EQUITY,
          subtype: AccountSubtype.OTHER,
        },
        {
          id: retainedId,
          companyId,
          code: "428",
          name: "Fixture Retained Earnings",
          type: AccountType.EQUITY,
          subtype: AccountSubtype.RETAINED_EARNINGS,
        },
        {
          id: revenueId,
          companyId,
          code: "602",
          name: "Fixture Consulting Revenue",
          type: AccountType.REVENUE,
          subtype: AccountSubtype.REVENUE_SERVICE,
        },
        {
          id: expenseId,
          companyId,
          code: "518",
          name: "Fixture Operating Expense",
          type: AccountType.EXPENSE,
          subtype: AccountSubtype.OPEX,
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

      // Opening equity 2025: 10,000 capital + 2,000 retained earnings = 12,000
      await post({
        entryNumber: "EQ-OPEN-001",
        date: "2025-12-20",
        periodId: period2025Id,
        description: "Opening equity balances",
        lines: [
          { accountId: bankId, type: LineType.DEBIT, amount: 12_000 },
          { accountId: capitalId, type: LineType.CREDIT, amount: 10_000 },
          { accountId: retainedId, type: LineType.CREDIT, amount: 2000 },
        ],
      });

      // 2026 Capital increase +3,000
      await post({
        entryNumber: "EQ-CAP-001",
        date: "2026-02-15",
        periodId: period2026Id,
        description: "New shareholder capital contribution",
        lines: [
          { accountId: bankId, type: LineType.DEBIT, amount: 3000 },
          {
            accountId: capitalId,
            type: LineType.CREDIT,
            amount: 3000,
            description: "Series A capital line",
          },
        ],
      });

      // 2026 Dividend -1,000 & Legal reserve transfer 400
      await post({
        entryNumber: "EQ-DIV-001",
        date: "2026-04-01",
        periodId: period2026Id,
        description: "Dividend distribution",
        lines: [
          { accountId: retainedId, type: LineType.DEBIT, amount: 1000 },
          { accountId: bankId, type: LineType.CREDIT, amount: 1000 },
        ],
      });
      await post({
        entryNumber: "EQ-RES-001",
        date: "2026-04-02",
        periodId: period2026Id,
        description: "Legal reserve allocation",
        lines: [
          { accountId: retainedId, type: LineType.DEBIT, amount: 400 },
          { accountId: reserveId, type: LineType.CREDIT, amount: 400 },
        ],
      });

      // 2026 Net profit: 2,500 revenue - 500 expense = +2,000
      // Closing equity = 12,000 + 3,000 - 1,000 + 2,000 = 16,000
      await post({
        entryNumber: "EQ-REV-001",
        date: "2026-06-15",
        periodId: period2026Id,
        description: "Consulting revenue",
        lines: [
          { accountId: bankId, type: LineType.DEBIT, amount: 2500 },
          { accountId: revenueId, type: LineType.CREDIT, amount: 2500 },
        ],
      });
      await post({
        entryNumber: "EQ-EXP-001",
        date: "2026-07-01",
        periodId: period2026Id,
        description: "Operating expense",
        lines: [
          { accountId: expenseId, type: LineType.DEBIT, amount: 500 },
          { accountId: bankId, type: LineType.CREDIT, amount: 500 },
        ],
      });

      const { page, capture } = fixtures;
      const { t } = scopedTranslation.scopedT(E2E_LOCALE);
      const { t: notesT } = notesTranslation.scopedT(E2E_LOCALE);

      // 1. Verify coa-equity-changes page + API tie-out
      await page.setViewportSize({ width: 1440, height: 900 });
      await fixtures.open(equityChangesDefinition.GET, {
        query: { companyId, from, to },
        ready: async () => {
          await page
            .getByText(t("widget.reconciled"), { exact: true })
            .filter({ visible: true })
            .last()
            .waitFor();
        },
      });

      const eqApiRes = await getAtlasFixture(
        `${fixtures.baseUrl}/api/${E2E_LOCALE}/chart-of-accounts/reports/equity-changes`,
        { companyId, from, to },
        headers,
      );
      expect(eqApiRes.ok).toBe(true);
      const eqData = z
        .object({
          success: z.literal(true),
          data: equityChangesDefinition.GET.responseSchema,
        })
        .parse(await eqApiRes.json()).data;

      expect(eqData.openingEquity).toBe(12_000);
      expect(eqData.capitalMovements).toBe(3000);
      expect(eqData.dividendsDistributions).toBe(-1000);
      expect(eqData.netIncome).toBe(2000);
      expect(eqData.closingEquity).toBe(16_000);
      expect(eqData.reconciles).toBe(true);
      expect(eqData.difference).toBe(0);

      await page
        .getByText(formatMoney(16_000, "EUR", E2E_LOCALE))
        .filter({ visible: true })
        .first()
        .waitFor();

      // Drill from Share Capital row into its general ledger
      const drillCapture = await capture(ledgerDefinition.GET, async () => {
        await page
          .getByRole("button", {
            name: "Fixture Share Capital",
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
          "EQ-CAP-001",
        );
      }
      await page
        .getByText("Series A capital line", { exact: false })
        .filter({ visible: true })
        .first()
        .waitFor();

      // 2. Verify coa-statement-notes GET page + API + POST persistence
      await fixtures.open(statementNotesDefinition.GET, {
        query: { companyId, fiscalYear: "2026" },
        ready: async () => {
          await page
            .getByText(notesT("widget.sectionEntity"), { exact: true })
            .filter({ visible: true })
            .last()
            .waitFor();
        },
      });

      await page
        .getByText(STATUTORY_DRAFT_DISCLAIMER, { exact: false })
        .filter({ visible: true })
        .first()
        .waitFor();

      const notesApiRes = await getAtlasFixture(
        `${fixtures.baseUrl}/api/${E2E_LOCALE}/chart-of-accounts/statements/notes`,
        { companyId, fiscalYear: "2026" },
        headers,
      );
      expect(notesApiRes.ok).toBe(true);
      const notesData = z
        .object({
          success: z.literal(true),
          data: statementNotesDefinition.GET.responseSchema,
        })
        .parse(await notesApiRes.json()).data;

      expect(notesData.disclaimer).toBe(STATUTORY_DRAFT_DISCLAIMER);
      expect(notesData.keyBalances.totalEquity).toBe(16_000);
      expect(notesData.equitySummary.closingEquity).toBe(16_000);
      expect(notesData.equitySummary.reconciles).toBe(true);
      expect(notesData.markdownExport).toContain(STATUTORY_DRAFT_DISCLAIMER);

      // Save notes & profit disposition draft via POST and verify persistence in UI
      const saveRes = await postAtlas(
        fixtures,
        "chart-of-accounts/statements/notes",
        {
          companyId,
          fiscalYear: 2026,
          expectedRevision: 0,
          status: StatementNoteStatus.DRAFT,
          accountingPoliciesSummary:
            "E2E historical cost accounting policy summary.",
          goingConcernNote: "Entity continues as a going concern.",
          profitDispositionResolution: {
            competentBody: "Annual General Meeting",
            resolutionDate: "2027-03-31",
            netResult: 2000,
            toLegalReserve: 200,
            toRetainedEarnings: 1200,
            toDividends: 600,
            toLossCoverage: 0,
          },
        },
      );
      expect(saveRes.ok).toBe(true);

      await fixtures.open(statementNotesDefinition.GET, {
        query: { companyId, fiscalYear: "2026" },
        ready: async () => {
          await page
            .getByText("E2E historical cost accounting policy summary.", {
              exact: false,
            })
            .filter({ visible: true })
            .first()
            .waitFor();
        },
      });
    },
  );
});
