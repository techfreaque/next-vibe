import { eq } from "drizzle-orm";
import { db } from "next-vibe/database";
import { toIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import { UserRole } from "next-vibe/identity/roles/enum";
import { atlasRequest } from "next-vibe/tooling/testing/e2e/atlas-request";
import {
  E2E_HYDRATION_TIMEOUT_MS,
  E2E_LOCALE,
} from "next-vibe/tooling/testing/e2e/config";
import {
  endpointMethod,
  readFields,
} from "next-vibe/tooling/testing/e2e/endpoint-form";
import {
  useE2E,
  type E2EFixtures,
} from "next-vibe/tooling/testing/e2e/harness";
import {
  createTestUser,
  deleteTestUser,
} from "next-vibe/tooling/testing/testing-suite/test-users";
import { formatMoney } from "next-vibe/unified-ui/_shared/format-money";
import { describe, expect } from "vitest";

import { accountingPeriods } from "@/chart-of-accounts/db";
import { AccountSubtype, LineType } from "@/chart-of-accounts/enum";
import {
  authAtlas,
  prepareAtlasCompany,
} from "@/chart-of-accounts/tests/atlas-workflow-fixture";
import { companies, companyMembers } from "@/companies/db";
import { CompanyMemberRole } from "@/companies/enum";
import { paymentBills } from "@/payment/db";
import { BillStatus } from "@/payment/enum";

import { VAT_RETURN_ALIAS } from "./definition";
import { scopedTranslation } from "./i18n";
import {
  makeVatAccounts,
  readBillLedger,
  seedVatBill,
} from "./reconciliation-fixture";

async function customer(fixtures: E2EFixtures, name: string) {
  const created = await createTestUser(fixtures.uniqueEmail(name));
  expect(created.success).toBe(true);
  if (!created.success) {
    return null;
  }
  const { user } = created.data;
  fixtures.cleanup(() => deleteTestUser(user.id));
  expect(user.roles).toContain(UserRole.CUSTOMER);
  expect(user.roles).not.toContain(UserRole.ADMIN);
  return user;
}

async function vatCompany(
  fixtures: E2EFixtures,
  owner: NonNullable<Awaited<ReturnType<typeof customer>>>,
) {
  const { companyId } = await prepareAtlasCompany(
    fixtures,
    "VAT reconciliation fixture",
    owner,
  );
  await db
    .update(companies)
    .set({ country: "SK" })
    .where(eq(companies.id, companyId));
  fixtures.cleanup(async () => {
    await db.delete(paymentBills).where(eq(paymentBills.companyId, companyId));
  });
  return companyId;
}

function requests(headers: Record<string, string>) {
  return atlasRequest(
    headers.authorization.slice("Bearer ".length),
    headers.cookie,
  );
}

function monthAt(date: Date, offset: number): Date {
  return new Date(
    Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + offset, 1),
  );
}

