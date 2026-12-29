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
import { scopedTranslation as collectionTranslation } from "next-vibe/unified-ui/templates/collection/i18n";
import { describe, expect } from "vitest";
import { z } from "zod";

import {
  authAtlas,
  getAtlasFixture,
  postAtlas,
  prepareAtlasCompany,
} from "@/chart-of-accounts/tests/atlas-workflow-fixture";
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
  PeriodStatus,
} from "../../enum";
import accrualsCreateDef from "../accruals/create/definition";
import {
  journalAccrualInstallments,
  journalAccrualSchedules,
} from "../accruals/db";
import accrualsListDef from "../accruals/list/definition";
import accrualsRunDef from "../accruals/run/definition";
import { scopedTranslation as accrualsTranslation } from "../accruals/i18n";
import { internalVouchers } from "./db";
import internalVoucherDef from "./definition";
import { scopedTranslation as voucherTranslation } from "./i18n";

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

describe("E2E: accountant posts numbered internal voucher and runs monthly accrual schedule", () => {
  const e2e = useE2E("chart-of-accounts/journal/internal-voucher");

  e2e.it(
    "creates internal voucher + accrual schedule as ordinary CUSTOMER ACCOUNTANT, verifies posted DB GL legs, and enforces RBAC isolation",
    async (fixtures) => {
      const accountant = await createCustomer(fixtures, "iv-accountant");
      const viewer = await createCustomer(fixtures, "iv-viewer");
      const outsider = await createCustomer(fixtures, "iv-outsider");
      if (!accountant || !viewer || !outsider) {
        return;
      }

      const foreign = await prepareAtlasCompany(
        fixtures,
        "E2E Foreign Voucher Co",
        viewer,
      );
      const { companyId, headers } = await prepareAtlasCompany(
        fixtures,
        "E2E Internal Voucher Co",
        accountant,
      );

      const expenseAccId = crypto.randomUUID();
      const prepaidAccId = crypto.randomUUID();
      const periodJanId = crypto.randomUUID();
      const periodFebId = crypto.randomUUID();
      const periodMarId = crypto.randomUUID();

      fixtures.cleanup(async () => {
        await db
          .delete(journalAccrualInstallments)
          .where(eq(journalAccrualInstallments.companyId, companyId));
        await db
          .delete(journalAccrualSchedules)
          .where(eq(journalAccrualSchedules.companyId, companyId));
        await db
          .delete(internalVouchers)
          .where(eq(internalVouchers.companyId, companyId));
      });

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

      await db.insert(accountNodes).values([
        {
          id: expenseAccId,
          companyId,
          code: "548",
          name: "Insurance Expense",
          type: AccountType.EXPENSE,
          subtype: AccountSubtype.OPEX,
          isActive: true,
          isPostable: true,
        },
        {
          id: prepaidAccId,
          companyId,
          code: "381",
          name: "Prepaid Expenses",
          type: AccountType.ASSET,
          subtype: AccountSubtype.PREPAID,
          isActive: true,
          isPostable: true,
        },
      ]);

      await db.insert(accountingPeriods).values([
        {
          id: periodJanId,
          companyId,
          name: "January 2026",
          startDate: new Date("2026-01-01T00:00:00.000Z"),
          endDate: new Date("2026-01-31T23:59:59.000Z"),
          status: PeriodStatus.OPEN,
        },
        {
          id: periodFebId,
          companyId,
          name: "February 2026",
          startDate: new Date("2026-02-01T00:00:00.000Z"),
          endDate: new Date("2026-02-28T23:59:59.000Z"),
          status: PeriodStatus.OPEN,
        },
        {
          id: periodMarId,
          companyId,
          name: "March 2026",
          startDate: new Date("2026-03-01T00:00:00.000Z"),
          endDate: new Date("2026-03-31T23:59:59.000Z"),
          status: PeriodStatus.OPEN,
        },
      ]);

      const { page, baseUrl } = fixtures;
      const api = `${baseUrl}/api/${E2E_LOCALE}`;
      const { t: voucherT } = voucherTranslation.scopedT(E2E_LOCALE);
      const { t: accrualT } = accrualsTranslation.scopedT(E2E_LOCALE);

      await page.route(`${baseUrl}/**`, async (route) => {
        await route.continue({
          headers: { ...route.request().headers(), ...headers },
        });
      });

      // 1. Create and post a numbered internal voucher via authenticated Atlas API
      const voucherRes = await postAtlas(
        fixtures,
        "chart-of-accounts/journal/internal-voucher",
        {
          companyId,
          voucherType: "ACCRUAL",
          accountingDate: "2026-01-31",
          evidenceReference: "E2E-MEMO-2026-01",
          description: "E2E January utility accrual",
          idempotencyKey: `e2e-iv-${companyId}`,
          lines: [
            {
              accountId: expenseAccId,
              type: "DEBIT",
              amount: 350,
              description: "Utility expense",
            },
            {
              accountId: prepaidAccId,
              type: "CREDIT",
              amount: 350,
              description: "Prepaid release",
            },
          ],
        },
      );
      expect(voucherRes.ok).toBe(true);
      const voucherPayload = z
        .object({
          data: z.object({
            id: z.uuid(),
            voucherNumber: z.string(),
            journalEntryId: z.uuid(),
            journalEntryNumber: z.string(),
            status: z.string(),
          }),
        })
        .parse(await voucherRes.json());
      expect(voucherPayload.data.voucherNumber).toBe("IV-2026-0001");
      expect(voucherPayload.data.status).toBe("POSTED");

      // Verify posted DB GL legs for the internal voucher
      const [voucherJournal] = await db
        .select()
        .from(journalEntries)
        .where(eq(journalEntries.id, voucherPayload.data.journalEntryId));
      expect(voucherJournal?.status).toBe(JournalEntryStatus.POSTED);
      const voucherLegs = await db
        .select()
        .from(journalEntryLines)
        .where(
          eq(
            journalEntryLines.journalEntryId,
            voucherPayload.data.journalEntryId,
          ),
        );
      expect(voucherLegs).toHaveLength(2);

      // 2. Open internal vouchers list UI in real browser and verify voucher renders
      await fixtures.open(internalVoucherDef.GET, {
        query: { companyId },
        ready: () =>
          page.getByText("IV-2026-0001").first().waitFor(),
      });

      await page
        .getByRole("button", { name: voucherT("list.createAction"), exact: true })
        .waitFor();
      const { t: collection } = collectionTranslation.scopedT(E2E_LOCALE);
      await page.getByRole("button", { name: collection("openNamed", { name: "IV-2026-0001" }), exact: true }).filter({ visible: true }).first().click();
      await page.getByText("E2E-MEMO-2026-01", { exact: true }).first().waitFor();
      // 3. Create a 3-month accrual schedule (100.00 -> 33.33, 33.33, 33.34)
      const scheduleRes = await postAtlas(
        fixtures,
        "chart-of-accounts/journal/accruals/create",
        {
          companyId,
          kind: "PREPAID_EXPENSE",
          name: "E2E Quarterly Insurance",
          description: "E2E prepaid insurance amortization",
          evidenceReference: "E2E-POL-2026",
          debitAccountId: expenseAccId,
          creditAccountId: prepaidAccId,
          totalAmount: 100,
          startMonth: "2026-01",
          installmentCount: 3,
          autoPost: false,
        },
      );
      expect(scheduleRes.ok).toBe(true);
      const schedulePayload = z
        .object({
          data: z.object({
            id: z.uuid(),
            scheduleNumber: z.string(),
            installments: z.array(z.object({ amount: z.string() })),
          }),
        })
        .parse(await scheduleRes.json());
      expect(schedulePayload.data.scheduleNumber).toBe("ACC-2026-0001");
      expect(schedulePayload.data.installments.map((i) => i.amount)).toEqual([
        "33.33",
        "33.33",
        "33.34",
      ]);

      // 4. Open accruals run UI in browser and verify preview & post controls
      await fixtures.open(accrualsRunDef.POST, {
        query: { companyId },
        ready: () =>
          page
            .getByRole("button", {
              name: accrualT("run.previewRun"),
              exact: true,
            })
            .waitFor(),
      });

      // Run due installment for 2026-01 via API and verify DB GL legs
      const runRes = await postAtlas(
        fixtures,
        "chart-of-accounts/journal/accruals/run",
        {
          companyId,
          scheduleId: schedulePayload.data.id,
          asOfMonth: "2026-01",
          dryRun: false,
        },
      );
      expect(runRes.ok).toBe(true);
      const runPayload = z
        .object({
          data: z.object({
            postedCount: z.number(),
            items: z.array(
              z.object({
                journalEntryId: z.uuid().nullable(),
                amount: z.string(),
              }),
            ),
          }),
        })
        .parse(await runRes.json());
      expect(runPayload.data.postedCount).toBe(1);
      expect(runPayload.data.items[0]?.amount).toBe("33.33");
      const accrualEntryId = runPayload.data.items[0]?.journalEntryId;
      expect(accrualEntryId).toBeTruthy();

      if (accrualEntryId) {
        const accrualLegs = await db
          .select()
          .from(journalEntryLines)
          .where(eq(journalEntryLines.journalEntryId, accrualEntryId));
        expect(accrualLegs).toHaveLength(2);
      }

      // 5. Open accruals list UI and verify schedule + posted installment link render
      await fixtures.open(accrualsListDef.GET, {
        query: { companyId },
        ready: () => page.getByText("ACC-2026-0001").first().waitFor(),
      });
      await page.getByText("E2E Quarterly Insurance").first().waitFor();

      // Open accruals create UI to verify SSR + interactive render
      await fixtures.open(accrualsCreateDef.POST, {
        query: { companyId },
        ready: () =>
          page
            .getByRole("button", {
              name: accrualT("create.submitAction"),
              exact: true,
            })
            .waitFor(),
      });

      // 6. Verify VIEWER can read via GET but is denied POST, and foreign tenant gets 403
      const viewerHeaders = await authAtlas(fixtures, viewer);
      const viewerListRes = await getAtlasFixture(
        `${api}/chart-of-accounts/journal/internal-voucher`,
        { companyId },
        viewerHeaders,
      );
      expect(viewerListRes.status).toBe(200);

      const viewerWriteRes = await postAtlas(
        fixtures,
        "chart-of-accounts/journal/internal-voucher",
        {
          companyId,
          voucherType: "GENERAL",
          accountingDate: "2026-01-31",
          evidenceReference: "VIEWER-DENIED",
          description: "Should fail",
          lines: [
            { accountId: expenseAccId, type: "DEBIT", amount: 10 },
            { accountId: prepaidAccId, type: "CREDIT", amount: 10 },
          ],
        },
      );
      expect(viewerWriteRes.status).toBe(403);

      const foreignListRes = await getAtlasFixture(
        `${api}/chart-of-accounts/journal/accruals/list`,
        { companyId: foreign.companyId },
        headers,
      );
      expect(foreignListRes.status).toBe(403);
      const outsiderHeaders = await authAtlas(fixtures, outsider);
      const foreignVoucher = await getAtlasFixture(
        `${fixtures.baseUrl}/api/${E2E_LOCALE}/chart-of-accounts/journal/internal-voucher/${voucherPayload.data.id}`,
        {},
        outsiderHeaders,
      );
      expect(foreignVoucher.status).toBe(404);
    },
  );
});
