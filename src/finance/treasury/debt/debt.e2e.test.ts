import { randomUUID } from "node:crypto";

import { and, asc, eq } from "drizzle-orm";
import { createE2ECreditUser } from "next-vibe/agent/ai-stream/testing/e2e-credit-user";
import { db } from "next-vibe/database";
import { leadDb } from "next-vibe/identity/lead/db";
import { UserRole } from "next-vibe/identity/roles/enum";
import { E2E_LOCALE } from "next-vibe/tooling/testing/e2e/config";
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
  AccountSubtype,
  AccountType,
  JournalEntryStatus,
  LineType,
  PeriodStatus,
} from "@/chart-of-accounts/enum";
import {
  getAtlasFixture,
  prepareAtlasCompany,
} from "@/chart-of-accounts/tests/atlas-workflow-fixture";
import { companies, companyMembers } from "@/companies/db";
import { CompanyMemberRole } from "@/companies/enum";
import { postAtlasFixture } from "@/payment/accounting/atlas-test-http";

import facilityDefinition from "./[facilityId]/definition";
import postInstalmentDefinition from "./[facilityId]/post-instalment/definition";
import debtCreateDefinition from "./create/definition";
import { treasuryDebtFacilities, treasuryDebtInstalments } from "./db";
import { scopedTranslation as debtTranslation } from "./i18n";
import debtListDefinition from "./list/definition";