describe("A03 VAT return reconciliation", () => {
  const e2e = useE2E("tax/vat-return/reconciliation");

  e2e.it(
    "reviews a VAT difference and follows its journal link as a customer accountant",
    async (fixtures) => {
      const owner = await customer(fixtures, "vat-owner");
      const accountant = await customer(fixtures, "vat-accountant");
      const viewer = await customer(fixtures, "vat-viewer");
      if (!owner || !accountant || !viewer) {
        return;
      }
      const companyId = await vatCompany(fixtures, owner);
      const foreignId = await vatCompany(fixtures, owner);
      await db.insert(companyMembers).values([
        {
          companyId,
          userId: accountant.id,
          role: CompanyMemberRole.ACCOUNTANT,
        },
        { companyId, userId: viewer.id, role: CompanyMemberRole.VIEWER },
      ]);
      const now = new Date();
      const start = monthAt(now, -1);
      const end = monthAt(now, 0);
      const previous = monthAt(now, -2);
      const month = start.toISOString().slice(0, 7);
      const priorMonth = previous.toISOString().slice(0, 7);
      const lastDay = new Date(end.getTime() - 86_400_000);
      const accounts = await makeVatAccounts(companyId, start, lastDay);
      const foreignAccounts = await makeVatAccounts(foreignId, start, lastDay);
      const [prior] = await db
        .insert(accountingPeriods)
        .values({
          companyId,
          name: "Previous VAT test period",
          startDate: previous,
          endDate: new Date(start.getTime() - 86_400_000),
        })
        .returning({ id: accountingPeriods.id });
      expect(prior).toBeDefined();
      if (!prior) {
        return;
      }
      const balanced = await seedVatBill({
        companyId,
        date: start,
        number: "VAT-BALANCED",
      });
      const inconsistent = await seedVatBill({
        companyId,
        date: lastDay,
        number: "VAT-REVIEW",
        accounts,
        recorded: 20,
        posted: 21,
      });
      const priorBill = await seedVatBill({
        companyId,
        date: previous,
        number: "VAT-PRIOR",
        accounts: { ...accounts, period: prior.id },
        recorded: 19,
        posted: 18,
      });
      const foreign = await seedVatBill({
        companyId: foreignId,
        date: start,
        number: "VAT-FOREIGN",
      });
      await seedVatBill({
        companyId: foreignId,
        date: start,
        number: "VAT-FOREIGN-POSTED",
        accounts: foreignAccounts,
        recorded: 19,
        posted: 17,
      });

      const api = `${fixtures.baseUrl}/api/${E2E_LOCALE}`;
      const vatUrl = (id: string, period: string) =>
        `${api}/tax/vat-return?${new URLSearchParams({ companyId: id, period })}`;
      const approveUrl = (id: string) => `${api}/payment/bill/${id}/approve`;
      const approval = { data: { expectedStatus: BillStatus.RECEIVED } };
      const viewerHttp = requests(await authAtlas(fixtures, viewer));
      expect((await viewerHttp.get(vatUrl(companyId, month))).status).toBe(403);
      expect(
        (await viewerHttp.post(approveUrl(balanced.id), approval)).status,
      ).toBe(403);
      const headers = await authAtlas(fixtures, accountant);
      const accountantHttp = requests(headers);
      expect((await accountantHttp.get(vatUrl(foreignId, month))).status).toBe(
        403,
      );
      expect(
        (await accountantHttp.post(approveUrl(foreign.id), approval)).status,
      ).toBe(403);
      expect(await readBillLedger(foreignId, foreign.id)).toEqual([]);

      const posted = await accountantHttp.post(
        approveUrl(balanced.id),
        approval,
      );
      expect(posted.ok).toBe(true);
      expect(
        (await accountantHttp.post(approveUrl(balanced.id), approval)).status,
      ).toBe(409);

      expect(await readBillLedger(companyId, balanced.id)).toMatchObject([
        {
          periodId: accounts.period,
          subtype: AccountSubtype.ACCOUNTS_PAYABLE,
          type: LineType.CREDIT,
          amount: 123,
        },
        {
          periodId: accounts.period,
          subtype: AccountSubtype.VAT_RECEIVABLE,
          type: LineType.DEBIT,
          amount: 23,
        },
        {
          periodId: accounts.period,
          subtype: AccountSubtype.OPEX,
          type: LineType.DEBIT,
          amount: 100,
        },
      ]);
      expect(await readBillLedger(companyId, inconsistent.id)).toMatchObject([
        {
          entryId: inconsistent.entryId,
          subtype: AccountSubtype.ACCOUNTS_PAYABLE,
          type: LineType.CREDIT,
          amount: 120,
        },
        {
          entryId: inconsistent.entryId,
          subtype: AccountSubtype.VAT_RECEIVABLE,
          type: LineType.DEBIT,
          amount: 21,
        },
        {
          entryId: inconsistent.entryId,
          subtype: AccountSubtype.OPEX,
          type: LineType.DEBIT,
          amount: 99,
        },
      ]);
      const expectedReturn = {
        success: true,
        data: {
          returnCompanyId: companyId,
          returnPeriod: month,
          documents: expect.arrayContaining([
            expect.objectContaining({ id: balanced.id, reference: "VAT-BALANCED", taxAmount: 23 }),
            expect.objectContaining({ id: inconsistent.id, reference: "VAT-REVIEW", taxAmount: 20 }),
          ]),
          reconciliation: {
            checked: 2,
            affected: 1,
            totals: [{ currency: "EUR", source: 3, input: 2, output: 0 }],
            findings: [
              {
                sourceId: inconsistent.id,
                lineId: inconsistent.lineId,
                journalEntryId: inconsistent.entryId,
                kind: "source",
                expected: 23,
                actual: 20,
              },
              {
                sourceId: inconsistent.id,
                journalEntryId: inconsistent.entryId,
                kind: "input",
                expected: 23,
                actual: 21,
              },
            ],
          },
        },
      };
      const report = await accountantHttp.get(vatUrl(companyId, month));
      expect(report.ok).toBe(true);
      expect(await report.json()).toMatchObject(expectedReturn);

      const { t } = scopedTranslation.scopedT(E2E_LOCALE);
      const { page } = fixtures;
      const waitForReturn = (requestedPeriod: string) =>
        page.waitForResponse(
          (response) => {
            const request = response.request();
            const endpointUrl = new URL(response.url());
            if (
              endpointMethod(request) !== "GET" ||
              endpointUrl.origin + endpointUrl.pathname !==
                `${api}/tax/vat-return`
            ) {
              return false;
            }
            const fields = readFields(request);
            return (
              fields.get("companyId") === companyId &&
              fields.get("period") === requestedPeriod
            );
          },
          { timeout: E2E_HYDRATION_TIMEOUT_MS },
        );
      const summary = page.getByText(
        t("reconciliation.summary", { checked: 2, affected: 1 }),
        {
          exact: true,
        },
      );
      const sourceButton = page.getByRole("button", {
        name: t("workflow.documents"),
        exact: true,
      });
      const args = new URLSearchParams({
        "arg.companyId": companyId,
        "arg.period": month,
      });
      // The persisted accountant cookie authenticates the real Chromium requests.
      // Observe responses without replaying them or intercepting Vite module requests.
      const [current] = await Promise.all([
        waitForReturn(month),
        fixtures.gotoReady(`/tools/${VAT_RETURN_ALIAS}?${args}`, () =>
          sourceButton.waitFor(),
        ),
      ]);
      expect(current.ok()).toBe(true);
      expect(await current.json()).toMatchObject(expectedReturn);
      await sourceButton.click();
      await summary.waitFor();
      const sourceSearch = page.getByRole("textbox", {
        name: t("workflow.search"),
      });
      const balancedSource = page.getByRole("button", {
        name: "VAT-BALANCED",
        exact: true,
      });
      await sourceSearch.fill("VAT-BALANCED");
      await balancedSource.click();
      const originalDocument = page.getByRole("dialog");
      await originalDocument.waitFor();
      await page.keyboard.press("Escape");
      await originalDocument.waitFor({ state: "hidden" });
      expect(await sourceSearch.inputValue()).toBe("VAT-BALANCED");
      await balancedSource.waitFor();
      await sourceSearch.clear();

      const monthName = new Intl.DateTimeFormat(toIntlLocale(E2E_LOCALE), {
        month: "long",
        timeZone: "UTC",
      });
      const periodLabel = (date: Date) =>
        t("period.month", {
          month: monthName.format(date),
          year: String(date.getUTCFullYear()),
        });
      await page
        .getByRole("combobox")
        .filter({ hasText: periodLabel(start) })
        .click();
      const [priorResponse] = await Promise.all([
        waitForReturn(priorMonth),
        page
          .getByRole("option", { name: periodLabel(previous), exact: true })
          .click(),
      ]);
      expect(priorResponse.ok()).toBe(true);
      expect(await priorResponse.json()).toMatchObject({
        success: true,
        data: {
          returnCompanyId: companyId,
          returnPeriod: priorMonth,
          reconciliation: {
            checked: 1,
            affected: 1,
            totals: [{ currency: "EUR", source: 4, input: 5, output: 0 }],
            findings: [{ sourceId: priorBill.id }, { sourceId: priorBill.id }],
          },
        },
      });
      await page.getByText("VAT-PRIOR", { exact: false }).first().waitFor();
      expect(await page.getByText("VAT-REVIEW", { exact: false }).count()).toBe(
        0,
      );
      await page
        .getByRole("combobox")
        .filter({ hasText: periodLabel(previous) })
        .click();
      await page
        .getByRole("option", { name: periodLabel(start), exact: true })
        .click();
      await summary.waitFor();
      const money = (amount: number): string =>
        formatMoney(amount, "EUR", toIntlLocale(E2E_LOCALE));
      await page
        .getByText(t("reconciliation.sourceDelta", { amount: money(3) }), {
          exact: true,
        })
        .waitFor();
      await page
        .getByText(t("reconciliation.inputDelta", { amount: money(2) }), {
          exact: true,
        })
        .waitFor();
      await page
        .getByText(t("reconciliation.outputDelta", { amount: money(0) }), {
          exact: true,
        })
        .waitFor();
      await page.getByText("Synthetic components", { exact: false }).waitFor();
      await page
        .getByText(t("reconciliation.reason.postedAmount"), { exact: true })
        .waitFor();
      expect(await page.getByText("VAT-PRIOR", { exact: false }).count()).toBe(
        0,
      );
      expect(
        await page.getByText("VAT-FOREIGN", { exact: false }).count(),
      ).toBe(0);
      await page
        .getByRole("button", {
          name: t("reconciliation.openJournal"),
          exact: true,
        })
        .last()
        .click();
      await page.waitForURL(
        (url) =>
          url.pathname.endsWith("/tools/coa-journal-entry-get") &&
          url.searchParams.get("arg.entryId") === inconsistent.entryId,
        { timeout: 30_000 },
      );
      await page.getByText("J-VAT-REVIEW", { exact: false }).first().waitFor();
      await page
        .getByRole("button", { name: "3431 Recoverable VAT", exact: true })
        .waitFor();
      await page
        .getByRole("button", { name: "321 Supplier payable", exact: true })
        .waitFor();
      const ledger = await accountantHttp.get(
        `${api}/chart-of-accounts/journal/${inconsistent.entryId}/get`,
      );
      expect(ledger.ok).toBe(true);
      expect(await ledger.json()).toMatchObject({
        success: true,
        data: {
          result: {
            id: inconsistent.entryId,
            companyId,
            entryNumber: "J-VAT-REVIEW",
          },
        },
      });
    },
  );
});
