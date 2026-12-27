import { randomUUID } from "node:crypto";

import { eq } from "drizzle-orm";
import { db } from "next-vibe/database";
import { UserRole } from "next-vibe/identity/roles/enum";
import { E2E_LOCALE } from "next-vibe/tooling/testing/e2e/config";
import { useE2E } from "next-vibe/tooling/testing/e2e/harness";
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
import listDefinition from "../list/definition";

function buildSyntheticPdf(pages: readonly (readonly string[])[]): Buffer {
  const escapePdfText = (value: string): string =>
    value
      .replaceAll("\\", "\\\\")
      .replaceAll("(", "\\(")
      .replaceAll(")", "\\)");

  const objects: string[] = [];
  const pageIds = pages.map((_, index) => 4 + index * 2);

  objects.push("<< /Type /Catalog /Pages 2 0 R >>");
  objects.push(
    `<< /Type /Pages /Kids [${pageIds.map((id) => `${id} 0 R`).join(" ")}] /Count ${pages.length} >>`,
  );
  objects.push("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>");

  for (const [index, lines] of pages.entries()) {
    const contentId = 5 + index * 2;
    objects.push(
      `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 3 0 R >> >> /Contents ${contentId} 0 R >>`,
    );
    const ops: string[] = ["BT", "/F1 10 Tf", "40 760 Td", "14 TL"];
    for (const [lineIdx, line] of lines.entries()) {
      const prefix = lineIdx === 0 ? "" : "T* ";
      ops.push(`${prefix}(${escapePdfText(line)}) Tj`);
    }
    ops.push("ET");
    const stream = `${ops.join("\n")}\n`;
    const byteLength = Buffer.byteLength(stream, "latin1");
    objects.push(`<< /Length ${byteLength} >>\nstream\n${stream}endstream`);
  }

  const header = "%PDF-1.4\n";
  const chunks: string[] = [header];
  const offsets: number[] = [0];
  let cursor = Buffer.byteLength(header, "latin1");

  for (const [index, body] of objects.entries()) {
    offsets.push(cursor);
    const obj = `${index + 1} 0 obj\n${body}\nendobj\n`;
    chunks.push(obj);
    cursor += Buffer.byteLength(obj, "latin1");
  }

  const xrefOffset = cursor;
  const xrefLines = [
    "xref",
    `0 ${objects.length + 1}`,
    "0000000000 65535 f ",
    ...offsets
      .slice(1)
      .map((offset) => `${String(offset).padStart(10, "0")} 00000 n `),
    "trailer",
    `<< /Size ${objects.length + 1} /Root 1 0 R >>`,
    "startxref",
    String(xrefOffset),
    "%%EOF",
    "",
  ];
  chunks.push(xrefLines.join("\n"));
  return Buffer.from(chunks.join(""), "latin1");
}

const syntheticMultiPagePdf = buildSyntheticPdf([
  [
    "SYNTHETIC BANK STATEMENT",
    "IBAN: DE89 3704 0044 0532 0130 00",
    "Currency: EUR",
    "Statement period: 2026-11-25 - 2026-11-26",
    "Opening balance: 500.0000 EUR",
    "Date  Value Date  Description  Reference  Amount",
    "2026-11-25  2026-11-25  Synthetic PDF Bank Fee  Ref: E2E-PDF-01  -25.5000 EUR",
    "Page 1 of 2",
  ],
  [
    "SYNTHETIC BANK STATEMENT",
    "IBAN: DE89 3704 0044 0532 0130 00",
    "Date  Value Date  Description  Reference  Amount",
    "2026-11-26  2026-11-26  Synthetic PDF Customer Receipt  Ref: E2E-PDF-02  +125.5000 EUR",
    "Closing balance: 600.0000 EUR",
    "Page 2 of 2",
  ],
]);