describe("Treasury Loans, Leases & GL Instalment Posting E2E", () => {
  const e2e = useE2E("finance/treasury-debt");

  e2e.it(
    "creates a loan schedule, verifies amortization rows, posts instalment #1, and asserts exact GL journal_entries & journal_entry_lines for ordinary CUSTOMER + ACCOUNTANT role",
    async (fixtures) => {
      const actor = await createE2ECreditUser("treasury-debt-e2e", 0);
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
        "Treasury Debt E2E Fixture Co",
        {
          ...actor.user,
          leadId: link.leadId,
        },
      );

      fixtures.cleanup(async () => {
        await db
          .delete(treasuryDebtInstalments)
          .where(eq(treasuryDebtInstalments.companyId, companyId));
        await db
          .delete(treasuryDebtFacilities)
          .where(eq(treasuryDebtFacilities.companyId, companyId));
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
            eq(companyMembers.userId, actor.user.id),
          ),
        );

      const periodId = randomUUID();
      await db.insert(accountingPeriods).values({
        id: periodId,
        companyId,
        name: "FY 2026 Treasury E2E",
        startDate: new Date("2026-01-01T00:00:00.000Z"),
        endDate: new Date("2026-12-31T23:59:59.000Z"),
        status: PeriodStatus.OPEN,
      });

      const liabilityAccId = randomUUID();
      const interestAccId = randomUUID();
      const bankAccId = randomUUID();

      await db.insert(accountNodes).values([
        {
          id: liabilityAccId,
          companyId,
          code: "461",
          name: "E2E Bank Loans",
          type: AccountType.LIABILITY,
          subtype: AccountSubtype.LONG_TERM_DEBT,
        },
        {
          id: interestAccId,
          companyId,
          code: "562",
          name: "E2E Interest Expense",
          type: AccountType.EXPENSE,
          subtype: AccountSubtype.FINANCIAL_EXPENSE,
        },
        {
          id: bankAccId,
          companyId,
          code: "221",
          name: "E2E Bank EUR",
          type: AccountType.ASSET,
          subtype: AccountSubtype.BANK,
        },
      ]);

      // 1. Create a 3-month linear loan (3,000.00 EUR @ 6% p.a. 30/360 -> #1: 1,000 principal + 15 interest = 1,015 total)
      const createRes = await postAtlasFixture(
        `${fixtures.baseUrl}/api/${E2E_LOCALE}/finance/treasury/debt/create`,
        {
          data: {
            companyId,
            facilityType: "BANK_LOAN",
            amortizationMethod: "LINEAR_PRINCIPAL",
            dayCountBasis: "30_360",
            name: "E2E Working Capital Loan",
            lenderName: "Tatra banka",
            currency: "EUR",
            principalAmount: 3000,
            annualInterestRatePercent: 6,
            startDate: "2026-01-01",
            termMonths: 3,
            residualValue: 0,
            liabilityAccountId: liabilityAccId,
            interestExpenseAccountId: interestAccId,
            cashAccountId: bankAccId,
            dryRun: false,
          },
          headers,
        },
      );
      expect(createRes.ok).toBe(true);
      const created = z
        .object({
          success: z.literal(true),
          data: debtCreateDefinition.POST.responseSchema,
        })
        .parse(await createRes.json()).data;

      expect(created.id).toBeTruthy();
      expect(created.instalments).toHaveLength(3);
      expect(created.instalments[0]?.principalPayment).toBe("1000.00");
      expect(created.instalments[0]?.interestPayment).toBe("15.00");
      expect(created.instalments[0]?.totalPayment).toBe("1015.00");
      if (!created.id || !created.instalments[0]?.id) {
        return;
      }

      const facilityId = created.id;
      const firstInstalmentId = created.instalments[0].id;

      // 2. Open the Debt List page in real browser (no capture on SSR initial GET)
      const { page } = fixtures;
      const { t } = debtTranslation.scopedT(E2E_LOCALE);
      await page.setViewportSize({ width: 1440, height: 900 });

      await fixtures.open(debtListDefinition.GET, {
        query: { companyId },
        ready: async () => {
          await page
            .getByText(created.facilityNumber, { exact: false })
            .filter({ visible: true })
            .first()
            .waitFor();
        },
      });

      await page
        .getByText("E2E Working Capital Loan", { exact: false })
        .filter({ visible: true })
        .first()
        .waitFor();
      await page
        .getByText(formatMoney(1015, "EUR", E2E_LOCALE))
        .filter({ visible: true })
        .first()
        .waitFor();

      // 3. Post instalment #1 via the real API route
      const postRes = await postAtlasFixture(
        `${fixtures.baseUrl}/api/${E2E_LOCALE}/finance/treasury/debt/${facilityId}/post-instalment`,
        {
          data: {
            companyId,
            instalmentId: firstInstalmentId,
            postingDate: "2026-02-01",
          },
          headers,
        },
      );
      expect(postRes.ok).toBe(true);
      const posted = z
        .object({
          success: z.literal(true),
          data: postInstalmentDefinition.POST.responseSchema,
        })
        .parse(await postRes.json()).data;

      expect(posted.instalmentNumberOut).toBe(1);
      expect(posted.principalPayment).toBe("1000.00");
      expect(posted.interestPayment).toBe("15.00");
      expect(posted.totalPayment).toBe("1015.00");
      expect(posted.remainingInstalments).toBe(2);

      // 4. Verify exact DB journal_entries & journal_entry_lines
      const [dbEntry] = await db
        .select()
        .from(journalEntries)
        .where(eq(journalEntries.id, posted.journalEntryId));
      expect(dbEntry).toBeDefined();
      expect(dbEntry?.status).toBe(JournalEntryStatus.POSTED);
      expect(dbEntry?.companyId).toBe(companyId);

      const dbLines = await db
        .select()
        .from(journalEntryLines)
        .where(eq(journalEntryLines.journalEntryId, posted.journalEntryId))
        .orderBy(asc(journalEntryLines.sortOrder));
      expect(dbLines).toHaveLength(3);
      expect(dbLines[0]).toMatchObject({
        accountId: liabilityAccId,
        type: LineType.DEBIT,
        amount: 1000,
        currency: "EUR",
      });
      expect(dbLines[1]).toMatchObject({
        accountId: interestAccId,
        type: LineType.DEBIT,
        amount: 15,
        currency: "EUR",
      });
      expect(dbLines[2]).toMatchObject({
        accountId: bankAccId,
        type: LineType.CREDIT,
        amount: 1015,
        currency: "EUR",
      });

      // 5. Verify list API reflects remaining balance & posted instalment
      const listApi = await getAtlasFixture(
        `${fixtures.baseUrl}/api/${E2E_LOCALE}/finance/treasury/debt/list`,
        { companyId },
        headers,
      );
      expect(listApi.ok).toBe(true);
      const listData = z
        .object({
          success: z.literal(true),
          data: debtListDefinition.GET.responseSchema,
        })
        .parse(await listApi.json()).data;

      expect(listData.facilities).toHaveLength(1);
      expect(listData.facilities[0]?.postedCount).toBe(1);
      expect(listData.facilities[0]?.remainingPrincipal).toBe("2000.00");
      expect(listData.facilities[0]?.scheduledCount).toBe(2);

      // 6. Open the loan and confirm Posted status + journal entry number render in DOM
      await fixtures.open(facilityDefinition.GET, {
        query: { "arg.facilityId": facilityId },
        ready: async () => {
          await page
            .getByText(posted.journalEntryNumber, { exact: true })
            .filter({ visible: true })
            .first()
            .waitFor();
        },
      });
      await page
        .getByText(t("instalmentStatus.POSTED"), { exact: true })
        .filter({ visible: true })
        .first()
        .waitFor();
    },
  );
});
