import { and, eq } from "drizzle-orm";
import { db } from "next-vibe/database";
import { UserRole } from "next-vibe/identity/roles/enum";
import { E2E_LOCALE } from "next-vibe/tooling/testing/e2e/config";
import { useE2E } from "next-vibe/tooling/testing/e2e/harness";
import { createTestUser, deleteTestUser } from "next-vibe/tooling/testing/testing-suite/test-users";
import { describe, expect } from "vitest";
import { z } from "zod";

import { accountNodes } from "@/chart-of-accounts/db";
import { AccountSubtype, AccountType } from "@/chart-of-accounts/enum";
import {
  authAtlas,
  getAtlasFixture,
  prepareAtlasCompany,
} from "@/chart-of-accounts/tests/atlas-workflow-fixture";
import { companyMembers } from "@/companies/db";
import { CompanyMemberRole } from "@/companies/enum";

import { bankStatementLines } from "../db";
import { scopedTranslation } from "../i18n";
import listDefinition from "../list/definition";

describe("Month-close bank collection", () => {
  const e2e = useE2E("finance/close-bank-collection");

  e2e.it(
    "opens the booked range as a read-only company collection and pages to the last blockers",
    async (fixture) => {
      const { baseUrl, page, cleanup } = fixture;
      const accountant = await createTestUser(fixture.uniqueEmail("closing-bank-accountant"));
      if (!accountant.success) {
        expect.fail(accountant.message);
      }
      const actor = accountant.data.user;
      cleanup(() => deleteTestUser(actor.id));
      expect(actor.roles).toContain(UserRole.CUSTOMER);
      expect(actor.roles).not.toContain(UserRole.ADMIN);
      const { companyId } = await prepareAtlasCompany(fixture, "Disposable Close Bank Collection");
      cleanup(async () => {
        await db.delete(bankStatementLines).where(eq(bankStatementLines.companyId, companyId));
      });
      await db.insert(companyMembers).values({
        companyId,
        userId: actor.id,
        role: CompanyMemberRole.ACCOUNTANT,
        isActive: true,
      });
      const firstAccount = crypto.randomUUID();
      const secondAccount = crypto.randomUUID();
      await db.insert(accountNodes).values([
        {
          id: firstAccount,
          companyId,
          code: "1100",
          name: "Fixture bank one",
          subtype: AccountSubtype.BANK,
          type: AccountType.ASSET,
        },
        {
          id: secondAccount,
          companyId,
          code: "1200",
          name: "Fixture bank two",
          subtype: AccountSubtype.BANK,
          type: AccountType.ASSET,
        },
      ]);
      await db.insert(bankStatementLines).values([
        ...Array.from({ length: 26 }, (_, index) => ({
          companyId,
          accountId: index % 2 === 0 ? firstAccount : secondAccount,
          transactionId: `fixture-close-middle-${index + 1}`,
          bookedDate: "2026-10-15",
          amount: "1.0000",
          currency: "EUR",
        })),
        {
          companyId,
          accountId: firstAccount,
          bookedDate: "2026-10-01",
          transactionId: "fixture-close-first",
          amount: "2.0000",
          currency: "EUR",
        },
        {
          companyId,
          accountId: secondAccount,
          bookedDate: "2026-10-31",
          transactionId: "fixture-close-last",
          amount: "-3.0000",
          currency: "EUR",
        },
        {
          companyId,
          accountId: secondAccount,
          bookedDate: "2026-11-01",
          transactionId: "fixture-close-after",
          amount: "4.0000",
          currency: "EUR",
        },
        {
          companyId,
          accountId: firstAccount,
          bookedDate: "2026-10-31",
          transactionId: "fixture-close-matched",
          amount: "5.0000",
          currency: "EUR",
          matchedAt: new Date("2026-11-01T00:00:00Z"),
        },
      ]);

      const headers = await authAtlas(fixture, actor);
      const filters = {
        companyId,
        bookedFrom: "2026-10-01",
        bookedThrough: "2026-10-31",
        status: "open",
        page: "1",
      };
      const response = await getAtlasFixture(
        `${baseUrl}/api/${E2E_LOCALE}/finance/bank/list`,
        filters,
        headers,
      );
      expect(response.ok).toBe(true);
      const schema = z.object({
        success: z.literal(true),
        data: listDefinition.GET.responseSchema,
      });
      expect(schema.parse(await response.json()).data).toMatchObject({
        selectedAccountId: null,
        canManage: false,
        total: 28,
        currentPage: 1,
        pageCount: 2,
      });

      const args = new URLSearchParams(
        Object.entries(filters).map(([field, value]) => [`arg.${field}`, value]),
      );
      const { t } = scopedTranslation.scopedT(E2E_LOCALE);
      await page.setViewportSize({ width: 1440, height: 900 });
      await fixture.gotoReady(`/tools/bank-statement-lines?${args}`, () =>
        page.getByText("fixture-close-first", { exact: true }).filter({ visible: true }).waitFor(),
      );
      expect(
        await page.getByRole("button", { name: t("ui.importAction"), exact: true }).count(),
      ).toBe(0);
      expect(await page.getByRole("button", { name: t("ui.matchRow"), exact: true }).count()).toBe(
        0,
      );
      await page.getByRole("button", { name: t("ui.next"), exact: true }).click();
      await page
        .getByText("fixture-close-last", { exact: true })
        .filter({ visible: true })
        .waitFor();
      expect(await page.getByText("fixture-close-first", { exact: true }).count()).toBe(0);
      expect(await page.getByText("fixture-close-after", { exact: true }).count()).toBe(0);
      expect(await page.getByText("fixture-close-matched", { exact: true }).count()).toBe(0);

      const [last] = await db
        .select({ id: bankStatementLines.id })
        .from(bankStatementLines)
        .where(
          and(
            eq(bankStatementLines.companyId, companyId),
            eq(bankStatementLines.transactionId, "fixture-close-last"),
          ),
        );
      expect(last).toBeDefined();
    },
  );
});
