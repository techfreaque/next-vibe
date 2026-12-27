import { randomUUID } from "node:crypto";

import { and, eq } from "drizzle-orm";
import { db } from "next-vibe/database";
import { UserRole } from "next-vibe/identity/roles/enum";
import { E2E_LOCALE } from "next-vibe/tooling/testing/e2e/config";
import { useE2E } from "next-vibe/tooling/testing/e2e/harness";
import {
  createTestUser,
  deleteTestUser,
} from "next-vibe/tooling/testing/testing-suite/test-users";
import { scopedTranslation as panelTranslation } from "next-vibe/unified-ui/templates/control-panel/i18n";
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
} from "@/chart-of-accounts/enum";
import {
  authAtlas,
  getAtlasFixture,
  postAtlas,
  prepareAtlasCompany,
} from "@/chart-of-accounts/tests/atlas-workflow-fixture";
import { companyMembers } from "@/companies/db";
import { CompanyMemberRole } from "@/companies/enum";

import {
  bankStatementLines,
  bankStatementLineSplits,
  bankStatements,
} from "../db";
import { scopedTranslation } from "../i18n";
import importDefinition from "../import/definition";
import listDefinition from "../list/definition";

const mt940 = [
  ":20:FIXTURE-STMT",
  ":25:FIXTURE-ACCOUNT",
  ":60F:C261124EUR125,34",
  ":61:261125D15,34NTRFNONREF//FIXTURE-SPEND",
  ":86:Statement fixture bank fee",
  ":61:261126C0,0101NTRFNONREF//FIXTURE-CREDIT",
  ":86:Statement fixture credit",
  ":62F:C261126EUR110,0101",
].join("\n");