describe("PDF bank statement import on Atlas", () => {
  const e2e = useE2E("finance/bank-pdf-statement");

  e2e.it(
    "lets an ordinary customer with ACCOUNTANT role upload, preview, confirm and inspect a multi-page PDF statement",
    async (fixture) => {
      const { baseUrl, page, cleanup, uniqueEmail } = fixture;
      const owner = await createTestUser(uniqueEmail("bank-pdf-owner"));
      if (!owner.success) {
        expect.fail(owner.message);
      }
      cleanup(() => deleteTestUser(owner.data.user.id));

      const accountant = await createTestUser(
        uniqueEmail("bank-pdf-accountant"),
      );
      if (!accountant.success) {
        expect.fail(accountant.message);
      }
      cleanup(() => deleteTestUser(accountant.data.user.id));

      expect(accountant.data.user.roles).toContain(UserRole.CUSTOMER);
      expect(accountant.data.user.roles).not.toContain(UserRole.ADMIN);

      const { companyId } = await prepareAtlasCompany(
        fixture,
        "Disposable PDF Bank Company",
        owner.data.user,
      );
      const accountId = randomUUID();
      const offsetAccountId = randomUUID();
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

      await db.insert(companyMembers).values({
        companyId,
        userId: accountant.data.user.id,
        role: CompanyMemberRole.ACCOUNTANT,
        isActive: true,
      });

      await db.insert(accountNodes).values([
        {
          id: accountId,
          companyId,
          code: "1100",
          name: "PDF Operating Account",
          type: AccountType.ASSET,
          subtype: AccountSubtype.BANK,
        },
        {
          id: offsetAccountId,
          companyId,
          code: "6100",
          name: "PDF Operating Expenses",
          type: AccountType.EXPENSE,
          subtype: AccountSubtype.FINANCIAL_EXPENSE,
        },
      ]);

      await db.insert(accountingPeriods).values({
        id: periodId,
        companyId,
        name: "PDF Fixture November",
        startDate: new Date("2026-11-01T00:00:00Z"),
        endDate: new Date("2026-11-30T23:59:59.999Z"),
      });

      // Seed GL opening balance of 500.00 EUR prior to statement period
      const openingEntryId = randomUUID();
      await db.insert(journalEntries).values({
        id: openingEntryId,
        companyId,
        periodId,
        date: new Date("2026-11-24T12:00:00Z"),
        description: "PDF fixture opening balance",
        status: JournalEntryStatus.POSTED,
        entryNumber: "PDF-OPEN-1",
        postedAt: new Date("2026-11-24T12:00:00Z"),
        postedByUserId: owner.data.user.id,
      });
      await db.insert(journalEntryLines).values([
        {
          journalEntryId: openingEntryId,
          accountId,
          type: LineType.DEBIT,
          amount: 500,
          currency: "EUR",
          description: "Opening bank balance",
        },
        {
          journalEntryId: openingEntryId,
          accountId: offsetAccountId,
          type: LineType.CREDIT,
          amount: 500,
          currency: "EUR",
        },
      ]);

      const headers = await authAtlas(fixture, accountant.data.user);
      const { t } = scopedTranslation.scopedT(E2E_LOCALE);
      const scope = { companyId, accountId };
      const listUrl = `${baseUrl}/api/${E2E_LOCALE}/finance/bank/list`;
      const listResponse = z.object({
        success: z.literal(true),
        data: listDefinition.GET.responseSchema,
      });

      // Verify missing-page PDF is rejected via API with 400 and writes 0 rows
      const brokenPdf = buildSyntheticPdf([
        [
          "Currency: EUR",
          "Period: 2026-11-25 - 2026-11-26",
          "Opening balance: 500.0000 EUR",
          "Date  Description  Amount",
          "2026-11-25  Synthetic PDF Bank Fee  -25.5000 EUR",
          "Closing balance: 474.5000 EUR",
          "Page 1 of 2",
        ],
      ]);
      expect(
        (
          await postAtlas(fixture, "finance/bank/import", {
            ...scope,
            format: "pdf",
            pdfBase64: brokenPdf.toString("base64"),
          })
        ).status,
      ).toBe(400);

      // Open Bank Import in real browser as the ordinary CUSTOMER ACCOUNTANT
      await page.setViewportSize({ width: 1440, height: 900 });
      const importPath = `/tools/bank-statement-import?arg.companyId=${companyId}&arg.accountId=${accountId}`;
      // The heading stands in the page header, outside the form.
      const importForm = page
        .locator("form")
        .filter({ visible: true })
        .filter({ has: page.getByRole("button") })
        .last();
      const uploadButton = importForm.getByRole("button", {
        name: t("ui.upload"),
        exact: true,
      });
      await fixture.gotoReady(importPath, () => uploadButton.waitFor());

      // Upload synthetic multi-page PDF
      const chooser = page.waitForEvent("filechooser");
      await uploadButton.click();
      await (
        await chooser
      ).setFiles({
        name: "synthetic-statement.pdf",
        mimeType: "application/pdf",
        buffer: syntheticMultiPagePdf,
      });

      // PDF upload automatically selects PDF format & preview-first mode
      await importForm
        .getByText(t("statement.pdfReadyHint"), { exact: true })
        .waitFor();
      await importForm
        .getByRole("checkbox", { name: t("statement.preview"), exact: true })
        .check();

      // Run dry-run preview
      const importAction = { name: t("ui.importAction"), exact: true };
      await importForm
        .getByTestId("endpoint-submit")
        .and(importForm.getByRole("button", importAction))
        .click();

      // Verify preview shows extracted pages, IBAN, balances, GL comparison and rows
      await importForm
        .getByText(t("statement.pdfSummary"), { exact: true })
        .waitFor();
      await importForm.getByText("2 / 2", { exact: true }).waitFor();
      await importForm
        .getByText("DE89370400440532013000", { exact: true })
        .waitFor();
      await importForm
        .getByText(t("balances.bankClosing"), { exact: true })
        .waitFor();
      await importForm
        .getByText("Synthetic PDF Bank Fee", { exact: true })
        .filter({ visible: true })
        .first()
        .waitFor();
      await importForm
        .getByText("Synthetic PDF Customer Receipt", { exact: true })
        .filter({ visible: true })
        .first()
        .waitFor();

      // Confirm 0 rows written during preview
      expect(
        await db
          .select()
          .from(bankStatements)
          .where(eq(bankStatements.companyId, companyId)),
      ).toEqual([]);
      expect(
        await db
          .select()
          .from(bankStatementLines)
          .where(eq(bankStatementLines.companyId, companyId)),
      ).toEqual([]);

      // Confirm import from the preview screen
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

      // Verify persisted bank_statements and bank_statement_lines in DB
      const persistedStatements = await db
        .select()
        .from(bankStatements)
        .where(eq(bankStatements.companyId, companyId));
      expect(persistedStatements).toHaveLength(1);
      expect(persistedStatements[0]).toMatchObject({
        startDate: "2026-11-25",
        endDate: "2026-11-26",
        openingBalance: "500.0000",
        closingBalance: "600.0000",
        currency: "EUR",
      });

      const persistedLines = await db
        .select()
        .from(bankStatementLines)
        .where(eq(bankStatementLines.companyId, companyId));
      expect(persistedLines).toHaveLength(2);
      expect(
        persistedLines.every(
          (line) =>
            line.statementId === persistedStatements[0]?.id &&
            line.sourceFormat === "pdf",
        ),
      ).toBe(true);

      // Navigate to Bank list and verify imported statement is displayed
      await showBankLines.click();
      await page
        .getByRole("heading", { name: t("list.title"), exact: true })
        .filter({ visible: true })
        .first()
        .waitFor();
      const collection = page;
      await collection
        .getByText(t("balances.closingDifference"), { exact: true })
        .waitFor();
      await collection
        .getByText("Synthetic PDF Bank Fee", { exact: true })
        .filter({ visible: true })
        .first()
        .waitFor();

      const listed = await getAtlasFixture(listUrl, scope, headers);
      expect(listed.ok).toBe(true);
      expect(listResponse.parse(await listed.json()).data).toMatchObject({
        statementCounts: { total: 2, matched: 0 },
        statementComparison: {
          openingBalance: "500.0000",
          closingBalance: "600.0000",
          ledgerOpening: "500.0000",
          openingDifference: "0.0000",
          closingDifference: "100.0000",
        },
      });
    },
  );
});