describe("Bank statement boundaries on Atlas", () => {
  const e2e = useE2E("finance/bank-statement-boundaries");

  e2e.it(
    "lets a company accountant verify, reconcile and drill into a statement",
    async (fixture) => {
      const { baseUrl, page, cleanup, uniqueEmail } = fixture;
      const owner = await createTestUser(uniqueEmail("bank-statement-owner"));
      if (!owner.success) {
        expect.fail(owner.message);
      }
      cleanup(() => deleteTestUser(owner.data.user.id));
      const accountant = await createTestUser(
        uniqueEmail("bank-statement-accountant"),
      );
      if (!accountant.success) {
        expect.fail(accountant.message);
      }
      cleanup(() => deleteTestUser(accountant.data.user.id));
      const viewer = await createTestUser(uniqueEmail("bank-statement-viewer"));
      if (!viewer.success) {
        expect.fail(viewer.message);
      }
      cleanup(() => deleteTestUser(viewer.data.user.id));
      expect(accountant.data.user.roles).toContain(UserRole.CUSTOMER);
      expect(accountant.data.user.roles).not.toContain(UserRole.ADMIN);
      expect(viewer.data.user.roles).toContain(UserRole.CUSTOMER);
      expect(viewer.data.user.roles).not.toContain(UserRole.ADMIN);

      const inactiveOrForeign = await prepareAtlasCompany(
        fixture,
        "Disposable Foreign Bank Company",
        owner.data.user,
      );
      const { companyId } = await prepareAtlasCompany(
        fixture,
        "Disposable Bank Statement Company",
        owner.data.user,
      );
      const accountId = randomUUID();
      const foreignAccountId = randomUUID();
      const expenseAccountId = randomUUID();
      const periodId = randomUUID();
      cleanup(async () => {
        await db
          .delete(bankStatementLineSplits)
          .where(eq(bankStatementLineSplits.companyId, companyId));
        await db
          .delete(bankStatementLines)
          .where(eq(bankStatementLines.companyId, companyId));
        await db
          .delete(bankStatements)
          .where(eq(bankStatements.companyId, companyId));
      });
      await db.insert(companyMembers).values([
        {
          companyId,
          userId: accountant.data.user.id,
          role: CompanyMemberRole.ACCOUNTANT,
          isActive: true,
        },
        {
          companyId,
          userId: viewer.data.user.id,
          role: CompanyMemberRole.VIEWER,
          isActive: true,
        },
        {
          companyId: inactiveOrForeign.companyId,
          userId: accountant.data.user.id,
          role: CompanyMemberRole.ACCOUNTANT,
          isActive: false,
        },
      ]);
      await db.insert(accountNodes).values([
        {
          id: accountId,
          companyId,
          code: "1100",
          name: "Fixture bank account",
          type: AccountType.ASSET,
          subtype: AccountSubtype.BANK,
        },
        {
          id: expenseAccountId,
          companyId,
          code: "6100",
          name: "Fixture bank charges",
          type: AccountType.EXPENSE,
          subtype: AccountSubtype.FINANCIAL_EXPENSE,
        },
        {
          id: foreignAccountId,
          companyId: inactiveOrForeign.companyId,
          code: "1100",
          name: "Foreign fixture bank account",
          type: AccountType.ASSET,
          subtype: AccountSubtype.BANK,
        },
      ]);
      await db.insert(accountingPeriods).values({
        id: periodId,
        companyId,
        name: "Statement fixture November",
        startDate: new Date("2026-11-01T00:00:00Z"),
        endDate: new Date("2026-11-30T23:59:59.999Z"),
      });

      const openingId = randomUUID();
      const creditId = randomUUID();
      const reversalId = randomUUID();
      const movements = [
        {
          id: openingId,
          date: "2026-11-24T23:59:59.999Z",
          amount: 125.34,
          type: LineType.DEBIT,
          label: "Fixture opening journal",
          status: JournalEntryStatus.REVERSED,
        },
        {
          id: creditId,
          date: "2026-11-26T23:59:59.999Z",
          amount: 0.0101,
          type: LineType.DEBIT,
          label: "Fixture last instant credit",
          status: JournalEntryStatus.POSTED,
        },
        {
          id: reversalId,
          date: "2026-11-27T00:00:00.000Z",
          amount: 125.34,
          type: LineType.CREDIT,
          label: "Fixture after-boundary reversal",
          status: JournalEntryStatus.POSTED,
        },
      ];
      await db.insert(journalEntries).values(
        movements.map(({ id, date, label, status }, index) => ({
          id,
          companyId,
          periodId,
          date: new Date(date),
          description: label,
          status,
          entryNumber: `FIXTURE-${index + 1}`,
          postedAt: new Date(date),
          postedByUserId: owner.data.user.id,
          reversalOfId: id === reversalId ? openingId : null,
          reversedById: id === openingId ? reversalId : null,
        })),
      );
      await db.insert(journalEntryLines).values(
        movements.flatMap(({ id, amount, type, label }) => [
          {
            journalEntryId: id,
            accountId,
            type,
            amount,
            currency: "EUR",
            description: label,
          },
          {
            journalEntryId: id,
            accountId: expenseAccountId,
            type: type === LineType.DEBIT ? LineType.CREDIT : LineType.DEBIT,
            amount,
            currency: "EUR",
          },
        ]),
      );

      const headers = await authAtlas(fixture, accountant.data.user);
      const { t } = scopedTranslation.scopedT(E2E_LOCALE);
      const scope = { companyId, accountId };
      const path = `/tools/bank-statement-lines?arg.companyId=${companyId}&arg.accountId=${accountId}`;
      const listUrl = `${baseUrl}/api/${E2E_LOCALE}/finance/bank/list`;
      const listResponse = z.object({
        success: z.literal(true),
        data: listDefinition.GET.responseSchema,
      });
      const importResponse = z.object({
        success: z.literal(true),
        data: importDefinition.POST.responseSchema,
      });
      const requestImport = (csv: string) =>
        postAtlas(fixture, "finance/bank/import", {
          ...scope,
          format: "mt940",
          csv,
        });
      const readBalance = async () => {
        const result = await getAtlasFixture(listUrl, scope, headers);
        expect(result.ok).toBe(true);
        return listResponse.parse(await result.json()).data;
      };
      expect(
        (
          await getAtlasFixture(
            listUrl,
            {
              companyId: inactiveOrForeign.companyId,
              accountId: foreignAccountId,
            },
            headers,
          )
        ).status,
      ).toBe(403);
      expect(
        (
          await postAtlas(fixture, "finance/bank/import", {
            companyId: inactiveOrForeign.companyId,
            accountId: foreignAccountId,
            format: "mt940",
            csv: mt940,
          })
        ).status,
      ).toBe(403);
      expect(
        (await requestImport(mt940.replace("110,0101", "110,0100"))).status,
      ).toBe(400);
      expect((await readBalance()).statementComparison).toBeUndefined();

      await page.setViewportSize({ width: 1440, height: 900 });
      const importAction = { name: t("ui.importAction"), exact: true };
      const collection = page.locator("[data-tool-page]").filter({
        has: page.getByRole("heading", { name: t("list.title"), exact: true }),
        visible: true,
      });
      const closingDifference = collection.getByText(
        t("balances.closingDifference"),
        { exact: true },
      );
      const startImport = page
        .getByRole("button", importAction)
        .filter({ visible: true });
      await fixture.gotoReady(path, () => startImport.waitFor());
      expect(await startImport.count()).toBe(1);
      expect(
        await page
          .getByText(t("balances.unverifiedHint"), { exact: true })
          .filter({ visible: true })
          .count(),
      ).toBe(0);
      await startImport.click();
      const importHeading = page.getByRole("heading", {
        name: t("import.title"),
        exact: true,
      });
      const importForm = page
        .locator("[data-tool-page]")
        .filter({ has: importHeading, visible: true });
      await importHeading.waitFor();
      const upload = importForm.getByRole("button", {
        name: t("ui.upload"),
        exact: true,
      });
      await upload.waitFor();
      const [chooser] = await Promise.all([
        page.waitForEvent("filechooser"),
        upload.click(),
      ]);
      await chooser.setFiles({
        name: "synthetic-statement.mt940",
        mimeType: "text/plain",
        buffer: Buffer.from(mt940),
      });
      await importForm
        .getByText(t("balances.bankClosing"), { exact: true })
        .waitFor();
      await importForm
        .getByRole("checkbox", { name: t("statement.preview"), exact: true })
        .check();
      await importForm
        .getByTestId("endpoint-submit")
        .and(importForm.getByRole("button", importAction))
        .click();
      await importForm
        .getByText(t("statement.projected"), { exact: true })
        .waitFor();
      expect(
        await db
          .select()
          .from(bankStatements)
          .where(eq(bankStatements.companyId, companyId)),
      ).toEqual([]);
      const showBankLines = importForm.getByRole("button", {
        name: t("ui.listAction"),
        exact: true,
      });
      await showBankLines
        .locator("..")
        .getByRole("button", importAction)
        .click();
      await importForm
        .getByText(t("import.success"), { exact: true })
        .waitFor();
      await showBankLines.click();

      await closingDifference.waitFor();
      expect((await readBalance()).statementComparison).toMatchObject({
        startDate: "2026-11-25",
        endDate: "2026-11-26",
        openingBalance: "125.3400",
        closingBalance: "110.0101",
        ledgerOpening: "125.3400",
        ledgerClosing: "125.3501",
        openingDifference: "0.0000",
        closingDifference: "-15.3400",
      });
      const { t: panelT } = panelTranslation.scopedT(E2E_LOCALE);
      const reference = "FIXTURE-SPEND";
      const search = page.getByRole("textbox", {
        name: panelT("searchLabel"),
        exact: true,
      });
      await search.fill(reference);
      await search.press("Enter");
      const clearSearch = page.getByRole("button", {
        name: panelT("removeFacet", { label: reference }),
        exact: true,
      });
      await clearSearch.waitFor();
      const searched = await getAtlasFixture(
        listUrl,
        { ...scope, search: "FIXTURE-SPEND" },
        headers,
      );
      expect(listResponse.parse(await searched.json()).data).toMatchObject({
        total: 1,
        appliedSearch: "FIXTURE-SPEND",
        statementCounts: { total: 2 },
        lines: [{ amount: "-15.3400" }],
      });
      await clearSearch.click();
      await clearSearch.waitFor({ state: "hidden" });
      expect(
        importResponse.parse(await (await requestImport(mt940)).json()).data,
      ).toMatchObject({
        imported: 0,
        skipped: 2,
      });
      expect(
        (
          await requestImport(
            mt940.replace("FIXTURE-SPEND", "CONFLICTING-SPEND"),
          )
        ).status,
      ).toBe(409);

      await collection
        .getByRole("button", { name: t("balances.periodLedger"), exact: true })
        .click();
      const ledger = page.getByRole("table").filter({ visible: true });
      await ledger
        .getByText("Fixture last instant credit", { exact: true })
        .waitFor();
      expect(
        await ledger
          .getByText("Fixture after-boundary reversal", { exact: true })
          .count(),
      ).toBe(0);
      expect(
        await ledger
          .getByText("Fixture opening journal", { exact: true })
          .count(),
      ).toBe(0);

      await fixture.gotoReady(path, () => closingDifference.waitFor());
      const bankRow = collection
        .getByRole("button")
        .filter({ hasText: "Statement fixture bank fee", visible: true })
        .first();
      // The whole row opens the transaction, whatever answer it suggests.
      await bankRow.getByText("Statement fixture bank fee").first().click();
      await page
        .getByRole("button", { name: t("split.openAction"), exact: true })
        .last()
        .click();
      await page
        .getByRole("combobox")
        .filter({ hasText: t("split.types.invoice") })
        .click();
      await page
        .getByRole("option", { name: t("split.types.account"), exact: true })
        .click();
      await page
        .getByRole("combobox")
        .filter({ hasText: t("split.selectTarget") })
        .click();
      await page
        .getByRole("option", { name: "6100 Fixture bank charges", exact: true })
        .click();
      await page
        .getByPlaceholder(t("fields.amount"), { exact: true })
        .fill("-15.34");
      await page
        .getByRole("button", { name: t("split.confirmAction"), exact: true })
        .click();
      await page
        .getByText(t("split.success"), { exact: true })
        .or(page.getByText(t("ui.alreadyMatched"), { exact: true }))
        .first()
        .waitFor();

      const [bankLine] = await db
        .select()
        .from(bankStatementLines)
        .where(
          and(
            eq(bankStatementLines.companyId, companyId),
            eq(bankStatementLines.transactionId, "FIXTURE-SPEND"),
          ),
        );
      const [allocation] = await db
        .select()
        .from(bankStatementLineSplits)
        .where(
          and(
            eq(bankStatementLineSplits.companyId, companyId),
            eq(bankStatementLineSplits.bankStatementLineId, bankLine.id),
          ),
        );
      expect(bankLine).toMatchObject({
        matchKind: "split",
        matchedByUserId: accountant.data.user.id,
      });
      expect(bankLine.statementId).not.toBeNull();
      expect(allocation).toMatchObject({
        accountId: expenseAccountId,
        amount: "-15.3400",
        createdByUserId: accountant.data.user.id,
      });
      if (!allocation.createdJournalEntryId) {
        expect.fail("Missing posted allocation");
      }
      const [posted] = await db
        .select()
        .from(journalEntries)
        .where(eq(journalEntries.id, allocation.createdJournalEntryId));
      expect(posted).toMatchObject({
        companyId,
        status: JournalEntryStatus.POSTED,
        date: new Date("2026-11-25T00:00:00Z"),
      });
      const legs = await db
        .select()
        .from(journalEntryLines)
        .where(eq(journalEntryLines.journalEntryId, posted.id));
      expect(legs).toHaveLength(2);
      expect(legs).toEqual(
        expect.arrayContaining([
          expect.objectContaining({
            id: bankLine.matchedJournalLineId,
            accountId,
            type: LineType.CREDIT,
            amount: 15.34,
            currency: "EUR",
          }),
          expect.objectContaining({
            accountId: expenseAccountId,
            type: LineType.DEBIT,
            amount: 15.34,
            currency: "EUR",
          }),
        ]),
      );
      expect(await readBalance()).toMatchObject({
        statementCounts: { total: 2, matched: 1 },
        statementComparison: {
          ledgerClosing: "110.0101",
          closingDifference: "0.0000",
        },
      });

      const splitPayload = {
        companyId,
        lineId: bankLine.id,
        confirm: true,
        allocations: [
          {
            targetType: "account",
            targetId: expenseAccountId,
            amount: "-15.34",
          },
        ],
      };
      expect(
        (await postAtlas(fixture, "finance/bank/split", splitPayload)).status,
      ).toBe(409);
      const viewerHeaders = await authAtlas(fixture, viewer.data.user);
      expect((await getAtlasFixture(listUrl, scope, viewerHeaders)).ok).toBe(
        true,
      );
      expect((await requestImport(mt940)).status).toBe(403);
      expect(
        (await postAtlas(fixture, "finance/bank/split", splitPayload)).status,
      ).toBe(403);
      await fixture.gotoReady(path, () => closingDifference.waitFor());
      expect(
        await page
          .getByRole("button", { name: t("ui.importAction"), exact: true })
          .count(),
      ).toBe(0);
    },
  );
});
